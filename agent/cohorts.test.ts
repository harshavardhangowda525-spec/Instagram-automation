import assert from 'node:assert/strict';
import {test} from 'node:test';
import {atAge, type Change, keep, reelsOf} from './cohorts.ts';
import {openDb} from './db.ts';
import {DAY} from './growth.ts';

const {group, verdict} = (await import('./ui/group.js' as string)) as {group: (r: unknown[], by: string, m: string) => {key: unknown; name: string; reels: unknown[]; v: (number | null)[]; n: number[]; last: number}[]; verdict: (r: unknown[], by: string) => {kind: string; at: number; b: {name: string} | null}};
const H = DAY / 24, start = Date.parse('2026-12-07T09:00:00'), iso = (t: number) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
/** A reel that earns 10 views an hour, read once a day just after midnight, like the agent does. */
const add = (db: ReturnType<typeof openDb>, live: number, until: number, o: {rate?: number; extra?: object; angle?: string; skip?: (day: number) => boolean} = {}) => { const p = db.add({project: 'orbit', source: 'you', day: iso(live)}); db.set(p.id, {status: 'published', live_at: live, seconds: 20, plan: JSON.stringify({kind: 'test', angle: o.angle ?? 'tip', opening: 'thrown', from: null}), draft: JSON.stringify({scenes: [{type: 'thrown', headline: `Hook\n${p.id}`}]})}); const d = new Date(live); d.setHours(24, 5, 0, 0); for (let i = 0; d.getTime() < until; i++, d.setDate(d.getDate() + 1)) if (!o.skip?.(i)) db.saveMetrics(p.id, iso(d.getTime()), {at: d.getTime(), views: ((d.getTime() - live) / H) * (o.rate ?? 10), shares: null, ig_reels_avg_watch_time: 5000, ...o.extra}); return p.id; };

test('morning and evening reels are compared at the same exact age', () => {
  const db = openDb(':memory:'), now = start + 10 * DAY; add(db, start, now); add(db, start + 12 * H, now); const [a, b] = reelsOf(db, now); for (const r of [a, b]) { assert.equal(Math.round(r.v.views[0]!), 240); assert.equal(Math.round(r.v.views[3]!), 960); assert.equal(r.v.watched[0], 25); }
});
test('nothing is guessed: no number before the age is reached, over a long gap, or for an unknown measure', () => {
  const db = openDb(':memory:'), now = start + 3 * DAY + H; add(db, start, now); add(db, start - 8 * DAY, now, {skip: (d) => d > 1 && d < 7}); add(db, start + 2 * DAY + 20 * H, now); const [a, b, c] = reelsOf(db, now);
  assert.deepEqual(a.v.views.map((x) => x !== null), [true, true, ...Array(12).fill(false)]); assert.ok(b.v.views[0] !== null); assert.equal(b.v.views[3], null); assert.ok(c.v.views.every((x) => x === null)); assert.ok(a.v.sent.every((x) => x === null)); assert.equal(atAge([], 'views', 5), null);
});
test('a missing number counts as 0 only once Buffer reports that measure', () => { const db = openDb(':memory:'), now = start + 4 * DAY; add(db, start, now); add(db, start, now, {extra: {shares: 6}}); const [a, b] = reelsOf(db, now); assert.equal(a.v.sent[0], 0); assert.equal(b.v.sent[0], 6); });
test('groups by week, shows a day only when half of the group has it, and needs 5 reels to call a winner', () => {
  const db = openDb(':memory:'), now = start + 11 * DAY; for (let d = 0; d < 10; d++) add(db, start + d * DAY, now, {rate: d < 7 ? 10 : 20}); let rows = group(reelsOf(db, now), 'week', 'views'); assert.equal(rows.length, 2); assert.equal(rows[0].reels.length, 7); assert.equal(Math.round(rows[0].v[0]!), 240); assert.equal(rows[1].v[5], null); assert.ok(rows.every((r) => r.v.every((v, i) => (v === null) === (r.n[i] * 2 < r.reels.length || !r.n[i])))); assert.equal(verdict(rows, 'week').kind, 'few');
  for (let i = 0; i < 6; i++) add(db, start + 7 * DAY + i * H, now, {rate: 20}); rows = group(reelsOf(db, now), 'week', 'views'); assert.equal(verdict(rows, 'week').kind, 'up'); assert.deepEqual(group([], 'week', 'views'), []); assert.equal(verdict(group(reelsOf(db, now), 'angle', 'views'), 'angle').kind, 'one');
});
test('the best kind of story leads, and an equal one does not', () => { const now = start + 6 * DAY, make = (x: number) => { const db = openDb(':memory:'); for (let i = 0; i < 5; i++) { add(db, start + i * H, now, {angle: 'tip', rate: x}); add(db, start + i * H, now, {angle: 'story', rate: 10}); } const rows = group(reelsOf(db, now), 'angle', 'views'); return verdict(rows, 'angle'); }; assert.equal(make(30).kind, 'up'); assert.equal(make(30).b!.name, 'Useful tip'); assert.equal(make(10.2).kind, 'same'); });
test('lessons are kept, without repeats', () => { const db = openDb(':memory:'), l = (rules: string[]) => ({at: 1, count: 3, won: [], lagged: [], rules, next: ''}); keep(db, l(['a', 'b'])); keep(db, l(['a', 'c'])); keep(db, l(['c'])); assert.deepEqual((JSON.parse(db.kv('changes')!) as Change[]).map((c) => c.rules), [['a', 'b'], ['c']]); });
