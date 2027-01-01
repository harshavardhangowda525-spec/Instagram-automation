/** Numbers from what Buffer and the owner told us. A number nobody gave stays null, and is never counted as zero. */
import {type Brand, brandOf, type Lead, type Strategy, type Tag, type Visit} from './types.ts';

export const DAY = 86_400_000;
export type Reading = {at: number; views: number | null; reach: number | null; likes: number | null; watched: number | null; comments?: number | null; shares?: number | null; saves?: number | null};
export type Reel = {id: string; project: string; at: number; hook: string; word?: string | null; readings: Reading[]};
type Num = number | null;
/** India time, because the days of the plan are Indian days. */
export const dayOf = (at: number) => new Date(at + 5.5 * 3_600_000).toISOString().slice(0, 10);
export const rate = (part: Num | undefined, whole: Num | undefined): Num => (part === null || part === undefined || !whole ? null : Math.round((part / whole) * 10_000) / 100);
export const median = (a: number[]): Num => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length ? (s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2) : null; };
/** Adds what is known. Null if nothing is known. */
export const sum = (a: (Num | undefined)[]): Num => { const k = a.filter((x): x is number => typeof x === 'number'); return k.length ? k.reduce((x, y) => x + y, 0) : null; };
export type Rates = {engagement: Num; like: Num; share: Num; save: Num};
/** `likes` from Buffer's reading already holds the comments, as the analysis page shows them. */
export const ratesOf = (r: Reading | null): Rates => {
  if (!r) return {engagement: null, like: null, share: null, save: null};
  const known = r.likes !== null && typeof r.shares === 'number' && typeof r.saves === 'number', likes = r.likes !== null && typeof r.comments === 'number' ? r.likes - r.comments : null;
  return {engagement: known ? rate(r.likes! + r.shares! + r.saves!, r.reach) : null, like: rate(likes, r.reach), share: rate(r.shares, r.reach), save: rate(r.saves, r.reach)};
};
export type Post = {id: string; brand: Brand; at: number; day: string; hook: string; word: string | null; campaign: string | null; tag: Tag | null; /** The newest reading. */ now: Reading | null; /** The first reading after the waiting time, so an old reel gets no head start. */ judged: Reading | null; rates: Rates; standing: Num; leads: number};
const METRICS = ['shares', 'saves', 'comments', 'watched', 'reach'] as const;

export const posts = (reels: Reel[], tags: Record<string, Tag>, s: Strategy, leads: Lead[] = []): Post[] => {
  const out: Post[] = reels.map((r) => {
    const sorted = [...r.readings].sort((a, b) => a.at - b.at), brand = brandOf(r.project), word = r.word ?? null, day = dayOf(r.at), now = sorted.at(-1) ?? null;
    return {id: r.id, brand, at: r.at, day, hook: r.hook, word, campaign: word ? `${brand === 'orbit' ? 'ORB' : 'IWA'}-${day.replaceAll('-', '')}-${word}` : null, tag: tags[r.id] ?? (word ? tags[`${brand === "orbit" ? "ORB" : "IWA"}-${day.replaceAll("-", "")}-${word}`] : null) ?? null, now, judged: sorted.find((x) => x.at - r.at >= s.limits.minAgeDays * DAY) ?? null, rates: ratesOf(now), standing: null, leads: 0};
  });
  // Each reel is compared only with the same account's reels from about the same days, so a good week or a new style cannot pass for a good topic.
  for (const p of out) {
    if (!p.judged) continue; const near = out.filter((q) => q.brand === p.brand && q.judged && Math.abs(q.at - p.at) <= 2.5 * DAY); if (near.length < 4) continue;
    let total = 0, weight = 0;
    for (const k of METRICS) { const v = p.judged[k], o = near.map((q) => q.judged![k]).filter((x): x is number => typeof x === 'number'); if (typeof v !== 'number' || o.length < 4) continue; total += s.outcome[k] * (o.filter((x) => x < v).length + o.filter((x) => x === v).length / 2) / o.length; weight += s.outcome[k]; }
    p.standing = weight ? total / weight : null;
  }
  for (const l of leads) { const p = credit(l, out); if (p) p.leads += l.count; }
  return out;
};
/** A lead belongs to a reel only if its word was used by one reel alone. A word many reels share proves nothing about any of them. */
export const credit = (l: Lead, all: Post[]): Post | null => { if (!l.word) return null; const used = all.filter((p) => p.brand === l.brand && p.word === l.word && p.day <= l.date); return used.length === 1 ? used[0] : null; };

/** Each person counts once at every stage they reached, so "qualified" holds demos and customers too if they were written down. */
export const funnel = (leads: Lead[], visits: Visit[]) => {
  const n = (st: Lead['stage']) => sum(leads.filter((l) => l.stage === st).map((l) => l.count)), profile = sum(visits.map((v) => v.profile)), website = sum(visits.map((v) => v.website)), whatsapp = sum(visits.map((v) => v.whatsapp)), attributed = sum([website, whatsapp]), qualified = n('qualified');
  return {message: n('message'), enquiry: n('enquiry'), qualified, demo: n('demo'), customer: n('customer'), revenue: sum(leads.filter((l) => l.stage === 'customer').map((l) => l.value)), profile, website, whatsapp, conversion: rate(qualified, attributed)};
};
export const within = <T>(a: T[], day: (x: T) => string, from: string, to: string) => a.filter((x) => day(x) >= from && day(x) <= to);
export const totals = (a: Post[]) => {
  const r = a.map((p) => p.now), reach = sum(r.map((x) => x?.reach)), counted = r.filter((x) => x?.reach !== null && x?.reach !== undefined).length;
  const acted = r.filter((x) => x?.reach && x.likes !== null && typeof x.shares === 'number' && typeof x.saves === 'number');
  return {posts: a.length, counted, engagement: rate(sum(acted.map((x) => x!.likes! + x!.shares! + x!.saves!)), sum(acted.map((x) => x!.reach))), views: sum(r.map((x) => x?.views)), reach, perPost: reach === null ? null : Math.round(reach / counted), comments: sum(r.map((x) => x?.comments)), shares: sum(r.map((x) => x?.shares)), saves: sum(r.map((x) => x?.saves)), watched: median(r.map((x) => x?.watched).filter((x): x is number => typeof x === 'number')), shareRate: rate(sum(r.map((x) => x?.shares)), reach), saveRate: rate(sum(r.map((x) => x?.saves)), reach)};
};
/** The same totals, split by anything: kind, audience, hook, hour, word, week. */
export const compare = (a: Post[], by: (p: Post) => string | null) => { const m = new Map<string, Post[]>(); for (const p of a) { const k = by(p); if (k) m.set(k, [...(m.get(k) ?? []), p]); } return [...m].map(([key, list]) => ({key, ...totals(list), leads: list.reduce((x, p) => x + p.leads, 0), standing: median(list.map((p) => p.standing).filter((x): x is number => x !== null))})).sort((x, y) => y.leads - x.leads || (y.standing ?? -1) - (x.standing ?? -1)); };
