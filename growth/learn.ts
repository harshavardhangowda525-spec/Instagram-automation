/** Learns from results, slowly and inside fixed limits. It may only move the preferences in strategy.json. Weights, limits, locks, code, accounts and posting stay with the owner. */
import {DAY, median, type Post} from './measure.ts';
import {type Brand, BRANDS, type Change, DIMENSIONS, type Log, type Strategy} from './types.ts';

const mean = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
/** How often pure luck gives a gap this big. The same data always gives the same answer. */
export const luck = (a: number[], b: number[], rounds = 2000) => {
  const all = [...a, ...b], gap = Math.abs(mean(a) - mean(b)); let seed = 20270101, hits = 0; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  for (let r = 0; r < rounds; r++) { for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; } if (Math.abs(mean(all.slice(0, a.length)) - mean(all.slice(a.length))) >= gap - 1e-12) hits++; }
  return hits / rounds;
};
/** Many groups are compared at once, so one of them always looks special. A group counts only if it still stands out after allowing for how many were tried (Benjamini and Hochberg, 1 in 10). */
const certain = (found: Signal[]): Signal[] => { const tried = found.filter((g) => g.verdict !== 'few').sort((a, b) => a.luck - b.luck); let line = -1; tried.forEach((g, i) => { if (g.luck <= ((i + 1) / tried.length) * 0.1) line = i; }); tried.forEach((g, i) => { if (i <= line) g.verdict = g.gap > 0 ? 'up' : 'down'; }); return found; };
export type Signal = {brand: Brand; dimension: (typeof DIMENSIONS)[number]; key: string; n: number; others: number; gap: number; luck: number; verdict: 'up' | 'down' | 'watch' | 'few'};
/** Real enquiries decide as soon as there are enough of them. Until then the only thing to go on is how people respond, which is a stand-in and is called one. */
export const basis = (all: Post[], brand: Brand, s: Strategy): 'enquiries' | 'response' => (all.filter((p) => p.brand === brand).reduce((a, p) => a + p.leads, 0) >= s.limits.leadsToSteer ? 'enquiries' : 'response');
export const seenEnough = (all: Post[], brand: Brand, s: Strategy) => (median(all.filter((p) => p.brand === brand).flatMap((p) => p.judged?.reach ?? [])) ?? 0) >= s.limits.minReach;
export const signals = (all: Post[], s: Strategy): Signal[] => certain(BRANDS.flatMap((brand) => {
  const use = basis(all, brand, s), blind = use === 'response' && !seenEnough(all, brand, s), mine = all.filter((p) => p.brand === brand && p.tag && p.judged && p.standing !== null), value = (p: Post) => (use === 'enquiries' ? p.leads : p.standing!);
  return DIMENSIONS.flatMap((dimension) => [...new Set(mine.map((p) => p.tag![dimension]))].map((key): Signal => {
    const a = mine.filter((p) => p.tag![dimension] === key).map(value), b = mine.filter((p) => p.tag![dimension] !== key).map(value); if (blind || a.length < s.limits.minPosts || b.length < s.limits.minPosts) return {brand, dimension, key, n: a.length, others: b.length, gap: a.length && b.length ? mean(a) - mean(b) : 0, luck: 1, verdict: 'few'};
    const gap = mean(a) - mean(b), chance = luck(a, b); return {brand, dimension, key, n: a.length, others: b.length, gap, luck: chance, verdict: 'watch'};
  }));
})).sort((x, y) => x.luck - y.luck || Math.abs(y.gap) - Math.abs(x.gap));

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v)), two = (v: number) => Math.round(v * 100) / 100;
/** One small step for each clear signal, then a rest, so the next step is taken on new results and not on the same ones again. */
export const adjust = (s: Strategy, log: Log, found: Signal[], today: string, kind: 'enquiries' | 'response' | ((b: Brand) => 'enquiries' | 'response')): {strategy: Strategy; changes: Change[]} => {
  const next = structuredClone(s), changes: Change[] = [], l = s.limits;
  for (const g of found) {
    if (g.verdict !== 'up' && g.verdict !== 'down') continue; const last = log.changes.filter((c) => c.brand === g.brand && c.dimension === g.dimension && c.key === g.key).at(-1); if (last && (Date.parse(today) - Date.parse(last.date)) / DAY < l.restDays) continue;
    const before = next.prefs[g.brand][g.dimension][g.key] ?? 1, after = two(clamp(before + (g.verdict === 'up' ? l.step : -l.step), l.low, l.high)); if (after === before) continue;
    next.prefs[g.brand][g.dimension][g.key] = after; const use = typeof kind === 'function' ? kind(g.brand) : kind;
    changes.push({id: `${today}-${g.brand}-${g.dimension}-${g.key}`, date: today, brand: g.brand, dimension: g.dimension, key: g.key, before, after, by: 'engine', reason: `${g.n} reels against ${g.others} others from the same days ${g.verdict === 'up' ? 'did better' : 'did worse'} on ${use === 'enquiries' ? 'enquiries' : 'how people responded (a stand-in, there are too few enquiries yet)'}. Luck alone would do this about ${Math.max(1, Math.round(g.luck * 100))} times in 100.`, expected: g.verdict === 'up' ? 'New reels of this kind stay above the others.' : 'With fewer of these, the day as a whole does better.', outcome: null, learning: null, next: g.verdict === 'up' ? 'Try the same kind for a different audience.' : 'Try the same topic once with another hook before dropping it further.'});
  }
  return {strategy: next, changes};
};
/** Looks back at each change once enough newer reels have been judged. */
export const review = (log: Log, all: Post[], s: Strategy): Log => ({...log, changes: log.changes.map((c) => {
  if (c.outcome) return c; const from = Date.parse(`${c.date}T00:00:00+05:30`) + DAY, later = all.filter((p) => p.brand === c.brand && p.at >= from && p.tag && p.standing !== null), a = later.filter((p) => p.tag![c.dimension] === c.key).map((p) => p.standing!), b = later.filter((p) => p.tag![c.dimension] !== c.key).map((p) => p.standing!);
  if (a.length < s.limits.minPosts || b.length < s.limits.minPosts) return c; const gap = mean(a) - mean(b), sure = luck(a, b) <= 0.1, agrees = c.after > c.before ? gap > 0 : gap < 0, outcome = !sure ? 'unclear' : agrees ? 'better' : 'worse';
  return {...c, outcome, learning: outcome === 'better' ? 'New reels point the same way. Keep it.' : outcome === 'worse' ? 'New reels point the other way. The first result was probably luck.' : 'New reels do not settle it. Do not lean on it further.'};
})});
/** A change that turned out wrong goes back to where it was. */
export const undo = (s: Strategy, before: Log, after: Log): Strategy => { const next = structuredClone(s); after.changes.forEach((c, i) => { if (c.outcome === 'worse' && before.changes[i]?.outcome === null) next.prefs[c.brand][c.dimension][c.key] = c.before; }); return next; };
