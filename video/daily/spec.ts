/** A daily reel is data: 2 to 4 scenes with words. The agent writes one of these; video and sound both read it. */
export type Project = 'orbit' | 'website';
export type SceneSpec =
  | {type: 'shutter'; headline: string; word: string}
  | {type: 'messages'; headline: string; messages: string[]}
  | {type: 'thrown'; text: string; time: string}
  | {type: 'chat'; headline: string; shop: string; customer: string; reply: string; confirm: string; booked: [string, string]}
  | {type: 'street'; headline: string; name: string; kind: string; lightsOn: boolean}
  | {type: 'site'; headline: string; name: string; kind: string; search: string; others: string[]; siteHeadline: string; open: string};
export type Reel = {project: Project; scenes: SceneSpec[]};

export const FPS = 30;
export const SECONDS: Record<SceneSpec['type'] | 'end', number> = {shutter: 2.6, messages: 4.8, thrown: 2.6, chat: 6.6, street: 3.6, site: 7.6, end: 4.2};
export const PRICE = '₹10,000';
/** Start and length of every scene, in seconds. The closing card is always added by code, never by the writer. */
export const timeline = (r: Reel) => {
  let at = 0;
  return [...r.scenes.map((s) => s.type), 'end' as const].map((type) => { const o = {type, at, len: SECONDS[type]}; at += o.len; return o; });
};
export const totalSeconds = (r: Reel) => timeline(r).reduce((a, s) => a + s.len, 0);
