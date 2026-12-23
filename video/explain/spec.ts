/** An explainer: one voice explains the service from start to end, and every picture moves on the word that names it. */
import type {Project} from '../daily/spec.ts';
export type Beat = {say: string; /** Words that get a box when spoken. */ keys: string[]};
export type Film = {
  project: Project; shop: {name: string; kind: string};
  /** The four parts. "title" stays on the side, "ask" is the big card. */
  parts: {title: string; ask: string; icon: string}[];
  /** Always nine: hook, promise, problem, part one to four, offer (Orbit: you take over), closing. */
  beats: Beat[];
  /** Real length of each spoken beat and when each of its words starts. Measured from the voice. */
  voice?: {seconds: number; words: number[]}[];
};
export type Span = {at: number; end: number; words: {w: string; at: number; key: boolean}[]};
export const plain = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const find = (all: string[], phrase: string) => { const q = phrase.split(/\s+/).map(plain); return all.findIndex((_, j) => q.every((x, n) => plain(all[j + n] ?? '') === x)); };
const LEAD = 0.12, GAP = [0.12, 0.2, 0.28, 0.24, 0.24, 0.24, 0.75, 0.7, 1.5];
export const spans = (f: Film): Span[] => {
  let at = LEAD;
  return f.beats.map((b, i) => {
    const w = b.say.split(/\s+/), on = new Set<number>(); for (const k of b.keys) { const j = find(w, k); if (j < 0) throw new Error(`"${k}" is not said in "${b.say}"`); k.split(/\s+/).forEach((_, n) => on.add(j + n)); }
    const sec = f.voice?.[i].seconds ?? b.say.length / 15.5, all = w.reduce((a, x) => a + x.length + 1, 0); let c = 0;
    const words = w.map((x, j) => { const t = f.voice?.[i].words[j] ?? (c / all) * sec; c += x.length + 1; return {w: x, at: at + t, key: on.has(j)}; }), o = {at, end: at + sec, words}; at = o.end + GAP[i]; return o;
  });
};
export const seconds = (f: Film) => { const s = spans(f); return s[s.length - 1].end + GAP[8]; };
/** When a phrase is spoken. Throws if it is not in the script, so a picture can never wait for a word that never comes. */
export const said = (f: Film) => { const s = spans(f); return (beat: number, phrase: string) => { const j = find(s[beat].words.map((x) => x.w), phrase); if (j < 0) throw new Error(`"${phrase}" is not in beat ${beat}`); return s[beat].words[j].at; }; };
/** Every moment something happens. Picture and sound both read this. */
export const moments = (f: Film) => {
  const s = spans(f), at = said(f), web = f.project === 'website', start = [3, 4, 5, 6].map((i) => s[i].at - 0.1);
  /** The big card leaves for the side when its question has been asked. */
  const dock = (web ? [at(3, 'Your website'), at(4, 'They see'), at(5, 'Your timings'), at(6, 'One tap')] : [at(3, 'A customer'), at(4, 'She finds'), at(5, 'Your customer'), at(6, 'Scan')]).map((x) => x - 0.22);
  return {s, start, dock, offer: s[7].at - 0.1, close: s[8].at - 0.1, promise: s[1].at - 0.05, problem: s[2].at - 0.05,
    web: web ? {link: at(1, 'answers'), look: at(2, 'look you up'), none: at(2, 'nothing'), next: at(2, 'next shop'), work: at(3, 'your work'), services: at(3, 'services'), photos: at(4, 'real photos'), person: at(4, 'the person'), hours: at(5, 'timings'), map: at(5, 'map'), tap: at(6, 'One tap'), ring: at(6, 'phone'), us: at(7, 'Infinity'), city: at(7, 'Bengaluru'), price: at(7, '₹10,000'), type: at(8, 'WEBSITE'), tell: at(8, 'tell us')} : null,
    orbit: web ? null : {night: at(0, 'never'), name: at(1, 'Orbit'), team: at(1, 'AI team'), soon: at(1, 'coming soon'), you: at(2, 'is you'), jobs: [at(2, 'You reply'), at(2, 'you write'), at(2, 'you remind'), at(2, 'you do')], ask: at(3, 'are you free'), aria: at(3, 'Aria'), answer: at(3, 'Aria') + 0.45, slot: at(4, 'free slot'), book: at(4, 'books it'), two: at(4, 'two people'), remind: at(5, 'gets one'), chase: at(5, 'have to chase'), scan: at(6, 'Scan'), noted: at(6, 'noted'), sum: at(6, 'one summary'), over: at(7, 'simply'), follow: at(8, 'Follow us')}};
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
