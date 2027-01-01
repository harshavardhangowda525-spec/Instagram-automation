/** Picks what to make: checks each idea, scores it, and keeps the strongest mix. It never publishes anything. */
import {banned, orbitBanned} from '../agent/rules.ts';
import {type Audience, type Brand, BRANDS, COMPONENTS, type Finding, type Hook, HOOK_MARKS, type Idea, type Keyword, type Strategy} from './types.ts';

const COMMON = new Set('a an and are as at be but by can do for from get has have he her his how i if in is it its me my no not of on one or our out she so that the their them then they this to up was we what when who will with you your'.split(' '));
export const words = (s: string) => new Set(s.toLowerCase().replace(/[’']/g, '').split(/[^\p{L}\p{N}]+/u).filter((w) => w && !COMMON.has(w)).map((w) => w.replace(/(?:ing|ed|es|s)$/, '')));
/** 0: nothing in common. 1: the same words. */
export const alike = (a: string, b: string) => { const x = words(a), y = words(b); if (!x.size || !y.size) return 0; let n = 0; for (const w of x) if (y.has(w)) n++; return n / Math.min(x.size, y.size) * (n > 1 ? 1 : 0.5); };
export const fresh = (all: Finding[], today: string) => all.filter((f) => f.goodUntil >= today);

export const twin = (hook: string, past: string[], s: Strategy) => past.find((p) => alike(p, hook) >= s.limits.tooAlike);

/** What is wrong with one idea, in plain words. Empty means it may be scored. */
export const faults = (i: Idea, c: {strategy: Strategy; audiences: Audience[]; research: Finding[]; keywords: Keyword[]; past: string[]; words?: string[]; today: string}): string[] => {
  const out: string[] = [], aud = c.audiences.find((a) => a.id === i.audience), all = [...i.hooks.map((h) => h.text), ...i.script, i.caption].join('\n');
  if (!aud) out.push(`unknown audience "${i.audience}"`); else if (!aud.brands.includes(i.brand)) out.push(`${aud.name} is not an audience of ${i.brand}`);
  if (!c.strategy.objectives[i.brand][i.objective]) out.push(`unknown objective "${i.objective}"`);
  if (c.strategy.locked[i.category] && !i.proof) out.push(`${i.category}: ${c.strategy.locked[i.category]}`);
  if (i.format === 'carousel') out.push('carousels are not made by the current film maker');
  if (new Set(i.hooks.map((h) => h.type)).size < 4) out.push('the hooks must be of at least four kinds');
  i.hooks.forEach((h, a) => { for (const g of i.hooks.slice(a + 1)) if (words(h.text).size > 1 && alike(h.text, g.text) >= 0.99) out.push(`two hooks say the same: "${h.text}" and "${g.text}"`); });
  // A website audit is an offer the owner named. Every other "free website" stays banned.
  const checked = all.replace(/free website (?:audit|check)/gi, 'website audit');
  for (const [re, why] of [...banned, ...(i.brand === 'orbit' ? orbitBanned : [])]) { const m = checked.match(re); if (m) out.push(`contains ${why}: "${m[0]}"`); }
  for (const m of i.caption.matchAll(/(?:₹|\bRs\.? ?)\s*([\d,]+)/g)) if (i.brand === 'orbit' || m[1].replaceAll(',', '') !== '10000') out.push(`the caption has a price the owner has not given: "${m[0]}"`);
  if (i.brand === 'orbit' && !/coming soon|by the end of January/i.test(i.caption)) out.push('an Orbit caption must say "Coming soon"');
  if (!new RegExp(`\\b${i.word}\\b`).test(i.caption)) out.push(`the caption does not ask for the word ${i.word}`);
  if (!/example/i.test(i.caption)) out.push('the caption must say that the people and the shop are examples');
  for (const r of i.research) { const f = c.research.find((x) => x.id === r); if (!f) out.push(`no finding called "${r}"`); else if (f.goodUntil < c.today) out.push(`the finding "${r}" is out of date`); }
  if (c.words?.includes(i.word)) out.push(`the word ${i.word} was used before, so a message could not be traced to one reel`);
  if (!i.hooks.some((h) => !twin(h.text, c.past, c.strategy))) out.push(`every hook is too close to one already made: "${twin(i.hooks[0].text, c.past, c.strategy)}"`);
  return [...new Set([...out, ...seo(i, c.keywords)])];
};
/** Search words belong in the caption once, and a place only where the buyer is local. */
export const seo = (i: Idea, known: Keyword[]): string[] => {
  const out: string[] = [], cap = i.caption.toLowerCase();
  for (const k of i.keywords) if (!known.some((x) => x.brand === i.brand && x.keyword.toLowerCase() === k.toLowerCase())) out.push(`"${k}" is not in the keyword list for ${i.brand}`);
  if (!i.keywords.some((k) => cap.includes(k.toLowerCase()))) out.push('no keyword is in the caption');
  for (const k of i.keywords) if (cap.split(k.toLowerCase()).length - 1 > 2) out.push(`"${k}" is repeated too often`);
  if ((cap.match(/bengaluru|bangalore/g) ?? []).length > 2) out.push('the city is named too often'); if (i.brand === 'orbit' && /bengaluru|bangalore/.test(cap)) out.push('Orbit is not tied to one city');
  return out;
};
const mean = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
/** A hook that is not clear, or does not match the film, cannot be saved by being curious. */
export const hookScore = (h: Hook, pref = 1) => { if (!h.marks) return 0; const m = h.marks, low = Math.min(m.clarity, m.honest); return (low < 6 ? low / 2 : mean(HOOK_MARKS.map((k) => m[k]))) * pref; };
/** Never one that is close to a reel already made. */
export const bestHook = (i: Idea, s: Strategy, past: string[] = []) => i.hooks.map((h, n) => [n, twin(h.text, past, s) ? -1 : hookScore(h, s.prefs[i.brand].hook[h.type] ?? 1)]).sort((a, b) => b[1] - a[1])[0][0];
/** The plain score out of 100. What we learned is kept apart from it, so both can be seen. */
export const score = (i: Idea, s: Strategy) => (i.marks ? COMPONENTS.reduce((a, k) => a + s.weights[k] * i.marks![k], 0) : 0);
export const learned = (i: Idea, s: Strategy) => (s.prefs[i.brand].category[i.category] ?? 1) * (s.prefs[i.brand].audience[i.audience] ?? 1);
export const campaignId = (brand: Brand, date: string, word: string) => `${brand === 'orbit' ? 'ORB' : 'IWA'}-${date.replaceAll('-', '')}-${word}`;
/** A link that says which reel it came from. Instagram does not make caption links tappable, so this is for the bio, stories and replies. */
export const trackedLink = (url: string, campaign: string) => { const u = new URL(url); for (const [k, v] of [['utm_source', 'instagram'], ['utm_medium', 'reel'], ['utm_campaign', campaign.toLowerCase()]]) u.searchParams.set(k, v); return u.toString(); };

export type Choice = {picked: Idea[]; left: {id: string; brand: Brand; score: number; why: string}[]};
/** Takes the best first, but never lets one audience, kind or ask fill the day. A weak idea is left out, even if a slot stays empty. */
export const choose = (ideas: Idea[], s: Strategy, date: string): Choice => {
  const l = s.limits, picked: Idea[] = [], left: Choice['left'] = [];
  for (const brand of BRANDS) {
    const mine: Idea[] = [], sorted = ideas.filter((i) => i.brand === brand).map((i) => ({...i, score: score(i, s)})).sort((a, b) => b.score * learned(b, s) - a.score * learned(a, s)), count = (k: 'audience' | 'category' | 'objective', v: string) => mine.filter((m) => m[k] === v).length;
    for (const i of sorted) {
      const same = mine.find((m) => alike(m.hooks[m.hook].text, i.hooks[i.hook].text) >= l.tooAlike), why = i.score < l.minScore ? `scored ${i.score.toFixed(1)}, under ${l.minScore}` : (i.marks?.originality ?? 0) < l.minOriginality ? 'not new enough' : mine.length >= l.perBrand ? 'the day is full' : count('audience', i.audience) >= l.perAudience ? `enough for ${i.audience} today` : count('category', i.category) >= l.perCategory ? `enough ${i.category} today` : count('objective', i.objective) >= l.perObjective ? `"${i.objective}" is asked often enough today` : same ? `too close to ${same.id}` : [...picked, ...mine].some((m) => m.word === i.word) ? `the word ${i.word} is taken` : null;
      if (why) left.push({id: i.id, brand, score: Math.round(i.score), why}); else mine.push({...i, score: Math.round(i.score * 10) / 10, campaign: campaignId(brand, date, i.word)});
    }
    picked.push(...mine);
  }
  return {picked, left};
};
