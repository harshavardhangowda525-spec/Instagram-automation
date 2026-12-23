/** Everything the cohort page shows: each reel's numbers at the same exact ages, today's reels, and what was learned. */
import {type Agent, dayOf, timeOf} from './agent.ts';
import type {Db} from './db.ts';
import {DAY, type Lessons, lessonsOf, liveAt, type Plan} from './growth.ts';

const AGES = 14, KEYS = ['views', 'watched', 'sent', 'follows'] as const;
type Key = (typeof KEYS)[number]; type Reading = {at: number} & Record<Key, number | null>;
export type Change = {at: number; count: number; rules: string[]};
const json = <T>(s: string | null | undefined): T | null => { try { return s ? (JSON.parse(s) as T) : null; } catch { return null; } };

/** The number at an exact age, from the real readings just before and after it. Null if they are missing or over 3 days apart. */
export const atAge = (all: Reading[], key: Key, when: number) => {
  const a = all.filter((r) => r[key] !== null), i = a.findIndex((r) => r.at >= when); if (i < 0) return null; const z = a[i]; if (z.at === when) return z[key]; const y = a[i - 1]; if (!y || z.at - y.at > 3 * DAY) return null;
  return y[key]! + ((z[key]! - y[key]!) * (when - y.at)) / (z.at - y.at);
};
export const reelsOf = (db: Db, now: number) => {
  const posts = db.by('published').filter((p) => now - liveAt(p) < 70 * DAY).map((p) => ({p, snaps: db.snapshots(p.id)}));
  // Buffer sends 0 and "not reported" the same way. If it reports a number for any reel, a missing one is a real 0.
  const known = (k: string) => posts.some(({snaps}) => snaps.some((s) => typeof s.data[k] === 'number')), sends = known('shares'), follows = known('follows');
  return posts.map(({p, snaps}) => {
    const live = liveAt(p), num = (x: unknown) => (typeof x === 'number' ? x : null), readings = snaps.filter((s) => num(s.data.views) !== null).map((s): Reading => { const w = num(s.data.ig_reels_avg_watch_time); return {at: num(s.data.at) ?? Date.parse(`${s.day}T12:00:00`), views: num(s.data.views), watched: w !== null && p.seconds ? w / 10 / p.seconds : null, sent: num(s.data.shares) ?? (sends ? 0 : null), follows: num(s.data.follows) ?? (follows ? 0 : null)}; }).filter((r) => r.at >= live).sort((a, b) => a.at - b.at);
    const plan = json<Plan>(p.plan), first = json<{scenes: {type: string; headline: string}[]}>(p.draft)?.scenes?.[0];
    return {id: p.id, project: p.project, at: live, angle: plan?.angle ?? null, open: first?.type ?? null, hook: first?.headline?.replace('\n', ' ') ?? `Reel ${p.id}`, link: p.permalink, v: Object.fromEntries(KEYS.map((k) => [k, Array.from({length: AGES}, (_, i) => atAge(readings, k, live + (i + 1) * DAY))])) as Record<Key, (number | null)[]>};
  });
};
/** Lessons are kept, so the page can show what changed and when. Only new rules are added. */
export const keep = (db: Db, l: Lessons) => { const all = json<Change[]>(db.kv('changes')) ?? [], old = new Set(all.flatMap((c) => c.rules)), rules = l.rules.filter((r) => !old.has(r)); if (rules.length) db.setKv('changes', JSON.stringify([...all, {at: l.at, count: l.count, rules}].slice(-40))); };
const today = (agent: Agent, db: Db, now: Date) => {
  const day = dayOf(now), hook = (s: string | null) => json<{scenes: {headline: string}[]}>(s)?.scenes?.[0]?.headline?.replace('\n', ' ') ?? null, live = db.by('published').filter((p) => dayOf(new Date(liveAt(p))) === day).map((p) => ({at: liveAt(p), state: 'live', id: p.id, hook: hook(p.draft), views: db.metrics(p.id)?.views ?? null})), next = db.by('approved', 'scheduled', 'publishing').filter((p) => p.post_at && dayOf(new Date(p.post_at)) === day).map((p) => ({at: p.post_at!, state: 'planned', id: p.id, hook: hook(p.draft), views: null}));
  const got = [...live, ...next], free = agent.times().map((t) => { const d = new Date(now); d.setHours(0, t, 0, 0); return d.getTime(); }).filter((t) => t > now.getTime() && !got.some((g) => Math.abs(g.at - t) < 60_000)).map((at) => ({at, state: 'free', id: null, hook: null, views: null}));
  return [...got, ...free].sort((a, b) => a.at - b.at).map((x) => ({...x, time: timeOf(new Date(x.at))}));
};
export const cohortPage = (agent: Agent, db: Db) => {
  const now = agent.now(), l = lessonsOf(db), g = agent.growth(), log = json<Change[]>(db.kv('changes')) ?? (l ? [{at: l.at, count: l.count, rules: l.rules}] : []);
  return {now: now.getTime(), busy: agent.busy, auto: agent.auto('orbit') || agent.auto('website'), perDay: agent.perDay(), connected: !!agent.d.ig, need: db.by('waiting').length, goal: {target: g.goal, views: g.views, followers: g.followers, posted: g.posted, counted: g.counted, needed: g.needed}, today: today(agent, db, now), log: log.slice(-6).reverse(), reels: reelsOf(db, now.getTime())};
};
