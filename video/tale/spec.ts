/** A tale: one owner's problem, told in the style of "Your shop sleeps". The words and moments are here; the pictures are in Pictures.tsx. Every moment is worked out from the recorded voice, for the picture and the sound alike. */
export type Tap = [/** seconds after the second title line */ number, number, number];
export type Tale = {
  id: string; project: 'website' | 'orbit'; /** The one word to send. */ word: string; /** What the agent is, in one line, under its name. */ who?: string;
  /** Stamped out one line at a time. The last line then acts out its meaning. */ hook: {say: string; lines: string[]; act: 'double' | 'blur' | 'leave' | 'shake' | 'sink' | 'crumble'};
  /** The problem fills the screen. The object lands on the last line, then clears it all away. */ wall: {say: string; lines: string[]; drops: number; hit: 'front' | 'left' | 'above' | 'wipe'};
  turn: {say: string; lines: string[]; look: 'slab' | 'neon' | 'line'};
  sheets: {say: string; title: [string, string]; name: string; phone?: boolean; taps?: Tap[]; hold?: number}[];
  pay: {say: string; lines: string[]; pops: number; tap?: Tap};
  /** Said and shown at the end when it is not simply on sale. */ soon?: {say: string; line: [string, string]};
  root?: number;
};
export const END = {website: {name: 'Infinity Web and Apps.', big: ['Infinity', 'Web and Apps'], does: ['Websites', 'Mobile apps', 'AI automations'], ask: 'Want this for your business? We build it.', line: ['We build websites, mobile', 'apps and AI automations.'], msg: (w: string) => `Message us ${w}.`, button: (w: string) => `Message “${w}” to start`},
  orbit: {name: 'Orbit. Your AI team.', big: ['Orbit', 'Your AI team'], does: ['Answers customers', 'Takes bookings', 'Sends reminders', 'Keeps the books'], ask: 'Want this for your business? Coming soon.', line: ['Coming soon.', 'Follow @orbit_ai_bingo'], msg: (w: string) => `Message ${w}, and hear first.`, button: (w: string) => `Message “${w}”, hear first`}} as const;
export const lines = (f: Tale) => { const e = END[f.project]; return [f.hook.say, f.wall.say, f.turn.say, ...f.sheets.map((s) => s.say), f.pay.say, e.name, f.soon?.say ?? e.ask, e.msg(f.word)]; };
export type Voice = {seconds: number; words: number[]; speak: string}[];
const plain = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}₹]/gu, '');
/** When each shown line is spoken. A line that is not in the script takes the next free moment. */
const when = (say: string, v: Voice[number], at: number, shown: string[], gap: number) => { const w = say.split(/\s+/).map(plain); let j = 0, last = -9; return shown.map((l, i) => { const first = plain(l.split(/\s+/)[0]), k = w.indexOf(first, j); let t = k >= 0 ? at + (v.words[k] ?? 0) : i ? last + gap : at; if (k >= 0) j = k + 1; t = Math.max(t, last + gap); last = t; return t; }); };
export const cues = (f: Tale, voice: Voice) => {
  const n = f.sheets.length, say: number[] = []; let i = 0; const at = (t: number) => { say[i] = t; return voice[i++]; };
  // The whole first line can be read within a second, ahead of the voice.
  let v = at(0.3); const hook = f.hook.lines.map((_, k) => 0.14 + k * (f.hook.lines.length > 3 ? 0.27 : 0.34)), act = Math.max(0.3 + v.seconds - 0.12, hook.at(-1)! + 0.42);
  const wallIn = act + 0.36; v = at(wallIn + 0.22); const wall = when(f.wall.say, v, wallIn + 0.18, f.wall.lines, 0.28), drops = Array.from({length: f.wall.drops}, (_, k) => wallIn + (k / f.wall.drops) * Math.max(0.7, v.seconds - 0.1)), smash = Math.max(wallIn + 0.22 + v.seconds + 0.3, wall.at(-1)! + 0.72);
  v = at(smash + 0.2); const turn = when(f.turn.say, v, smash + 0.18, f.turn.lines, 0.3), land = Math.max(turn.at(-1)! + 0.05, smash + 0.6), through = Math.max(smash + 0.2 + v.seconds + 0.22, land + 0.6);
  let t = through + 0.24; const sheets = f.sheets.map((s) => { v = at(t + 0.26); const title = when(s.say, v, t + 0.24, s.title, 0.34), taps = (s.taps ?? []).map(([d, x, y]) => [title[1] + d, x, y] as [number, number, number]), end = Math.max(t + 0.26 + v.seconds + 0.3, title[1] + (s.hold ?? 1), ...taps.map((q) => q[0] + 0.5)), o = {in: t, title, taps, out: end}; t = end; return o; });
  const whip = t, day = whip + 0.24; v = at(day + 0.2); const pay = when(f.pay.say, v, day + 0.16, f.pay.lines, 0.3), pops = Array.from({length: f.pay.pops}, (_, k) => pay[0] + 0.42 + k * 0.3), tap = f.pay.tap ? ([pops.at(-1)! + f.pay.tap[0], f.pay.tap[1], f.pay.tap[2]] as [number, number, number]) : null;
  const fold = Math.max(day + 0.2 + v.seconds + 0.3, pops.at(-1)! + 0.7, (tap?.[0] ?? 0) + 0.6), end = fold + 0.32; v = at(end + 0.12); const name = [end + 0.12, end + 0.52]; const askAt = end + 0.12 + v.seconds + 0.12;
  v = at(askAt); const e = when(f.soon?.say ?? END[f.project].ask, v, askAt, ['Want this', 'for your', 'business?'], 0.3), serve = e[2] + 0.3, button = Math.max(askAt + v.seconds + 0.02, e[2] + 0.62); v = at(button); const press = button + Math.max(0.75, v.seconds - 0.45), loop = Math.max(press + 0.4, button + v.seconds + 0.1), total = Math.ceil((loop + 0.5) * 30) / 30;
  return {say, hook, act, wallIn, wall, drops, smash, turn, land, through, sheets, whip, day, pay, pops, tap, fold, end, name, ask: e, serve, button, press, loop, total, n};
};
export type Cues = ReturnType<typeof cues>;
