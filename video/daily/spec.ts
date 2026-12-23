/** A daily reel is data: 2 to 4 scenes with words. The agent writes one of these; video and sound both read it. */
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
  | {type: 'site'; headline: string; after: string; say: string; sayAfter: string; name: string; kind: string; search: string; others: string[]; siteHeadline: string; open: string};
/** voice: how long each spoken line really is, in seconds, per scene and then the closing card. Left out, it is estimated. */
export type Reel = {project: Project; scenes: SceneSpec[]; voice?: number[][]; /** Wall, light, colours and music. */ world?: World};
export type Who = 'narrator' | 'customer' | 'aria';
export type Line = {who: Who; text: string};

export const FPS = 30;
/** The shortest each scene may be. A scene grows to fit what is said in it. */
export const SECONDS: Record<SceneSpec['type'] | 'end', number> = {shutter: 2.1, messages: 4.4, thrown: 2.3, chat: 5.9, street: 3, board: 3.2, bill: 3.6, diary: 3.4, door: 2.6, clock: 2.8, site: 7.3, end: 4.2};
export const PRICE = '₹10,000';
const END: Record<Project, string> = {orbit: 'Orbit, the AI front desk for small businesses. Coming soon.', website: `Your business website, for ${PRICE}. DM us: website.`};
/** Messages that have already landed when the scene opens, so the first frame is never empty. */
export const PILE_LEAD = 1.1;
/** When message i of n lands, in seconds from the start of a scene of this length. Picture and sound both use this. */
export const messageAt = (i: number, n: number, len: number) => (i / n) * (len - 1.4 + PILE_LEAD) - PILE_LEAD;

/** When the clock's hands arrive, in a scene of this length. Picture and sound both use this. */
export const clockStops = (len: number) => Math.max(1.7, len * 0.66);
/** Everything spoken in a scene, in order. */
export const linesOf = (s: SceneSpec): Line[] => {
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
    } else if (type === 'thrown') starts = [0.25, 0.25 + d[0] + 0.3]; else { const end = i === r.scenes.length; starts = [end ? 0.5 : 0.3]; if (end) tail = 0.9; }
    o.says = lines.map((l, k) => ({...l, start: starts[k], seconds: d[k]})); const last = o.says[o.says.length - 1]; o.len = Math.max(o.len, last.start + last.seconds + tail); at += o.len; return o;
  });
};
export const totalSeconds = (r: Reel) => timeline(r).reduce((a, s) => a + s.len, 0);
