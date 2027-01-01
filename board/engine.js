/* The numbers behind the board: cohorts of reels, each at the same age. Nothing is guessed: an empty cell says why it is empty. */
export const D = await (await fetch('./board.json')).json(), DAY = 864e5, IST = 198e5, AGES = [1, 2, 3, 4, 5, 6, 7];
export const NAME = {both: 'Both', infinity: 'Infinity', orbit: 'Orbit'};
export const MEASURE = {reach: ['People reached', 1], views: ['Views', 2], likes: ['Likes', 3], watched: ['Seconds watched', 4]};
const KIND = {problem: 'Opens with a problem', direct: 'Speaks straight to the viewer', curiosity: 'Makes you curious', emotional: 'Opens with a feeling', educational: 'Teaches something', contrarian: 'Goes against a belief', demonstration: 'Shows it working'};
const TIME = [[11, 'Before 11 am'], [14, '11 am to 2 pm'], [17, '2 to 5 pm'], [20, '5 to 8 pm'], [24, 'After 8 pm']], dayNo = (at) => Math.floor((at + IST) / DAY), midnight = (n) => n * DAY - IST;
const say = (at, o) => new Date(at).toLocaleDateString('en-IN', {timeZone: 'Asia/Kolkata', ...o});
export const date = (at) => say(at, {day: 'numeric', month: 'short'});
export const BY = {
  day: ['Day posted', (r) => dayNo(r.at), (k) => date(midnight(k))],
  week: ['Week posted', (r) => Math.floor((dayNo(r.at) - 4) / 7), (k) => `Week of ${date(midnight(k * 7 + 4))}`],
  who: ['Who it is for', (r) => r.who, (k) => k], kind: ['Opening', (r) => r.kind, (k) => KIND[k] ?? k],
  time: ['Time posted', (r) => TIME.findIndex(([h]) => ((r.at + IST) % DAY) / 36e5 < h), (k) => TIME[k][1]],
};
export const S = {b: 'both', by: 'day', m: 'reach', sel: null, rb: 'infinity', rk: 'daily', rd: null};
export const mean = (a) => { const k = a.filter((x) => x !== null && x !== undefined); return k.length ? k.reduce((p, q) => p + q, 0) / k.length : null; }, total = (a) => { const k = a.filter((x) => x !== null); return k.length ? k.reduce((p, q) => p + q, 0) : null; };
export const fmt = (v) => (v === null || v === undefined ? '–' : v >= 9.95 || v === 0 ? Math.round(v).toLocaleString('en-IN') : v.toFixed(1));
export const last = (r, m = S.m) => r.r.at(-1)?.[MEASURE[m][1]] ?? null;
/** A reel's number at an exact age, from the readings just before and after it, never across more than 3 days. */
export const atAge = (r, age, m = S.m) => { const k = MEASURE[m][1], when = r.at + age * DAY, a = r.r.filter((x) => x[k] !== null), i = a.findIndex((x) => x[0] >= when); if (i < 1) return null; const y = a[i - 1], z = a[i]; return z[0] - y[0] > 3 * DAY ? null : y[k] + ((z[k] - y[k]) * (when - y[0])) / (z[0] - y[0]); };
/** A group's number at each age. Where some reels are still too young, growth is measured on the same reels at both ages, so the line never falls just because the group changed. */
export const ladder = (list) => { const t = list.map((r) => AGES.map((a) => atAge(r, a))), n = AGES.map((_, i) => t.filter((v) => v[i] !== null).length), at = n.indexOf(Math.max(...n)), out = AGES.map(() => null); if (!n[at]) return out; out[at] = mean(t.map((v) => v[at])); const go = (i, j) => { const both = t.filter((v) => v[i] !== null && v[j] !== null), a = both.reduce((p, v) => p + v[i], 0), b = both.reduce((p, v) => p + v[j], 0); out[j] = out[i] === null || !both.length ? null : a ? (out[i] * b) / a : out[i]; }; for (let i = at; i < 6; i++) go(i, i + 1); for (let i = at; i > 0; i--) go(i, i - 1); return out; };
const middle = (a) => { const s = a.filter((x) => x !== null).sort((x, y) => x - y), m = s.length >> 1; return s.length ? (s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2) : 0; };
const today = dayNo(D.read);
/** Reels posted on the day of the reading are too new to judge, so they join the next day. */
export const reels = () => D.reels.filter((r) => dayNo(r.at) < today && (S.b === 'both' || r.b === S.b));
export const cohorts = () => {
  const m = new Map(); for (const r of reels()) { const k = BY[S.by][1](r); if (k === null || k === -1) continue; if (!m.has(k)) m.set(k, {key: String(k), raw: k, name: BY[S.by][2](k), reels: []}); m.get(k).reels.push(r); }
  let rows = [...m.values()].map((c) => ({...c, now: mean(c.reels.map((r) => last(r))), cells: ((line) => AGES.map((age, i) => { const v = c.reels.map((r) => atAge(r, age)).filter((x) => x !== null), soon = c.reels.filter((r) => r.at + age * DAY > D.read).length; return v.length * 2 >= c.reels.length ? {v: line[i], n: v.length} : {v: null, n: v.length, why: soon * 2 >= c.reels.length ? 'soon' : 'gap'}; }))(ladder(c.reels))})).filter((c) => c.cells.some((x) => x.v !== null));
  rows = ['day', 'week', 'time'].includes(S.by) ? rows.sort((a, b) => a.raw - b.raw).slice(-12) : rows.sort((a, b) => (b.now ?? 0) - (a.now ?? 0));
  const all = rows.flatMap((c) => c.reels), avg = ladder(all), max = Math.max(1, ...rows.flatMap((c) => c.cells.map((x) => x.v ?? 0))), strong = rows.filter((c) => c.reels.length >= 5), long = strong.filter((c) => c.cells.filter((x) => x.v !== null).length >= 3), best = [...(long.length ? long : strong.length ? strong : rows)].sort((a, b) => middle(b.reels.map((r) => last(r))) - middle(a.reels.map((r) => last(r))))[0];
  if (!rows.some((c) => c.key === S.sel)) S.sel = best?.key ?? null;
  return {rows, avg, max, best, sel: rows.find((c) => c.key === S.sel), few: strong.length < 2};
};
/** The last seven full days beside the seven before. */
export const weeks = () => { const all = reels(), take = (a, b) => all.filter((r) => dayNo(r.at) >= today - a && dayNo(r.at) < today - b); return [take(7, 0), take(14, 7)]; };
export const kpis = () => {
  const [w, p] = weeks(), L = S.b === 'both' ? [D.leads.infinity, D.leads.orbit] : [D.leads[S.b]], days = Array.from({length: 14}, (_, i) => today - 14 + i), by = (f) => days.map((d) => f(reels().filter((r) => dayNo(r.at) === d)));
  const one = (name, f, k = 'reach') => ({name, v: f(w), p: f(p), sure: [w, p].every((a) => a.filter((r) => last(r, k) !== null).length >= 10), spark: by(f)});
  return [{name: 'Messages', v: total(L.map((x) => x[0])), lead: true}, one('People reached', (a) => total(a.map((r) => last(r, 'reach')))), one('Reached by each reel', (a) => mean(a.map((r) => last(r, 'reach')))), one('Likes', (a) => total(a.map((r) => last(r, 'likes'))), 'likes'), one('Seconds watched', (a) => mean(a.map((r) => last(r, 'watched'))), 'watched')];
};
export const leads = () => ['Messages', 'Serious', 'Demos', 'Customers'].map((name, i) => ({name, v: total((S.b === 'both' ? ['infinity', 'orbit'] : [S.b]).map((k) => D.leads[k][i]))}));
/** What the numbers say, in words. The share compares the same reels at both ages. */
export const finding = () => {
  const c = cohorts(), a = reels().map((r) => [atAge(r, 2, 'reach'), atAge(r, 5, 'reach')]).filter(([x, y]) => x !== null && y > 0), share = a.length >= 10 ? Math.round((total(a.map((x) => x[0])) / total(a.map((x) => x[1]))) * 100) : null, [w, p] = weeks().map((x) => mean(x.map((r) => last(r, 'reach')))), who = S.b === 'both' ? 'A reel' : `An ${NAME[S.b]} reel`;
  return {title: share === null ? `${who} reaches about ${fmt(w)} people.` : `${who} finds ${share}% of its people in two days.`, sub: `${share === null ? '' : `That is the share of its five-day reach, over ${a.length} reels. `}Each reel reached ${fmt(w)} people last week, and ${fmt(p)} the week before.`, share, c};
};
export const next = () => (S.b === 'both' ? [['Infinity', D.six.infinity[5].a], ['Orbit', D.six.orbit[4].a]] : [[D.six[S.b][4].q, D.six[S.b][4].a], [D.six[S.b][5].q, D.six[S.b][5].a]]).map(([k, v]) => [k, v.replace(' Waiting for you.', '')]);
