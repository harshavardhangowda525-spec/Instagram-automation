/** An explainer: one voice explains the service from start to end, and every picture moves on the word that names it. */
import type {Project} from '../daily/spec.ts';
export type Beat = {say: string; /** Words that get a box when spoken. */ keys: string[]};
/** Something on a panel. It arrives on the phrase "on" and may change on the phrase "then". */
export type Block = {on?: string; ring?: boolean} & (
  {k: 'say'; who: string; text: string; mine?: boolean} | {k: 'row'; icon?: string; a: string; b?: string; look?: Look; then?: string; to?: {a: string; b?: string; look: Look; icon?: string}} | {k: 'hero'; text: string; chips?: string[]} | {k: 'photos'; icons: string[]; /** One moving strip, like a feed. */ roll?: boolean}
  | {k: 'map'; text: string} | {k: 'button'; icon: string; text: string; tap?: string; /** What it says once tapped. */ done?: string} | {k: 'toast'; icon: string; title: string; text: string} | {k: 'sum'; title: string; rows: [string, string][]} | {k: 'load'; then: string} | {k: 'big'; icon: string; text: string; look?: Look; then?: string; to?: {icon: string; text: string; look: Look}} | {k: 'zoom'; text: string; then: string});
export type Look = 'plain' | 'good' | 'bad' | 'tint';
export type Panel = {skin: 'site' | 'orbit' | 'phone' | 'page' | 'note' | 'search'; title: string; blocks: Block[]};
export type Stage = {k: 'two'; l: Panel; r: Panel} | {k: 'one'; p: Panel} | {k: 'pile'; icon: string; label: string; items: {icon: string; text: string; on: string}[]} | {k: 'cards'} | {k: 'draw'; /** A drawn scene, see Draw.tsx. */ art: 'chair' | 'year' | 'taps' | 'shopOwner' | 'shopPhone' | 'pages' | 'photos' | 'letters' | 'door' | 'hair' | 'sign' | 'owed' | 'openq' | 'quiet' | 'stamp' | 'scripts' | 'places' | 'shoebox' | 'lookup' | 'late' | 'pick' | 'two' | 'copy' | 'gst' | 'egg' | 'cash' | 'scroll' | 'rings' | 'ready' | 'board' | 'moved' | 'contact' | 'flour' | 'bday' | 'asleep' | 'shut' | 'replies' | 'rent' | 'gap' | 'hindi'; /** The phrase on which it changes. */ on: string} | {k: 'orbit'; name: string; team: string; soon: string};
export type Story = {turn: number; /** Infinity only, for a service without a price: what the card says, the badge, the phrase it lands on, and the word people send. */ service?: {card: string; badge: string; icon: string; on: string; word: string}; /** Infinity only: takes the place of the fourth panel while we say what we offer (beat eight). */ last?: Panel; /** Orbit only: the icons under the name, when they are not the four parts. */ icons?: string[]; /** Orbit only: replaces "Coming soon". */ soon?: string; hook: Stage; promise: Stage; problem: Stage; /** One panel for each part, and the phrase on which its big card moves aside. */ parts: {dock: string; p: Panel}[]; /** Orbit only: beat eight. */ offer?: Stage; reply?: string; /** Website only: a card beside the panel until our name is said. */ aside?: {icon: string; text: string}};
export type Film = {
  /** Set for every film after the first two: its pictures, as data. */
  story?: Story;
  project: Project; shop: {name: string; kind: string};
  /** The four parts. "title" stays on the side, "ask" is the big card. */
  parts: {title: string; ask: string; icon: string}[];
  /** Nine: hook, promise, problem, part one to four, offer (Orbit: you take over), closing. Or four, for a short reel of one idea: hook, what happens instead, who we are, closing. A short reel has no parts. */
  beats: Beat[];
  /** Real length of each spoken beat and when each of its words starts. Measured from the voice. */
  voice?: {seconds: number; words: number[]}[];
};
export type Span = {at: number; end: number; words: {w: string; at: number; key: boolean}[]};
export const plain = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const find = (all: string[], phrase: string) => { const q = phrase.split(/\s+/).map(plain); return all.findIndex((_, j) => q.every((x, n) => plain(all[j + n] ?? '') === x)); };
const LEAD = 0.12, GAP = [0.12, 0.2, 0.28, 0.24, 0.24, 0.24, 0.75, 0.7, 1.5], SHORT = [0.15, 0.9, 0.3, 0.8];
export const isShort = (f: Film) => f.beats.length === 4;
export const spans = (f: Film): Span[] => {
  let at = LEAD;
  return f.beats.map((b, i) => {
    const w = b.say.split(/\s+/), on = new Set<number>(); for (const k of b.keys) { const j = find(w, k); if (j < 0) throw new Error(`"${k}" is not said in "${b.say}"`); k.split(/\s+/).forEach((_, n) => on.add(j + n)); }
    const sec = f.voice?.[i].seconds ?? b.say.length / 15.5, all = w.reduce((a, x) => a + x.length + 1, 0); let c = 0;
    const words = w.map((x, j) => { const t = f.voice?.[i].words[j] ?? (c / all) * sec; c += x.length + 1; return {w: x, at: at + t, key: on.has(j)}; }), o = {at, end: at + sec, words}; at = o.end + (isShort(f) ? SHORT : GAP)[i]; return o;
  });
};
export const seconds = (f: Film) => { const s = spans(f); return s[s.length - 1].end + (isShort(f) ? SHORT[3] : GAP[8]); };
/** When a phrase is spoken. Throws if it is not in the script, so a picture can never wait for a word that never comes. */
export const said = (f: Film) => { const s = spans(f); return (beat: number, phrase: string) => { const j = find(s[beat].words.map((x) => x.w), phrase); if (j < 0) throw new Error(`"${phrase}" is not in beat ${beat}`); return s[beat].words[j].at; }; };
/** Every moment something happens. Picture and sound both read this. */
export const moments = (f: Film) => {
  const s = spans(f), at = said(f), web = f.project === 'website', close = s[s.length - 1].at - 0.1, start = isShort(f) ? [] : [3, 4, 5, 6].map((i) => s[i].at - 0.1);
  /** The big card leaves for the side when its question has been asked. */
  const dock = (f.story ? f.story.parts.map((p, i) => at(i + 3, p.dock)) : web ? [at(3, 'Your website'), at(4, 'They see'), at(5, 'Your timings'), at(6, 'One tap')] : [at(3, 'A customer'), at(4, 'She finds'), at(5, 'Your customer'), at(6, 'Scan')]).map((x) => x - 0.22);
  return {s, start, dock, offer: isShort(f) ? close : s[7].at - 0.1, close, promise: s[1].at - 0.05, problem: s[2].at - 0.05,
    web: web && !f.story ? {link: at(1, 'answers'), look: at(2, 'look you up'), none: at(2, 'nothing'), next: at(2, 'next shop'), work: at(3, 'your work'), services: at(3, 'services'), photos: at(4, 'real photos'), person: at(4, 'the person'), hours: at(5, 'timings'), map: at(5, 'map'), tap: at(6, 'One tap'), ring: at(6, 'phone'), us: at(7, 'Infinity'), city: at(7, 'Bengaluru'), price: at(7, '₹10,000'), type: at(8, 'WEBSITE'), tell: at(8, 'tell us')} : null,
    orbit: web || f.story ? null : {night: at(0, 'never'), name: at(1, 'Orbit'), team: at(1, 'AI team'), soon: at(1, 'coming soon'), you: at(2, 'is you'), jobs: [at(2, 'You reply'), at(2, 'you write'), at(2, 'you remind'), at(2, 'you do')], ask: at(3, 'are you free'), aria: at(3, 'Aria'), answer: at(3, 'Aria') + 0.45, slot: at(4, 'free slot'), book: at(4, 'books it'), two: at(4, 'two people'), remind: at(5, 'gets one'), chase: at(5, 'have to chase'), scan: at(6, 'Scan'), noted: at(6, 'noted'), sum: at(6, 'one summary'), over: at(7, 'simply'), follow: at(8, 'Follow us')}};
};
/** Everything that lands, changes or is tapped in a story film, with its sound. */
export const events = (f: Film) => {
  const out: {t: number; s: 'land' | 'ding' | 'bad' | 'tap'}[] = [], at = said(f), m = moments(f), st = f.story; if (!st) return out;
  const panel = (p: Panel, b: number, from: number) => { for (const x of p.blocks) { out.push({t: x.on ? at(b, x.on) : from + 0.35, s: 'ding'}); if ('then' in x && x.then) out.push({t: at(b, x.then), s: 'to' in x && x.to?.look === 'bad' ? 'bad' : 'ding'}); if (x.k === 'button' && x.tap) out.push({t: at(b, x.tap) + 0.2, s: 'tap'}); } };
  const stage = (g: Stage, b: number, from: number) => { out.push({t: from, s: 'land'}); if (g.k === 'two') { panel(g.l, b, from); panel(g.r, b, from + 0.15); } if (g.k === 'one') panel(g.p, b, from); if (g.k === 'pile') g.items.forEach((x) => out.push({t: at(b, x.on), s: 'land'})); if (g.k === 'cards') [0, 1, 2, 3].forEach((i) => out.push({t: from + i * 0.13, s: 'land'})); if (g.k === 'draw') out.push({t: at(b, g.on), s: 'bad'}); if (g.k === 'orbit') [g.name, g.soon].forEach((x) => out.push({t: at(b, x), s: 'ding'})); };
  stage(st.hook, 0, 0.02); stage(st.promise, 1, m.promise); stage(st.problem, 2, m.problem); st.parts.forEach((p, i) => panel(p.p, i + 3, m.start[i])); if (st.offer) stage(st.offer, 7, m.offer); if (st.last) panel(st.last, 7, m.offer); return out;
};
/** Splits a beat into pages of at most two short lines. It looks for the split that keeps phrases together and leaves no word alone. */
export const pages = (s: Span, max = 21) => {
  const lines = (w: Span['words']) => { const len = (l: Span['words']) => l.map((x) => x.w).join(' ').length; if (len(w) <= max) return [w]; let best: Span['words'][] | null = null, low = Infinity; for (let i = 1; i < w.length; i++) { const a = len(w.slice(0, i)), b = len(w.slice(i)), cut = w[i - 1].key && w[i].key ? 8 : 0; if (a <= max && b <= max && Math.abs(a - b) + cut < low) { low = Math.abs(a - b) + cut; best = [w.slice(0, i), w.slice(i)]; } } return best; };
  const out: Span['words'][][] = []; let from = 0;
  while (from < s.words.length) {
    let to = from; while (to < s.words.length - 1 && !/[.?!]$/.test(s.words[to].w)) to++; const w = s.words.slice(from, to + 1), n = w.length, cost = [0, ...Array(n).fill(Infinity)] as number[], back = Array(n + 1).fill(0) as number[];
    for (let e = 1; e <= n; e++) for (let a = 0; a < e; a++) { const l = lines(w.slice(a, e)); if (!l) continue; const chars = w.slice(a, e).map((x) => x.w).join(' ').length, c = cost[a] + 10 + (n > 2 && chars < 15 ? 14 : 0) + (e < n ? (/,$/.test(w[e - 1].w) ? 0 : w[e - 1].key && w[e].key ? 30 : 7) : 0); if (c < cost[e]) { cost[e] = c; back[e] = a; } }
    const cuts: number[] = []; for (let e = n; e > 0; e = back[e]) cuts.unshift(e); let a = 0; for (const e of cuts) { out.push(lines(w.slice(a, e))!); a = e; } from = to + 1;
  }
  return out;
};
