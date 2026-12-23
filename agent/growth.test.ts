import assert from 'node:assert/strict';
import {mkdtempSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {test} from 'node:test';
import {openDb} from './db.ts';
import {DAY, lengthOf, lessonsOf, measure, type Plan, planFor, report, study} from './growth.ts';

const now = Date.parse('2026-12-23T12:00:00Z'), goal = {followers: 50_000, views: 10_000_000}, day = (t: number) => new Date(t).toISOString().slice(0, 10);
type R = {views: number | null; watch?: number; shares?: number; follows?: number; age?: number; angle?: string; opening?: string};
const world = (rs: R[]) => { const db = openDb(':memory:'); for (const r of rs) { const p = db.add({project: 'orbit', source: 'you', day: '2026-12-01'}), live = now - (r.age ?? 10) * DAY; db.set(p.id, {status: 'published', live_at: live, seconds: 20, media_id: `m${p.id}`, idea: `idea ${p.id}`, plan: JSON.stringify({kind: 'test', angle: r.angle ?? 'story', opening: r.opening ?? 'thrown', from: null}), draft: JSON.stringify({scenes: [{type: r.opening ?? 'thrown', headline: `Hook\n${p.id}`}]})}); const m = {views: r.views, shares: r.shares ?? null, follows: r.follows ?? null, ig_reels_avg_watch_time: r.watch ? r.watch * 1000 : null}; db.saveMetrics(p.id, day(live + DAY), {...m, views: 1}); if ((r.age ?? 10) >= 4) db.saveMetrics(p.id, day(live + 4 * DAY), m); if ((r.age ?? 10) > 8) db.saveMetrics(p.id, day(live + 8 * DAY), {...m, views: (r.views ?? 0) * 10}); } return db; };

test('judges every reel at the same age, and says where each won and lagged', () => {
  const all = measure(world([{views: 1000, watch: 12, shares: 30, follows: 10}, {views: 200, watch: 5, shares: 1, follows: 0}, {views: 400, watch: 8, shares: 4, follows: 1}, {views: 9999, age: 1}, {views: null}]));
  assert.deepEqual(all.map((m) => m.id), [1, 3, 2]); assert.equal(all[0].views, 1000); assert.ok(all[0].won.some((x) => /longer: 60% watched, your middle reel gets 40%/.test(x))); assert.ok(all[2].lagged.some((x) => /left early/.test(x))); assert.equal(all[0].lagged.length, 0);
});
test('tests different things first, then builds on the winner twice for every new test', () => {
  const db = world([]), plans: Plan[] = []; for (let i = 0; i < 5; i++) { const p = planFor('orbit', db); plans.push(p); db.set(db.add({project: 'orbit', source: 'you', day: 'd'}).id, {plan: JSON.stringify(p)}); } assert.ok(plans.every((p) => p.kind === 'test')); assert.equal(new Set(plans.map((p) => p.angle)).size, 5); assert.equal(new Set(plans.map((p) => p.opening)).size, 4); assert.deepEqual(plans.map((p) => !!p.paper), [false, true, false, true, false]);
  const w = world([{views: 5000, watch: 15, shares: 90, follows: 40, angle: 'tip', opening: 'shutter'}, {views: 4000, watch: 14, shares: 70, follows: 30, angle: 'tip', opening: 'shutter'}, {views: 100, watch: 3, angle: 'story'}, {views: 120, watch: 4, angle: 'question'}, {views: 90, watch: 4, angle: 'relatable'}, {views: 110, watch: 3, angle: 'story'}]), kinds: string[] = [], angles: string[] = [];
  for (let i = 0; i < 6; i++) { const p = planFor('orbit', w); kinds.push(p.kind); if (p.kind === 'build') { angles.push(p.angle); assert.equal(p.from, 1); } w.set(w.add({project: 'orbit', source: 'you', day: 'd'}).id, {plan: JSON.stringify(p)}); } assert.equal(kinds.filter((k) => k === 'test').length, 2); assert.equal(angles.filter((a) => a === 'tip').length, 2); assert.ok(new Set(angles).size > 1);
});
test('throws away lessons with made-up numbers', async () => {
  const all = measure(world([{views: 1000, watch: 12}, {views: 200, watch: 5}, {views: 400, watch: 8}])), l = await study(async () => JSON.stringify({won: ['Reel 1 got 1,000 views', 'Hooks lift reach by 340%'], lagged: [], rules: ['Open with a question', 'Post 77 times'], next: 'Try 999 things'}), all, goal, null, '.', now); assert.deepEqual(l.won, ['Reel 1 got 1,000 views']); assert.deepEqual(l.rules, ['Open with a question']); assert.equal(l.next, '');
  await assert.rejects(study(async () => 'no', all, goal, null, '.', now));
});
test('progress counts only known numbers', () => { const none = report(world([{views: null, age: 1}]), goal, 2, now); assert.equal(none.followers, null); const r = report(world([{views: 500, follows: 5, age: 5}, {views: 700, age: 40}]), goal, 2, now); assert.equal(r.views, 500); assert.equal(r.followers, 5); assert.equal(r.needed, 166_667); assert.equal(lessonsOf(world([])), null); });
test('reads the real length of a video', () => { const f = join(mkdtempSync(join(tmpdir(), 'mp4-')), 'v.mp4'), b = Buffer.alloc(60); b.write('mvhd', 8); b.writeUInt32BE(1000, 24); b.writeUInt32BE(25_109, 28); writeFileSync(f, b); assert.equal(lengthOf(f), 25.109); assert.equal(lengthOf(null), null); });
