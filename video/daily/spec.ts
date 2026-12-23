/** A daily reel is data: 2 to 6 scenes with words. The agent writes one of these; video and sound both read it. */
import type {Paper} from '../system/papers.ts';
import type {World} from '../system/worlds.ts';
export type Project = 'orbit' | 'website';
export type SceneSpec =
  | {type: 'shutter'; headline: string; say: string; word: string}
  | {type: 'messages'; headline: string; say: string; messages: string[]}
  | {type: 'thrown'; headline: string; say: string; text: string; time: string}
  | {type: 'chat'; headline: string; say: string; shop: string; customer: string; reply: string; confirm: string; booked: [string, string]}
  | {type: 'street'; headline: string; say: string; name: string; kind: string; lightsOn: boolean}
  | {type: 'board'; headline: string; say: string; rows: string[]}
  | {type: 'bill'; headline: string; say: string; title: string; lines: [string, string][]; total: string}
  | {type: 'diary'; headline: string; say: string; day: string; slots: [string, string][]}
  | {type: 'door'; headline: string; say: string; from: string; to: string; note: string}
  | {type: 'clock'; headline: string; say: string; from: string; to: string}
  | {type: 'cards'; headline: string; keys: string[]; who: string; shop: string; kind: string}
  | {type: 'step'; card: string; show: Show; text: [string, string]; say: string; keys: string[]}
  | {type: 'versus'; bad: [string, string]; good: [string, string]; say: string; keys: string[]}
  | {type: 'site'; headline: string; after: string; say: string; sayAfter: string; name: string; kind: string; search: string; others: string[]; siteHeadline: string; open: string};
/** What a paper step puts on the table. The first eight belong to the product, the rest are plain drawings. */
export const PARTS: Record<Project, readonly string[]> = {website: ['hours', 'map', 'call', 'work'], orbit: ['reply', 'booked', 'reminder', 'books']};
export const PICTURES = ['clock', 'door', 'phone', 'chat', 'calendar', 'person', 'note', 'pin', 'bag', 'moon', 'scissors', 'cup', 'camera', 'pen'] as const;
export type Show = 'hours' | 'map' | 'call' | 'work' | 'reply' | 'booked' | 'reminder' | 'books' | (typeof PICTURES)[number];
/** voice: how long each spoken line really is, in seconds, per scene and then the closing card. Left out, it is estimated. */
export type Reel = {project: Project; scenes: SceneSpec[]; voice?: number[][]; /** Wall, light, colours and music. */ world?: World; /** Set on a paper reel: the desk it is made on. */ paper?: Paper};
export type Who = 'narrator' | 'customer' | 'aria';
export type Line = {who: Who; text: string};

export const FPS = 30;
/** The shortest each scene may be. A scene grows to fit what is said in it. */
export const SECONDS: Record<SceneSpec['type'] | 'end', number> = {shutter: 2.1, messages: 4.4, thrown: 2.3, chat: 5.9, street: 3, board: 3.2, bill: 3.6, diary: 3.4, door: 2.6, clock: 2.8, cards: 2.8, step: 2.7, versus: 3, site: 7.3, end: 4.2};
export const PRICE = '₹10,000';
const END: Record<Project, string> = {orbit: 'Orbit, the AI front desk for small businesses. Coming soon.', website: `Your business website, for ${PRICE}. DM us: website.`};
/** Messages that have already landed when the scene opens, so the first frame is never empty. */
export const PILE_LEAD = 1.1;
/** When message i of n lands, in seconds from the start of a scene of this length. Picture and sound both use this. */
export const messageAt = (i: number, n: number, len: number) => (i / n) * (len - 1.4 + PILE_LEAD) - PILE_LEAD;

/** Breaks a spoken line into the two most even lines, each at most 23 characters, or gives null if it does not fit. Returns how many words go on the first line. */
export const twoLines = (text: string, max = 23): number | null => { const w = text.trim().split(/\s+/); if (w.join(' ').length <= max) return w.length; let best: number | null = null, low = Infinity; for (let i = 1; i < w.length; i++) { const long = Math.max(w.slice(0, i).join(' ').length, w.slice(i).join(' ').length); if (long <= max && long < low) { low = long; best = i; } } return best; };
/** Paper reels: when card i lands in the opening, and what happens inside a step, in seconds from the start of the scene. */
export const cardAt = (i: number) => (i < 2 ? -0.5 : 0.1) + i * 0.24;
export const STEP = {lift: 0.05, back: 0.95, show: 1.2};
/** When the clock's hands arrive, in a scene of this length. Picture and sound both use this. */
export const clockStops = (len: number) => Math.max(1.7, len * 0.66);
/** Everything spoken in a scene, in order. */
export const linesOf = (s: SceneSpec): Line[] => {
  if (s.type === 'cards') return [{who: 'narrator', text: s.headline.replace('\n', ' ')}];
  const say: Line = {who: 'narrator', text: s.say};
  if (s.type === 'thrown') return [{who: 'customer', text: s.text}, say];
  if (s.type === 'chat') return [{who: 'customer', text: s.customer}, {who: 'aria', text: s.reply}, {who: 'customer', text: s.confirm}, say];
  return s.type === 'site' ? [say, {who: 'narrator', text: s.sayAfter}] : [say];
};
export const allLines = (r: Reel): Line[][] => [...r.scenes.map(linesOf), [{who: 'narrator', text: END[r.project]}]];
const guess = (t: string) => 0.2 + t.replaceAll(PRICE, 'ten thousand rupees').length / 15;
export type Chat = {m1: number; typing: number; m2: number; m3: number; booked: number};
export type Site = {search: number; typed: number; rows: number[]; miss: number; build: number; blocks: number[]; charge: number; live: number};
export type Timed = {type: SceneSpec['type'] | 'end'; at: number; len: number; says: (Line & {start: number; seconds: number})[]; chat?: Chat; site?: Site};
/** Start and length of every scene and spoken line, in seconds. The closing card is always added by code, never by the writer. */
export const timeline = (r: Reel): Timed[] => {
  let at = 0;
  return allLines(r).map((lines, i) => {
    const type: Timed['type'] = r.scenes[i]?.type ?? 'end', d = lines.map((l, k) => r.voice?.[i]?.[k] ?? guess(l.text)), o: Timed = {type, at, len: SECONDS[type], says: []}; let starts: number[], tail = 0.4;
    if (type === 'chat') {
      const m1 = 0.6, m2 = Math.max(1.8, m1 + d[0] + 0.35), m3 = m2 + Math.max(1.2, d[1] + 0.3), booked = m3 + Math.max(0.8, d[2] + 0.15);
      o.chat = {m1, typing: m2 - 0.55, m2, m3, booked}; starts = [m1 + 0.05, m2 + 0.05, m3 + 0.05, booked + 0.35]; o.len = Math.max(o.len, booked + 1.8);
    } else if (type === 'site') {
      const k = Math.max(0, 0.4 + d[0] + 0.2 - 3.9);
      o.site = {search: 0.5, typed: 1.5, rows: [1.6, 1.8, 2.0], miss: 2.4, build: 3.9 + k, blocks: [4.05, 4.35, 4.65, 4.95].map((t) => t + k), charge: 5.3 + k, live: 6.2 + k}; starts = [0.4, 4.2 + k]; o.len += k;
    } else if (type === 'thrown') starts = [0.25, 0.25 + d[0] + 0.3]; else { const end = i === r.scenes.length; starts = [end ? 0.5 : type === 'cards' ? 0.1 : type === 'step' ? 0.15 : 0.3]; if (end) tail = 0.9; }
    o.says = lines.map((l, k) => ({...l, start: starts[k], seconds: d[k]})); const last = o.says[o.says.length - 1]; o.len = Math.max(o.len, last.start + last.seconds + tail); at += o.len; return o;
  });
};
export const totalSeconds = (r: Reel) => timeline(r).reduce((a, s) => a + s.len, 0);
