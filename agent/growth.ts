/** The learning loop: measure every reel → compare it with your others → say where it won and lagged → plan the next one from that. */
import {existsSync, readFileSync} from 'node:fs';
import {z} from 'zod';
import type {Project} from '../video/daily/spec.ts';
import {type Paper, PAPERS} from '../video/system/papers.ts';
import {type World, WORLDS} from '../video/system/worlds.ts';
import {firstJson, type Runner} from './claude.ts';
import type {Db, Post} from './db.ts';

export const DAY = 86_400_000;
/** A reel is judged once, 3 days after it went live, so an old reel gets no head start. Trial reels are decided by then too. */
const AGE = 3 * DAY, ENOUGH = 4;
export const ANGLES = {
  story: 'one owner, one evening, one customer lost: tell it like a small true-to-life story with a turn at the end',
  relatable: 'a moment every shop owner knows and winces at, so exact that they send it to another owner',
  tip: 'one useful thing the owner can do today without buying anything, and what it changes; the offer comes last and lightly',
  question: 'open with a plain question the owner cannot help answering in their head, and hold the answer back until the end',
  before_after: 'the same shop on two evenings: how it goes now, then how it could go',
} as const;
export type Angle = keyof typeof ANGLES;
export const OPENINGS: Record<Project, string[]> = {orbit: ['board', 'messages', 'door', 'bill', 'clock', 'diary', 'thrown', 'shutter', 'street'], website: ['clock', 'site', 'board', 'street', 'bill', 'thrown', 'door', 'shutter']};
/** The scene after the opening. Kept apart from the openings, so two reels rarely share the same pair. */
const SECOND: Record<Project, string[]> = {orbit: ['thrown', 'clock', 'diary', 'street', 'messages', 'board', 'door', 'bill'], website: ['bill', 'thrown', 'door', 'clock', 'street', 'board']};
/** What a reel is for: a "test" tries something you have little data on, a "build" repeats what worked. */
export type Plan = {kind: 'test' | 'build'; angle: Angle; opening: string; from: number | null; /** The second kind of scene, and the look. Older reels have neither. */ second?: string; world?: World; /** Set on a paper reel, with the desk it is made on. */ paper?: Paper};
export type Measured = {id: number; project: Project; angle: Angle | null; opening: string; idea: string; hook: string; seconds: number | null; trial: boolean; views: number; watched: number | null; shares: number; follows: number; saves: number; score: number; won: string[]; lagged: string[]};
export type Lessons = {at: number; count: number; won: string[]; lagged: string[]; rules: string[]; next: string};
export type Goal = {followers: number; views: number};

const json = <T>(s: string | null | undefined): T | null => { try { return s ? (JSON.parse(s) as T) : null; } catch { return null; } };
/** The real length of an mp4, read from its header. */
export const lengthOf = (path: string | null) => { if (!path || !existsSync(path)) return null; const b = readFileSync(path), i = b.indexOf('mvhd'); if (i < 0 || i + 36 > b.length) return null; const v1 = b[i + 4] === 1, scale = b.readUInt32BE(i + (v1 ? 24 : 16)), n = v1 ? Number(b.readBigUInt64BE(i + 28)) : b.readUInt32BE(i + 20); return scale ? n / scale : null; };
export const liveAt = (p: Post) => p.live_at ?? p.updated_at;
const median = (a: number[]) => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length ? (s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2) : 0; };

/** Every reel that is old enough and has real numbers, each scored only against the others. */
export const measure = (db: Db): Measured[] => {
  const all: Measured[] = [];
  for (const p of db.by('published')) {
    const from = liveAt(p) + AGE, snap = db.snapshots(p.id).find((s) => Date.parse(`${s.day}T23:59:59`) >= from), m = snap?.data; if (!m || typeof m.views !== 'number') continue;
    const d = json<{scenes: {type: string; headline: string}[]}>(p.draft), watch = m.ig_reels_avg_watch_time, seconds = p.seconds; if (!d) continue;
    all.push({id: p.id, project: p.project, angle: json<Plan>(p.plan)?.angle ?? null, opening: d.scenes[0].type, idea: p.idea ?? '', hook: d.scenes[0].headline.replace('\n', ' '), seconds, trial: !!p.trial, views: m.views, watched: typeof watch === 'number' && seconds ? watch / 1000 / seconds : null, shares: (m.shares ?? 0) / m.views, follows: (m.follows ?? 0) / m.views, saves: (m.saved ?? 0) / m.views, score: 0, won: [], lagged: []});
  }
  const rank = (get: (m: Measured) => number | null, x: Measured) => { const v = get(x); if (v === null) return 0.5; const o = all.map(get).filter((y): y is number => y !== null); return (o.filter((y) => y < v).length + o.filter((y) => y === v).length / 2) / o.length; };
  const pct = (v: number) => `${(v * 100).toFixed(v < 0.01 ? 2 : v < 0.1 ? 1 : 0)}%`, count = (v: number) => Math.round(v).toLocaleString('en-IN');
  const kinds: [(m: Measured) => number | null, number, string, string, (v: number) => string][] = [[(m) => m.views, 0.3, 'Seen by more people', 'Seen by fewer people', (v) => `${count(v)} views`], [(m) => m.watched, 0.25, 'People watched for longer', 'People left early', (v) => `${pct(v)} watched`], [(m) => m.shares, 0.25, 'More people sent it to someone', 'Fewer people sent it to someone', (v) => `${pct(v)} of views`], [(m) => m.follows, 0.2, 'Brought more followers', 'Brought fewer followers', (v) => `${pct(v)} of views`]];
  for (const x of all) { x.score = kinds.reduce((a, [get, w]) => a + w * rank(get, x), 0); if (all.length >= 3) for (const [get, , up, down, say] of kinds) { const v = get(x), mid = median(all.map(get).filter((y): y is number => y !== null)); if (v === null || (!v && !mid)) continue; if (v >= mid * 1.2) x.won.push(`${up}: ${say(v)}, your middle reel gets ${say(mid)}`); else if (v <= mid * 0.8) x.lagged.push(`${down}: ${say(v)}, your middle reel gets ${say(mid)}`); } }
  return all.sort((a, b) => b.score - a.score);
};

/** Two reels build on what works, then one tests something new. Until there are enough results, every reel is a test. */
export const planFor = (project: Project, db: Db, best = measure(db)): Plan => {
  const past = db.planned(project).map((p) => json<Plan>(p.plan)).filter((x): x is Plan => !!x), mine = best.filter((m) => m.project === project), angles = Object.keys(ANGLES) as Angle[], openings = OPENINGS[project];
  const everyone = [...db.planned('orbit'), ...db.planned('website')].sort((a, b) => a.id - b.id).map((p) => json<Plan>(p.plan)), oldest = <T extends string>(all: readonly T[], used: (string | undefined)[]) => [...all].sort((a, b) => used.lastIndexOf(a) - used.lastIndexOf(b))[0];
  const fresh = (opening: string) => ({second: oldest(SECOND[project].filter((s) => s !== opening), past.flatMap((p) => [p.opening, p.second])), world: oldest(WORLDS, everyone.filter((p) => !p?.paper).map((p) => p?.world ?? 'steel'))});
  // 3D reels and paper reels take turns. A paper reel always opens with its cards, and never shares a desk with the one before.
  const paper = past.length > 0 && !past[past.length - 1].paper, desk = oldest(PAPERS, everyone.map((p) => p?.paper)), sheet = {opening: 'cards', paper: desk}, solid = past.filter((p) => !p.paper);
  if (mine.length < ENOUGH || past.length % 3 === 2) { const least = <T extends string>(all: T[], used: string[]) => [...all].sort((a, b) => used.filter((u) => u === a).length - used.filter((u) => u === b).length)[0]; const angle = least(angles, past.map((p) => p.angle)); if (paper) return {kind: 'test', angle, from: null, ...sheet}; const opening = least(openings, solid.map((p) => p.opening)); return {kind: 'test', angle, opening, from: null, ...fresh(opening)}; }
  // One lucky reel must not decide everything, so a kind with little data is pulled towards the middle.
  // Builds take turns between the best two, because the same reel ten times a day wears people out.
  const turn = past.filter((p) => p.kind === 'build' && !!p.paper === paper).length % 2, top = <T extends string>(all: T[], get: (m: Measured) => string | null, i: number) => [...all].map((k) => { const s = mine.filter((m) => get(m) === k).map((m) => m.score); return {k, v: (s.reduce((a, b) => a + b, 0) + 0.5) / (s.length + 1)}; }).sort((a, b) => b.v - a.v)[i].k;
  if (paper) return {kind: 'build', angle: top(angles, (m) => m.angle, turn), from: mine[0].id, ...sheet};
  const opening = top(openings, (m) => m.opening, solid.length % 6 > 2 ? 1 : 0); return {kind: 'build', angle: top(angles, (m) => m.angle, turn), opening, from: mine[0].id, ...fresh(opening)};
};

const schema = z.object({won: z.array(z.string()), lagged: z.array(z.string()), rules: z.array(z.string()).min(1), next: z.string()});
const table = (all: Measured[]) => all.slice(0, 40).map((m) => `reel ${m.id} [${m.project}] angle ${m.angle ?? 'none'}, opens with ${m.opening}, hook "${m.hook}", ${m.seconds ? `${m.seconds.toFixed(0)} s` : 'length unknown'}: ${m.views} views, ${m.watched === null ? 'watch time unknown' : `${(m.watched * 100).toFixed(0)}% watched`}, sends ${(m.shares * 100).toFixed(2)}% of views, saves ${(m.saves * 100).toFixed(2)}%, new followers ${(m.follows * 100).toFixed(2)}%`).join('\n');
/** Claude reads the numbers and writes the lessons. A line with a number that is not in the data is thrown away. */
export const study = async (run: Runner, all: Measured[], goal: Goal, last: Lessons | null, cwd: string, now: number): Promise<Lessons> => {
  const data = table(all), ask = `You run the growth of a small Instagram account for shop owners in Bengaluru. The target is ${goal.followers} new followers and ${goal.views} views a month. Work out what to do next from these real results, best first:

${data}

${last ? `Your lessons last time:\n- ${last.rules.join('\n- ')}\nKeep the ones the numbers still support, and drop the ones they do not.\n` : ''}
Instagram's head says three things matter most for reach: how long people watch, how many send it to someone, and how many like it. Sends matter most for reaching people who do not follow you.
Compare reels that differ in one thing. With this few reels most differences are luck, so say "maybe" unless several reels agree. Never invent a number or a reason the data cannot show. Rules must be about hooks, words, angle, order and length, because that is all the writer controls. Never suggest false claims, invented customers, fake urgency or begging for likes.
Write for a busy owner in simple English, one short sentence each, at most 3 under won, 3 under lagged and 5 rules, the most important first. Answer with only this JSON:
{"won":["what worked, and which reels show it"],"lagged":["what did not"],"rules":["what the writer should do from now on"],"next":"the one thing most worth testing next"}`;
  const ok = new Set((`${data} ${goal.followers} ${goal.views}`.match(/\d+(?:\.\d+)?/g) ?? []).map(Number)), honest = (s: string) => (s.replace(/(\d),(?=\d)/g, '$1').match(/\d+(?:\.\d+)?/g) ?? []).every((n) => ok.has(Number(n)) || Number(n) <= 10);
  for (let i = 0; ; i++) try { const r = schema.parse(firstJson(await run(ask, {tools: '', cwd}))), clean = (a: string[]) => a.filter(honest).slice(0, 6).map((x) => x.slice(0, 260)), rules = clean(r.rules); if (!rules.length) throw new Error('no usable lesson'); return {at: now, count: all.length, won: clean(r.won), lagged: clean(r.lagged), rules, next: honest(r.next) || (!r.next.includes('%') && (r.next.match(/\d+(?:\.\d+)?/g) ?? []).every((n) => Number(n) <= 60)) ? r.next.slice(0, 260) : ''}; } catch (e) { if (i === 2) throw e; }
};
export const lessonsOf = (db: Db) => json<Lessons>(db.kv('lessons'));

export type Change = {at: number; count: number; rules: string[]};
/** Lessons are kept, so it is known what changed and when. Only new rules are added. */
export const keep = (db: Db, l: Lessons) => { const all = json<Change[]>(db.kv('changes')) ?? [], old = new Set(all.flatMap((c) => c.rules)), rules = l.rules.filter((r) => !old.has(r)); if (rules.length) db.setKv('changes', JSON.stringify([...all, {at: l.at, count: l.count, rules}].slice(-40))); };
/** What the writer is told before each reel. */
export const briefFor = (project: Project, plan: Plan, db: Db) => {
  const l = lessonsOf(db), from = plan.from ? db.get(plan.from) : null, hook = json<{scenes: {headline: string}[]}>(from?.draft)?.scenes[0].headline.replace('\n', ' ');
  return `The aim is to be watched to the end and sent on by people who have never heard of this account. So it must not feel like an advert: give the owner something true about their own day first, and let the product be the answer. One idea only. The first line must make them need the next one, and the last line must pay it off. Include one line that an owner would send to another owner.
Angle for this reel: ${ANGLES[plan.angle]}.
${plan.paper ? 'It is a paper reel. Shape the angle above as a short list, and give it a trade and a worry that none of the reels already made has used.' : `The first scene must be of type "${plan.opening}", unless a change asked for below needs another.`}
${plan.second ? `The reel must also use a "${plan.second}" scene, straight after the opening, so it does not look like the last few reels. Give it a trade and a moment that none of the reels already made has used.\n` : ''}${from ? `This builds on the best ${project} reel so far (hook: "${hook}", idea: ${from.idea}). Keep what made it work and change the trade, the moment and the words.` : 'This reel is a test. Commit fully to the angle above, even where a lesson below prefers another angle, or the test tells us nothing.'}
${l ? `Lessons from this account's own results. Follow them unless they clash with the facts and limits above:\n- ${l.rules.join('\n- ')}` : ''}`;
};

/** For the page. Only counted numbers. Anything unknown is null. */
export const report = (db: Db, goal: Goal, perDay: number, now: number) => {
  const month = db.by('published').filter((p) => now - liveAt(p) < 30 * DAY), got = month.map((p) => db.metrics(p.id)), sum = (k: string) => { const v = got.map((m) => m?.[k]).filter((x): x is number => typeof x === 'number'); return v.length ? v.reduce((a, b) => a + b, 0) : null; }, all = measure(db);
  return {goal, views: sum('views'), followers: sum('follows'), posted: month.length, counted: got.filter((m) => typeof m?.views === 'number').length, needed: Math.round(goal.views / (perDay * 30)), lessons: lessonsOf(db), measured: all.length, enough: ENOUGH, reels: all.slice(0, 12).map(({id, project, hook, won, lagged, views}) => ({id, project, hook, won, lagged, views})), next: (['orbit', 'website'] as const).map((p) => ({project: p, ...planFor(p, db, all)}))};
};
