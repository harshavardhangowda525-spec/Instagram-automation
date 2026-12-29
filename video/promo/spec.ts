/** A promo: about eighteen seconds, one huge line at a time, and our own 3D object carrying every cut. Pictures and sound both read their times from here. */
import type {Project} from '../daily/spec.ts';
export type ArtName = 'cake' | 'cup' | 'bun' | 'dosa' | 'thali' | 'shop' | 'flower' | 'hair';
export type Row = {icon?: string; art?: ArtName; a: string; b?: string; tag?: string; tone?: 'good' | 'bad' | 'plain'};
/** A product screen. Its name bar always says "example". */
export type Screen = {name: string} & (
  {k: 'site'; art: ArtName; bg: string; head: string; button: string; chips: string[]} | {k: 'shop'; head: string; items: [ArtName, string, string][]} | {k: 'chat'; lines: {me?: boolean; text: string}[]}
  | {k: 'list'; head: string; rows: Row[]; ticks?: boolean} | {k: 'map'; head: string; label: string} | {k: 'bill'; shop: string; total: string; rows: [string, string][]; twice?: string} | {k: 'token'; big: string; head: string; sub: string; ahead: number}
  | {k: 'days'; /** The old day is not a free slot. */ keep?: boolean; head: string; who: string; from: [number, number]; to: [number, number]} | {k: 'call'; head: string; lines: {me?: boolean; text: string}[]});
export type Wall = {k: 'photo' | 'chat' | 'call' | 'bill' | 'token'; text: string[]};
export type Promo = {
  project: Project;
  hook: {say: string; lines: string[]; wall: Wall};
  /** "ring" is the line that gets circled. */
  turn: {say: string; lines: string[]; ring: string; /** The bad version, shown out of focus under the first line. */ before?: Screen};
  shots: {say: string; items: {on: string; title: string[]; screen: Screen}[]};
  payoff: {say: string; lines: string[]; card: {art?: ArtName; icon?: string; bg: string; title: string; sub: string; button: string; done: string}; tap: string; /** It happens by itself, so no cursor. */ auto?: boolean; stack: Row[]};
  end: {say: string; service: string; button: string; on: string};
  voice?: {seconds: number; words: number[]}[];
};
export const beatsOf = (p: Promo) => [p.hook.say, p.turn.say, p.shots.say, p.payoff.say, p.end.say];
const LEAD = 0.1, GAP = [0.5, 0.45, 0.75, 1.15, 1.3], plain = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
export const spansOf = (p: Promo) => { let at = LEAD; return beatsOf(p).map((say, i) => { const w = say.split(/\s+/), sec = p.voice?.[i].seconds ?? say.length / 15, all = say.length; let c = 0; const words = w.map((x, j) => { const t = p.voice?.[i].words[j] ?? (c / all) * sec; c += x.length + 1; return {w: x, at: at + t}; }), o = {at, end: at + sec, words}; at = o.end + GAP[i]; return o; }); };
export const promoSeconds = (p: Promo) => { const s = spansOf(p); return s[4].end + GAP[4]; };
/** When each line of a scene is spoken. Lines must be the words of the script, in order. */
const linesAt = (words: {w: string; at: number}[], lines: string[], where: string) => { let j = 0; return lines.map((l) => { const q = l.split(/\s+/).map(plain); while (j <= words.length - q.length && !q.every((x, n) => plain(words[j + n].w) === x)) j++; if (j > words.length - q.length) throw new Error(`"${l}" is not said in ${where}`); const t = words[j].at; j += q.length; return t; }); };
export const cues = (p: Promo) => {
  const s = spansOf(p), hook = linesAt(s[0].words, p.hook.lines, 'the hook'), turn = linesAt(s[1].words, p.turn.lines, 'the turn'), shots = linesAt(s[2].words, p.shots.items.map((x) => x.on), 'the shots').map((t) => t - 0.12), pay = linesAt(s[3].words, p.payoff.lines, 'the payoff');
  if (!p.turn.lines.includes(p.turn.ring)) throw new Error('The ring must be one of the turn lines');
  const [tap] = linesAt(s[3].words, [p.payoff.tap], 'the payoff'), [button] = linesAt(s[4].words, [p.end.on], 'the end'), total = promoSeconds(p);
  return {hook: hook.map((t, i) => (i ? t : 0.03)), wall: hook[hook.length - 1] + 0.1, turnIn: s[1].at - 0.34, turn, shotsIn: s[2].at - 0.36, shots, payIn: s[3].at - 0.36, pay, tap: tap + 0.12, endIn: s[4].at - 0.36, end: s[4].at, button, loop: total - 0.42, total, spans: s};
};
