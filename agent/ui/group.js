/** Sorts reels into cohorts. No page code here, so the tests can use it too. */
export const AGES = 14;
export const ANGLES = {story: 'Short story', relatable: 'Relatable moment', tip: 'Useful tip', question: 'Question', before_after: 'Before and after'};
export const OPENS = {messages: 'Wall of messages', thrown: 'One thrown message', shutter: 'Shop shutter', street: 'Dark street', site: 'Phone search'};
const PARTS = [[11, 'Before 11:00'], [14, '11:00 to 14:00'], [17, '14:00 to 17:00'], [20, '17:00 to 20:00'], [24, 'After 20:00']];
const monday = (at) => { const d = new Date(at); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getTime(); }, part = (at) => PARTS.findIndex(([h]) => new Date(at).getHours() < h);
/** What to group by: words for the menu, the group of a reel (null = leave it out), and the group's name. */
export const BY = {
  week: ['the week they were posted', (r) => monday(r.at), (k) => `Week of ${new Date(k).toLocaleDateString('en-IN', {day: 'numeric', month: 'short'})}`],
  angle: ['kind of story', (r) => (ANGLES[r.angle] ? r.angle : null), (k) => ANGLES[k]],
  open: ['opening scene', (r) => (OPENS[r.open] ? r.open : null), (k) => OPENS[k]],
  time: ['posting time', (r) => part(r.at), (k) => PARTS[k][1]],
  project: ['what they promote', (r) => r.project, (k) => (k === 'orbit' ? 'Orbit' : 'Website')],
};
export const span = (by) => (by === 'week' ? AGES : 7);
/** A day is filled only if at least half of the group has a real number for it. Otherwise it stays empty. */
export const group = (reels, by, metric) => {
  const m = new Map(), n = span(by); for (const r of reels) { const k = BY[by][1](r); if (k === null || r.v.views[0] === null) continue; if (!m.has(k)) m.set(k, {key: k, name: BY[by][2](k), reels: []}); m.get(k).reels.push(r); }
  let rows = [...m.values()]; for (const c of rows) { c.n = []; c.v = []; for (let a = 0; a < n; a++) { const x = c.reels.map((r) => r.v[metric][a]).filter((y) => y !== null); c.n.push(x.length); c.v.push(x.length && x.length * 2 >= c.reels.length ? x.reduce((p, q) => p + q, 0) / x.length : null); } c.last = c.v.findLastIndex((x) => x !== null); }
  rows = rows.filter((c) => c.last >= 0); if (by === 'week') return rows.sort((a, b) => a.key - b.key).slice(-8); if (by === 'time') return rows.sort((a, b) => a.key - b.key); const at = sameAge(rows); return rows.sort((a, b) => (b.v[at] ?? -1) - (a.v[at] ?? -1));
};
/** The oldest age, up to day 4, at which at least two groups can be compared. */
export const sameAge = (rows) => { for (let a = 3; a > 0; a--) if (rows.filter((r) => r.v[a] != null).length > 1) return a; return 0; };
/** The headline. It names a winner only with 5 reels on each side and a clear gap. */
export const verdict = (rows, by) => {
  const at = sameAge(rows), full = rows.filter((r) => r.v[at] !== null); if (full.length < 2) return {at, kind: 'one', a: full[0] ?? null, b: null};
  const s = by === 'week' ? full : [...full].sort((x, y) => x.v[at] - y.v[at]), a = by === 'week' ? s[0] : s.at(-2), b = s.at(-1), few = a.n[at] < 5 || b.n[at] < 5, k = a.v[at] ? b.v[at] / a.v[at] : b.v[at] ? 9 : 1; return {at, a, b, low: s[0], kind: few ? 'few' : k > 1.1 ? 'up' : k < 0.9 ? 'down' : 'same'};
};
