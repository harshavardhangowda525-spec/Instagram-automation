/** Sorts reels into cohorts, two ways: every reel's number today, or a group's average as its reels get older. */
export const AGES = 14;
export const ANGLES = {story: 'Short story', relatable: 'Relatable moment', tip: 'Useful tip', question: 'Question', before_after: 'Before and after'};
export const NAMES = {orbit: 'Orbit', website: 'Infinity Web & Apps'};
const DAY = 864e5, PARTS = [[11, 'Before 11 AM'], [14, '11 AM to 2 PM'], [17, '2 to 5 PM'], [20, '5 to 8 PM'], [24, 'After 8 PM']];
const monday = (at) => { const d = new Date(at); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getTime(); }, part = (at) => PARTS.findIndex(([h]) => new Date(at).getHours() < h);
export const BY = {
  account: ['account', (r) => r.project, (k) => NAMES[k]],
  week: ['the week they were posted', (r) => monday(r.at), (k) => `Week of ${new Date(k).toLocaleDateString('en-IN', {day: 'numeric', month: 'short'})}`],
  time: ['posting time', (r) => part(r.at), (k) => PARTS[k][1]],
  angle: ['kind of story', (r) => (ANGLES[r.angle] ? r.angle : null), (k) => ANGLES[k]],
};
export const median = (a) => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length ? (s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2) : null; };
/** Watch time from fewer than 5 views jumps around, so it is left out. */
const num = (x, k) => (k === 'watched' && (x.views ?? 0) < 5 ? null : x[k] ?? null);
export const latest = (r, k) => (r.readings.length ? num(r.readings.at(-1), k) : null);
/** The number at an exact age, from the real readings just before and after it. Nothing is guessed across more than 3 days. */
export const atAge = (r, k, day) => { const when = r.at + day * DAY, a = r.readings.filter((x) => num(x, k) !== null), i = a.findIndex((x) => x.at >= when); if (i < 1) return null; const y = a[i - 1], z = a[i]; return z.at - y.at > 3 * DAY ? null : num(y, k) + ((num(z, k) - num(y, k)) * (when - y.at)) / (z.at - y.at); };
export const group = (reels, by, metric, mode) => {
  const m = new Map(); for (const r of reels) { const k = BY[by][1](r); if (k === null) continue; if (!m.has(k)) m.set(k, {key: k, name: BY[by][2](k), reels: []}); m.get(k).reels.push(r); }
  const rows = [...m.values()]; for (const c of rows) {
    c.list = c.reels.map((r) => ({r, x: latest(r, metric)})).filter((q) => q.x !== null).sort((a, b) => b.x - a.x); c.mid = median(c.list.map((q) => q.x)); c.n = [];
    c.v = mode === 'now' ? c.list.slice(0, 12).map((q) => q.x) : Array.from({length: AGES}, (_, a) => { const x = c.reels.map((r) => atAge(r, metric, a + 1)).filter((y) => y !== null); c.n.push(x.length); return x.length && x.length * 2 >= c.reels.length ? x.reduce((p, q) => p + q, 0) / x.length : null; });
  }
  const full = rows.filter((c) => c.v.some((x) => x !== null)); return by === 'week' || by === 'time' ? full.sort((a, b) => a.key - b.key).slice(-8) : full.sort((a, b) => (b.mid ?? 0) - (a.mid ?? 0));
};
/** Names a winner only with 5 reels on each side and a clear gap between the middle reels. */
export const verdict = (rows) => { const s = [...rows].filter((r) => r.mid !== null).sort((a, b) => b.mid - a.mid); if (s.length < 2) return {kind: 'one', a: s[0]}; const [a, b] = s, z = s.at(-1); return {a, b, z, kind: a.list.length < 5 || b.list.length < 5 ? 'few' : a.mid > b.mid * 1.1 ? 'win' : 'same'}; };
