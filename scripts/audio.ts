/**
 * Sound design, synthesised from scratch and timed to the same cue sheets as the picture.
 * Nothing is sampled, so there is no licence to track. Run: npm run audio
 */
import {writeFileSync} from 'node:fs';
import {rng} from '../video/system/time.ts';
import * as A from '../video/reels/after-hours.data.ts';
import * as L from '../video/reels/lights-on.data.ts';
import {cardAt, clockStops, messageAt, STEP, type Reel, timeline, totalSeconds} from '../video/daily/spec.ts';
import {deskOf} from '../video/system/papers.ts';
import {lookOf} from '../video/system/worlds.ts';
import {pathToFileURL} from 'node:url';

const SR = 48000, TAU = Math.PI * 2;
export class Mix {
  l: Float32Array; r: Float32Array; sl: Float32Array; sr: Float32Array; n: number; dur: number;
  constructor(dur: number) { this.dur = dur; this.n = Math.ceil(dur * SR); [this.l, this.r, this.sl, this.sr] = [0, 0, 0, 0].map(() => new Float32Array(this.n)); }
  /** Adds a voice: fn(time since start, sample index) → sample. */
  voice(at: number, len: number, fn: (t: number, i: number) => number, {gain = 1, pan = 0, send = 0.2} = {}) {
    const s = Math.round(at * SR), m = Math.min(this.n - s, Math.round(len * SR)), gl = gain * Math.cos((pan + 1) * Math.PI / 4), gr = gain * Math.sin((pan + 1) * Math.PI / 4);
    for (let i = Math.max(0, -s); i < m; i++) { const tail = Math.min(1, (m - i) / 480), v = fn(i / SR, i) * tail, k = s + i; this.l[k] += v * gl; this.r[k] += v * gr; this.sl[k] += v * gl * send; this.sr[k] += v * gr * send; }
  }
  reverb(size = 1, decay = 0.84, damp = 0.35) { // feedback delay network, 8 lines
    const D = [1117, 1361, 1559, 1787, 2017, 2251, 2503, 2801].map((d) => Math.round(d * size)), B = D.map((d) => new Float32Array(d)), lp = new Float32Array(8), p = new Int32Array(8), o = new Float32Array(8);
    for (let i = 0; i < this.n; i++) { let sum = 0; for (let k = 0; k < 8; k++) { o[k] = B[k][p[k]]; lp[k] += (o[k] - lp[k]) * (1 - damp); sum += lp[k]; } sum *= 0.25;
      let L0 = 0, R0 = 0; for (let k = 0; k < 8; k++) { B[k][p[k]] = (lp[k] - sum) * decay + (k % 2 ? this.sr[i] : this.sl[i]); p[k] = (p[k] + 1) % D[k]; if (k % 2) R0 += o[k]; else L0 += o[k]; } this.l[i] += L0 * 0.42; this.r[i] += R0 * 0.42; }
  }
  save(path: string, lufsGain = 1) {
    let peak = 0; for (let i = 0; i < this.n; i++) for (const c of [this.l, this.r]) { c[i] = Math.tanh(c[i] * lufsGain); peak = Math.max(peak, Math.abs(c[i])); }
    const g = 0.8 / peak, b = Buffer.alloc(44 + this.n * 4); b.write('RIFF', 0); b.writeUInt32LE(36 + this.n * 4, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(this.n * 4, 40);
    for (let i = 0; i < this.n; i++) { const f = Math.min(1, (this.n - i) / (SR * 0.35)); b.writeInt16LE(Math.round(this.l[i] * g * f * 32767), 44 + i * 4); b.writeInt16LE(Math.round(this.r[i] * g * f * 32767), 46 + i * 4); } writeFileSync(path, b); console.log(path, this.dur + 's');
  }
}
const seeds = {n: 1}; const noise = () => { const r = rng(seeds.n++ * 7919); return () => r() * 2 - 1; };
/** State-variable filter with a moving cutoff. */
const svf = (mode: 'lp' | 'bp' | 'hp', q = 0.8) => { let lo = 0, ba = 0; return (x: number, f: number) => { const c = 2 * Math.sin(Math.PI * Math.min(0.22, f / SR)); for (let k = 0; k < 2; k++) { lo += c * 0.5 * ba * 1; const hi = x - lo - ba / q; ba += c * 0.5 * hi; } return mode === 'lp' ? lo : mode === 'bp' ? ba : x - lo - ba / q; }; };
const exp = (t: number, d: number) => Math.exp(-t / d), hz = (m: number) => 440 * 2 ** ((m - 69) / 12);

export const boom = (m: Mix, at: number, g = 1, low = 38) => { let ph = 0; m.voice(at, 1.8, (t) => { ph += (low + 95 * exp(t, 0.035)) / SR; return Math.tanh(Math.sin(ph * TAU) * 1.7) * exp(t, 0.42); }, {gain: g, send: 0.25}); const n = noise(), f = svf('lp'); m.voice(at, 0.25, (t) => f(n(), 1800 * exp(t, 0.04) + 120) * exp(t, 0.05), {gain: g * 1.3, send: 0.3}); };
export const clang = (m: Mix, at: number, g = 1) => { const P = [143, 211, 327, 402, 553, 709, 941, 1277, 1733, 2309]; const n = noise(), f = svf('bp', 1.5); m.voice(at, 2.2, (t) => P.reduce((a, p, i) => a + Math.sin(TAU * p * t * (1 + 0.002 * Math.sin(t * 31 + i))) * exp(t, 0.7 / (1 + i * 0.45)) / (1 + i * 0.35), 0) * 0.2 + f(n(), 2600) * exp(t, 0.11) * 1.1 + f(n(), 900) * exp(t, 0.3) * 0.25 * (Math.sin(t * 190) > 0 ? 1 : 0.2), {gain: g, send: 0.4}); };
export const clack = (m: Mix, at: number, g: number, pitch: number, pan: number) => { const n = noise(), f = svf('bp', 2); m.voice(at, 0.3, (t) => (Math.sin(TAU * pitch * t) * exp(t, 0.03) + 0.6 * Math.sin(TAU * pitch * 2.71 * t) * exp(t, 0.017) + 0.35 * Math.sin(TAU * pitch * 5.1 * t) * exp(t, 0.009)) + f(n(), 3400) * exp(t, 0.008) * 0.9 + Math.sin(TAU * 92 * t) * exp(t, 0.05) * 0.8, {gain: g, pan, send: 0.22}); };
export const whoosh = (m: Mix, at: number, len: number, g: number, f0: number, f1: number, peak = 0.6, pan0 = -0.5, pan1 = 0.5) => { for (const side of [-1, 1]) { const n = noise(), f = svf('bp', 1.1); m.voice(at, len, (t) => { const x = t / len, e = x < peak ? (x / peak) ** 2.4 : ((1 - x) / (1 - peak)) ** 1.6, p = pan0 + (pan1 - pan0) * x; return f(n(), f0 * (f1 / f0) ** x) * e * (1 + side * p); }, {gain: g, pan: side * 0.8, send: 0.35}); } };
const riser = (m: Mix, at: number, len: number, g: number, note: number) => { const n = noise(), f = svf('bp', 2.4); let p1 = 0, p2 = 0; m.voice(at, len, (t) => { const x = t / len; const fr = hz(note + 12 * x * x); p1 = (p1 + fr / SR) % 1; p2 = (p2 + fr * 1.006 / SR) % 1; return ((p1 + p2 - 1) * 0.28 * x + f(n(), 500 + 7000 * x * x) * 0.9 * x) * x; }, {gain: g, send: 0.4}); };
export const pad = (m: Mix, at: number, len: number, notes: number[], g: number, cut: (t: number) => number, atk = 0.8, rel = 1) => { for (const [i, nt] of notes.entries()) for (const d of [-0.09, 0.08]) { let p = (i * 0.37 + d) % 1; const f = svf('lp', 0.9), fr = hz(nt + d); m.voice(at, len, (t) => { p = (p + fr / SR) % 1; const saw = 2 * ((p + 1) % 1) - 1; return f(saw, cut(t)) * Math.min(1, t / atk) * Math.min(1, (len - t) / rel); }, {gain: (g * 0.62) / notes.length, pan: d * 7, send: 0.45}); } };
export const bell = (m: Mix, at: number, note: number, g: number, pan = 0, d = 0.7) => { const f = hz(note); m.voice(at, d * 4, (t) => Math.sin(TAU * f * t + 1.6 * exp(t, 0.12) * Math.sin(TAU * f * 3.01 * t)) * exp(t, d) * Math.min(1, t / 0.003), {gain: g, pan, send: 0.5}); };
export const pop = (m: Mix, at: number, note: number, g = 0.4) => { const f = hz(note); let p = 0; m.voice(at, 0.2, (t) => { p += f * (1 + 0.8 * exp(t, 0.012)) / SR; return Math.sin(TAU * p) * exp(t, 0.045); }, {gain: g, send: 0.25}); };
export const key = (m: Mix, at: number, g = 0.22) => { const n = noise(), f = svf('bp', 1.6); m.voice(at, 0.06, (t) => f(n(), 2300) * exp(t, 0.007) + Math.sin(TAU * 310 * t) * exp(t, 0.012) * 0.5, {gain: g, pan: 0.1, send: 0.1}); };
export const kick = (m: Mix, at: number, g = 0.8) => { let p = 0; m.voice(at, 0.4, (t) => { p += (46 + 120 * exp(t, 0.022)) / SR; return Math.sin(TAU * p) * exp(t, 0.13); }, {gain: g, send: 0.03}); };
export const hat = (m: Mix, at: number, g = 0.12, pan = 0.2) => { const n = noise(); let last = 0; m.voice(at, 0.08, (t) => { const x = n(), y = x - last; last = x; return y * exp(t, 0.016); }, {gain: g, pan, send: 0.08}); };
const zap = (m: Mix, at: number, len: number, g = 0.5) => { const n = noise(), f = svf('bp', 3); m.voice(at, len, (t) => (Math.sign(Math.sin(TAU * 100 * t)) * 0.3 + f(n(), 4200) * 1.3 + f(n(), 1800) * 0.7) * (Math.sin(TAU * 50 * t) > -0.3 ? 1 : 0.1) * exp(t, len * 0.5), {gain: g, send: 0.3}); };

const afterHours = () => {
  const {T} = A, m = new Mix(T.total), r = rng(4);
  whoosh(m, 0, T.slam, 0.5, 700, 200, 0.95); clang(m, T.slam, 0.85); boom(m, T.slam, 0.95);
  pad(m, 0.3, T.last - 0.1, [38, 45, 50, 53], 0.42, (t) => 180 + 90 * t + 20 * Math.sin(t * 2), 0.6, 0.15);
  let tick = 0.9; while (tick < T.last - 0.1) { kick(m, tick, 0.32 + 0.3 * (tick / T.last)); hat(m, tick + 0.12, 0.05); tick += Math.max(0.24, 0.72 - tick * 0.075); }
  A.messages.forEach((x, i) => { const at = x.at + 0.42 + r() * 0.12; clack(m, at, 0.34 + 0.012 * i, 420 + r() * 420, x.x / 2.6); clack(m, at + 0.09 + r() * 0.05, 0.13, 700 + r() * 300, x.x / 2.6); bell(m, x.at + 0.05, 79 + (i % 3 ? 0 : 5), 0.045 + i * 0.0022, x.x / 2.4, 0.12); });
  riser(m, 3.2, T.last - 0.3 - 3.2, 0.55, 38); whoosh(m, T.last - 0.32, 0.34, 0.8, 300, 2600, 0.94, 0, 0); boom(m, T.last, 1.25, 33); clack(m, T.last, 0.9, 260, 0);
  // hush: a tube hum and a distant street, so the line can be read
  { const n = noise(), f = svf('lp'); m.voice(T.last + 0.25, T.open - T.last, (t) => (Math.sin(TAU * 100 * t) * 0.035 + Math.sin(TAU * 200 * t) * 0.018 + f(n(), 320) * 0.05) * Math.min(1, t / 0.4), {gain: 1, send: 0.1}); }
  bell(m, T.last + 0.75, 62, 0.12, 0, 1.0); bell(m, T.last + 1.35, 58, 0.12, 0, 1.2);
  whoosh(m, T.open - 0.35, 1.0, 1.0, 180, 3800, 0.45, -0.3, 0.3); boom(m, T.open + 0.12, 1.1, 36); clang(m, T.open + 0.02, 0.22);
  whoosh(m, T.sweep, T.gathered - T.sweep, 0.65, 350, 2400, 0.7, -0.9, 0.9); whoosh(m, T.sweep + 0.5, 1.7, 0.4, 900, 4200, 0.75, 0.9, -0.9);
  pad(m, T.open, T.phoneOut - T.open + 0.8, [50, 57, 61, 64, 66], 0.6, (t) => 300 + 2300 * Math.min(1, t / 2.2) - 1000 * Math.min(1, Math.max(0, t - 2.6) / 1.5), 0.5, 1);
  [74, 76, 78, 81, 85, 86, 88, 90, 93, 97].forEach((n, i) => bell(m, T.sweep + 0.55 + i * 0.165, n, 0.085, i % 2 ? 0.6 : -0.6, 0.5)); boom(m, T.gathered, 0.45, 49); bell(m, T.gathered, 86, 0.2, 0, 1.4);
  const beat = 0.5; for (let t = T.gathered + 0.55, i = 0; t < T.total - 1.6; t += beat, i++) { if (t > T.phoneOut - 0.3 && t < T.end + 0.2) continue; kick(m, t, i % 2 ? 0.34 : 0.5); hat(m, t + beat / 2, 0.075, 0.3); if (i % 4 === 3) hat(m, t + beat * 0.75, 0.05, -0.3); }
  const arp = [62, 69, 74, 78, 73, 69, 66, 69]; for (let t = T.gathered + 0.55, i = 0; t < T.total - 1.8; t += beat / 2, i++) bell(m, t, arp[i % 8] + (t > T.end ? 0 : 0), 0.05, Math.sin(i) * 0.6, 0.28);
  pop(m, T.msg1, 74, 0.42); for (let k = 0; k < 3; k++) key(m, T.typing + 0.08 + k * 0.17, 0.12); pop(m, T.msg2, 81, 0.5); pop(m, T.msg3, 76, 0.42); pop(m, T.booked, 86, 0.4); bell(m, T.booked + 0.12, 86, 0.2, -0.2, 0.7); bell(m, T.booked + 0.24, 93, 0.2, 0.2, 1.1);
  whoosh(m, T.phoneOut - 0.05, 0.65, 0.6, 1600, 300, 0.4, 0, 0); boom(m, T.end + 0.2, 0.7, 36); pad(m, T.end + 0.1, T.total - T.end - 0.1, [38, 50, 57, 62, 66, 69], 0.62, () => 1500, 0.25, 1.6);
  [74, 78, 81, 86].forEach((n, i) => bell(m, T.end + 0.3 + i * 0.09, n, 0.14, (i - 1.5) * 0.4, 1.3)); pop(m, T.end + 1.28, 74, 0.35);
  m.reverb(1, 0.83); m.save('public/audio/after-hours.wav', 1.15);
};
const lightsOn = () => {
  const {T} = L, m = new Mix(T.total), r = rng(6);
  for (const side of [-1, 1]) { const n = noise(), f = svf('bp', 0.5), g = svf('lp'); m.voice(0, T.total, (t) => (f(n(), 5200) * 0.075 + g(n(), 500) * 0.10) * Math.min(1, t / 0.05) * (t > T.price ? 0.6 : 1), {gain: 1, pan: side * 0.9, send: 0.05}); }
  for (let i = 0; i < 60; i++) { const at = r() * T.total, f = 1400 + r() * 2400; m.voice(at, 0.05, (t) => Math.sin(TAU * f * t * (1 + t * 6)) * exp(t, 0.008), {gain: 0.05, pan: r() * 2 - 1, send: 0.5}); }
  boom(m, 0.02, 0.75, 41); pad(m, 0, T.live, [40, 47, 52, 55, 59], 0.36, (t) => 240 + 40 * t, 0.15, 0.3);
  { let p = 0; m.voice(0.1, 2.6, (t) => { p += 100 / SR; return Math.sin(TAU * p * 1) * 0.05 + Math.sin(TAU * p * 3) * 0.015; }, {gain: 1, pan: -0.7}); }
  bell(m, 0.35, 71, 0.1, -0.3, 0.9); bell(m, T.line2, 67, 0.14, 0.3, 1.1); boom(m, T.line2, 0.4, 46);
  for (let t = 0.6, i = 0; t < T.live - 0.4; t += 0.5, i++) { kick(m, t, 0.3 + 0.012 * i); if (t > T.search) hat(m, t + 0.25, 0.06); }
  whoosh(m, T.search - 0.1, 0.6, 0.55, 300, 1800, 0.6, 0.2, 0); const q = L.copy.query.length; for (let i = 0; i < q; i++) key(m, T.search + 0.38 + (i / q) * (T.typed - T.search - 0.38) + r() * 0.02);
  [T.r1, T.r2, T.r3].forEach((t, i) => pop(m, t, 71 + i * 3, 0.34)); boom(m, T.miss, 0.85, 34); bell(m, T.miss, 52, 0.22, 0, 0.6); bell(m, T.miss + 0.02, 53, 0.2, 0, 0.6);
  whoosh(m, T.build - 0.1, 0.5, 0.5, 400, 2200); T.blocks.forEach((t, i) => { whoosh(m, t - 0.05, 0.28, 0.28, 900, 2400, 0.85); clack(m, t + 0.2, 0.6, [196, 247, 294, 370][i], 0); kick(m, t + 0.2, 0.55); bell(m, t + 0.2, [64, 68, 71, 76][i], 0.13, 0, 0.5); });
  riser(m, T.charge, T.live - T.charge, 0.45, 52); whoosh(m, T.again, 0.45, 0.45, 2000, 500); pop(m, T.again + 0.42, 83, 0.4); bell(m, T.again + 0.46, 88, 0.16, 0, 0.8); riser(m, T.again + 0.4, T.on - T.again - 0.4, 0.7, 52); pop(m, T.live, 88, 0.35); bell(m, T.live, 88, 0.16, 0, 0.6); whoosh(m, T.on - 0.45, 0.42, 0.6, 2200, 300, 0.7, 0, 0);
  for (const [a, d] of [[0, 0.07], [0.14, 0.05], [0.3, 0.06]] as const) { zap(m, T.on + a, d + 0.04, 0.55); clack(m, T.on + a, 0.3, 900, 0); }
  const F = T.on + 0.42; zap(m, F, 0.3, 0.4); boom(m, F, 1.35, 35); clang(m, F, 0.16); pad(m, F - 0.02, T.price - F + 0.3, [40, 52, 59, 64, 68, 71], 0.85, (t) => 500 + 3200 * exp(t, 1.6), 0.02, 0.5); [76, 80, 83, 88, 92, 95].forEach((n, i) => bell(m, F + i * 0.085, n, 0.13, (i - 2.5) * 0.3, 1.1));
  { let p = 0; m.voice(F, T.price - F, (t) => { p += 100 / SR; return Math.sin(TAU * p) * 0.03 + Math.sin(TAU * p * 2) * 0.02; }, {gain: 1}); }
  const beat = 0.5, arp = [64, 71, 76, 80, 83, 80, 76, 71]; for (let t = F + beat, i = 0; t < T.total - 1.1; t += beat, i++) { if (Math.abs(t - T.price) < 0.45) continue; kick(m, t, i % 2 ? 0.4 : 0.6); hat(m, t + beat / 2, 0.09, 0.3); bell(m, t, arp[(i * 2) % 8], 0.06, -0.5, 0.3); bell(m, t + beat / 2, arp[(i * 2 + 1) % 8], 0.06, 0.5, 0.3); }
  whoosh(m, T.foundOut - 0.25, T.price - T.foundOut + 0.35, 0.95, 250, 3600, 0.8, 0, 0); boom(m, T.price + 0.14, 0.8, 36); for (const [a, d] of [[0.12, 0.07], [0.26, 0.05], [0.42, 0.06]] as const) zap(m, T.price + a, d + 0.03, 0.4); boom(m, T.price + 0.54, 1.1, 41); clang(m, T.price + 0.3, 0.14);
  pad(m, T.price + 0.5, T.total - T.price - 0.5, [40, 52, 56, 59, 64, 68], 0.72, (t) => 900 + 1600 * exp(t, 1.2), 0.03, 1.5); [80, 83, 88].forEach((n, i) => bell(m, T.price + 0.56 + i * 0.1, n, 0.15, (i - 1) * 0.5, 1.2)); pop(m, T.price + 1.32, 76, 0.4);
  m.reverb(1.05, 0.82); m.save('public/audio/lights-on.wav', 1.15);
};
/** Soundtrack for a daily reel: a pulse and pads under effects placed on each scene's own cues. */
/** clips: the spoken lines, 24 kHz mono, in the order of timeline(reel). Music and effects drop under every line. */
export const dailySound = (reel: Reel, path: string, clips: Float32Array[][] = []) => {
  const total = totalSeconds(reel), m = new Mix(total), tl = timeline(reel), end = tl[tl.length - 1].at, orbit = reel.project === 'orbit', {key: up, beat} = reel.paper ? deskOf(reel.paper) : lookOf(reel.world), root = (orbit ? 38 : 40) + up;
  pad(m, 0, end + 0.2, [root, root + 7, root + 12, root + 15], 0.4, (t) => 220 + 60 * t, 0.2, 0.4);
  for (let t = 0.6, i = 0; t < end - 0.4; t += beat, i++) { kick(m, t, i % 2 ? 0.3 : 0.42); hat(m, t + beat / 2, 0.06); }
  tl.forEach((s, i) => {
    const a = s.at, sc = reel.scenes[i]; if (i && !(reel.paper && s.type === 'step')) { whoosh(m, a - 0.3, 0.5, 0.6, 300, 2600, 0.65); boom(m, a, 0.5, 40); }
    if (s.type === 'shutter') { clang(m, a + 0.34, 0.8); boom(m, a + 0.34, 0.9); }
    if (s.type === 'messages' && sc?.type === 'messages') sc.messages.forEach((_, k) => { const t = a + messageAt(k, sc.messages.length, s.len) + 0.45; if (t < a) return; clack(m, t, 0.34, 420 + (k * 137) % 400, k % 2 ? 0.4 : -0.4); bell(m, Math.max(0, t - 0.35), 79 + (k % 3) * 2, 0.05, 0, 0.12); });
    if (s.type === 'thrown') { boom(m, a + 0.1, 1.1, 33); clack(m, a + 0.1, 0.8, 260, 0); }
    if (sc?.type === 'board') sc.rows.forEach((_, r) => { if (!r) return; for (let k = 0; k < 9; k++) key(m, a + 0.2 + r * 0.42 + k * 0.05, 0.3); clack(m, a + 0.73 + r * 0.42, 0.4, 520 - r * 60, 0); });
    if (sc?.type === 'bill') for (let r = 0; r < sc.lines.length + 2; r++) { for (let k = 0; k < 5; k++) key(m, a + 0.15 + r * 0.4 + k * 0.045, 0.34); clack(m, a + 0.39 + r * 0.4, 0.22, 900, 0.1); }
    if (sc?.type === 'diary') { whoosh(m, a, 0.6, 0.5, 900, 3200, 0.5); sc.slots.forEach(([, x], r) => { clack(m, a + 0.6 + r * 0.38, x ? 0.4 : 0.7, x ? 480 : 230, 0); if (!x) boom(m, a + 0.6 + r * 0.38, 0.5, 36); }); }
    if (sc?.type === 'door') { bell(m, a + 0.12, 88, 0.16, 0.4, 0.5); bell(m, a + 0.24, 84, 0.13, 0.4, 0.5); whoosh(m, a + 0.55, 0.45, 0.5, 500, 1800, 0.6); clack(m, a + 1.05, 0.7, 240, 0); }
    if (sc?.type === 'clock') { const to = clockStops(s.len), n = Math.round(to * 13); for (let k = 0; k < n; k++) key(m, a + 0.2 + (to - 0.2) * (0.5 - Math.cos((k / (n - 1)) * Math.PI) / 2), 0.24); boom(m, a + to, 0.9, 34); bell(m, a + to, 62, 0.2, 0, 0.9); }
    if (sc?.type === 'cards') reel.scenes.filter((x) => x.type === 'step').forEach((_, k) => { const t = Math.max(0, a + cardAt(k) + 0.24); clack(m, t, 0.5, 300 + k * 70, k % 2 ? 0.4 : -0.4); pop(m, t + 0.02, 69 + k * 3 + up, 0.24); });
    if (sc?.type === 'step') { const k = reel.scenes.slice(0, i).filter((x) => x.type === 'step').length; whoosh(m, a, 0.36, 0.42, 700, 2600, 0.6); clack(m, a + STEP.lift + 0.34, 0.5, 260, 0); whoosh(m, a + STEP.back - 0.05, 0.4, 0.3, 2200, 700, 0.6, 0.4, -0.5); clack(m, a + STEP.back + 0.38, 0.42, 380, -0.5); pop(m, a + STEP.show + 0.08, 76 + k * 2 + up, 0.34); for (let q = 0; q < 6; q++) hat(m, a + STEP.show + 0.45 + q * 0.07, 0.1, 0.4); bell(m, a + STEP.show + 0.12, 81 + k * 2 + up, 0.08, 0.3, 0.5); }
    if (sc?.type === 'versus') { const hit = a + Math.max(1, s.len * 0.42); clack(m, a + 0.2, 0.5, 260, -0.4); clack(m, a + 0.5, 0.5, 330, 0.4); whoosh(m, hit - 0.02, 0.18, 0.6, 1800, 4200, 0.4, -0.6, -0.2); whoosh(m, hit + 0.14, 0.18, 0.6, 1800, 4200, 0.4, -0.6, -0.2); boom(m, hit + 0.3, 0.5, 38); pop(m, hit + 0.55, 84 + up, 0.42); bell(m, hit + 0.57, 88 + up, 0.16, 0.3, 0.7); }
    if (s.chat) { const c = s.chat; pop(m, a + c.m1, 74, 0.42); pop(m, a + c.m2, 81, 0.5); pop(m, a + c.m3, 76, 0.42); bell(m, a + c.booked + 0.1, 86, 0.2, -0.2, 0.7); bell(m, a + c.booked + 0.22, 93, 0.2, 0.2, 1); }
    if (s.site) { const c = s.site; for (let k = 0; k < 12; k++) key(m, a + 0.85 + k * 0.055); c.rows.forEach((t, k) => pop(m, a + t, 71 + k * 3, 0.34)); boom(m, a + 2.4, 0.7, 34); c.blocks.forEach((t, k) => { clack(m, a + t + 0.2, 0.55, [196, 247, 294, 370][k], 0); bell(m, a + t + 0.2, [64, 68, 71, 76][k], 0.13, 0, 0.5); }); riser(m, a + c.charge, 0.9, 0.5, 52); bell(m, a + c.live, 88, 0.2, 0, 0.8); }
    if (s.type === 'street' && sc?.type === 'street' && sc.lightsOn) { zap(m, a + 0.7, 0.3, 0.5); boom(m, a + 1.12, 1.1, 36); [76, 80, 83, 88].forEach((n, k) => bell(m, a + 1.12 + k * 0.09, n, 0.13, 0, 1)); }
  });
  boom(m, end + 0.15, 0.9, 36); pad(m, end + 0.1, total - end - 0.1, (orbit ? [38, 50, 57, 62, 66, 69] : [40, 52, 56, 59, 64, 68]).map((n) => n + up), 0.65, () => 1500, 0.2, 1.5);
  (orbit ? [74, 78, 81, 86] : [76, 80, 83, 88]).forEach((n, i) => bell(m, end + 0.25 + i * 0.09, n + up, 0.14, (i - 1.5) * 0.4, 1.2)); pop(m, end + 1.05, 76, 0.35);
  m.reverb(1, 0.82);
  const says = tl.flatMap((s, i) => s.says.map((l, k) => ({at: s.at + l.start, clip: clips[i]?.[k]}))).filter((x) => x.clip);
  if (says.length) {
    const talk = new Uint8Array(m.n); for (const {at, clip} of says) talk.fill(1, Math.max(0, Math.round((at - 0.1) * SR)), Math.min(m.n, Math.round((at + 0.12) * SR) + clip.length * 2));
    let g = 1; for (let i = 0; i < m.n; i++) { const to = talk[i] ? 0.3 : 0.8; g += (to - g) * (to < g ? 1 / (0.05 * SR) : 1 / (0.22 * SR)); m.l[i] *= g; m.r[i] *= g; }
    for (const {at, clip} of says) { const s = Math.round(at * SR); for (let i = 0; i < clip.length * 2 && s + i < m.n; i++) { const k = i >> 1, v = (i % 2 ? (clip[k] + (clip[k + 1] ?? 0)) / 2 : clip[k]) * 0.95; m.l[s + i] += v; m.r[s + i] += v; } }
  }
  m.save(path, 1.15);
};
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) { const which = process.argv[2]; if (!which || which === 'after-hours') afterHours(); if (!which || which === 'lights-on') lightsOn(); }
