/** All state lives in one SQLite file, so the agent can stop at any point and carry on. */
import {mkdirSync} from 'node:fs';
import {dirname} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import type {Project} from '../video/daily/spec.ts';

/** queued → making → waiting → approved → publishing → published. Or: scheduled (Buffer has it, with its time), handed (you post it), posted, rejected, failed, check. */
export type Status = 'queued' | 'making' | 'waiting' | 'approved' | 'publishing' | 'published' | 'handed' | 'posted' | 'rejected' | 'failed' | 'check' | 'scheduled';
export type Post = {
  id: number; project: Project; status: Status; source: 'schedule' | 'you'; day: string; note: string | null; tries: number; remakes: number;
  idea: string | null; draft: string | null; caption: string | null; scores: string | null; video: string | null; post_at: number | null;
  container_id: string | null; media_id: string | null; permalink: string | null; error: string | null; plan: string | null; trial: number | null; live_at: number | null; seconds: number | null; created_at: number; updated_at: number;
};
export const openDb = (path: string) => {
  if (path !== ':memory:') mkdirSync(dirname(path), {recursive: true});
  const db = new DatabaseSync(path);
  db.exec(`PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS posts (id INTEGER PRIMARY KEY, project TEXT NOT NULL, status TEXT NOT NULL, source TEXT NOT NULL, day TEXT NOT NULL, note TEXT, tries INTEGER NOT NULL DEFAULT 0, remakes INTEGER NOT NULL DEFAULT 0,
      idea TEXT, draft TEXT, caption TEXT, scores TEXT, video TEXT, post_at INTEGER, container_id TEXT, media_id TEXT, permalink TEXT, error TEXT, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS metrics (post_id INTEGER NOT NULL, day TEXT NOT NULL, data TEXT NOT NULL, PRIMARY KEY (post_id, day));
    CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT NOT NULL);`);
  const has = new Set((db.prepare('PRAGMA table_info(posts)').all() as {name: string}[]).map((c) => c.name)); for (const [c, t] of [['plan', 'TEXT'], ['trial', 'INTEGER'], ['live_at', 'INTEGER'], ['seconds', 'REAL']]) if (!has.has(c)) db.exec(`ALTER TABLE posts ADD COLUMN ${c} ${t}`);
  const get = (id: number) => db.prepare('SELECT * FROM posts WHERE id = ?').get(id) as Post | undefined;
  return {
    get,
    add: (p: {project: Project; source: Post['source']; day: string; note?: string}) => {
      const t = Date.now(); return get(Number(db.prepare('INSERT INTO posts (project, status, source, day, note, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)').run(p.project, 'queued', p.source, p.day, p.note ?? null, t, t).lastInsertRowid))!;
    },
    set: (id: number, f: Partial<Omit<Post, 'id'>>) => { const k = Object.keys(f) as (keyof typeof f)[]; db.prepare(`UPDATE posts SET ${k.map((x) => `${x} = ?`).join(', ')}, updated_at = ? WHERE id = ?`).run(...k.map((x) => f[x] ?? null), Date.now(), id); return get(id)!; },
    /** Moves a post on only if it is still where we think it is. Stops a double tap from posting twice. */
    move: (id: number, from: Status[], to: Status) => db.prepare(`UPDATE posts SET status = ?, updated_at = ? WHERE id = ? AND status IN (${from.map(() => '?').join(',')})`).run(to, Date.now(), id, ...from).changes === 1,
    by: (...s: Status[]) => db.prepare(`SELECT * FROM posts WHERE status IN (${s.map(() => '?').join(',')}) ORDER BY id`).all(...s) as Post[],
    onDay: (day: string) => db.prepare('SELECT * FROM posts WHERE day = ? ORDER BY id').all(day) as Post[],
    latest: (n: number) => db.prepare('SELECT * FROM posts ORDER BY id DESC LIMIT ?').all(n) as Post[],
    recent: (n: number) => db.prepare('SELECT * FROM posts WHERE idea IS NOT NULL ORDER BY id DESC LIMIT ?').all(n) as Post[],
    saveMetrics: (id: number, day: string, data: object) => { db.prepare('INSERT INTO metrics VALUES (?, ?, ?) ON CONFLICT DO UPDATE SET data = excluded.data').run(id, day, JSON.stringify(data)); },
    metrics: (id: number) => { const r = db.prepare('SELECT data FROM metrics WHERE post_id = ? ORDER BY day DESC LIMIT 1').get(id) as {data: string} | undefined; return r ? JSON.parse(r.data) as Record<string, number | null> : null; },
    snapshots: (id: number) => (db.prepare('SELECT day, data FROM metrics WHERE post_id = ? ORDER BY day').all(id) as {day: string; data: string}[]).map((r) => ({day: r.day, data: JSON.parse(r.data) as Record<string, number | null>})),
    planned: (project: Project) => db.prepare('SELECT * FROM posts WHERE project = ? AND plan IS NOT NULL ORDER BY id').all(project) as Post[],
    kv: (k: string) => (db.prepare('SELECT v FROM kv WHERE k = ?').get(k) as {v: string} | undefined)?.v,
    setKv: (k: string, v: string) => { db.prepare('INSERT INTO kv VALUES (?, ?) ON CONFLICT DO UPDATE SET v = excluded.v').run(k, v); },
    close: () => db.close(),
  };
};
export type Db = ReturnType<typeof openDb>;
