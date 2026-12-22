/** Timing helpers. Everything in the motion system is a pure function of time in seconds. */
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const mix3 = (a: readonly number[], b: readonly number[], t: number): [number, number, number] => [
  lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t),
];
/** 0→1 progress between two times. */
export const seg = (t: number, from: number, to: number) => clamp((t - from) / (to - from));

/** Cubic-bezier easing, solved numerically. */
export const bezier = (x1: number, y1: number, x2: number, y2: number) => (x: number) => {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  let lo = 0, hi = 1, u = x;
  for (let i = 0; i < 26; i++) {
    u = (lo + hi) / 2;
    const bx = 3 * (1 - u) ** 2 * u * x1 + 3 * (1 - u) * u * u * x2 + u ** 3;
    if (bx < x) lo = u; else hi = u;
  }
  return 3 * (1 - u) ** 2 * u * y1 + 3 * (1 - u) * u * u * y2 + u ** 3;
};

/** The house easings. No linear moves: pick one of these. */
export const ease = {
  /** Fast attack, long glide. Entrances. */
  out: bezier(0.12, 0.9, 0.2, 1),
  /** Slow build, then commits. Camera moves. */
  inOut: bezier(0.72, 0, 0.18, 1),
  /** Accelerates away. Exits and falls. */
  in: bezier(0.7, 0, 0.9, 0.35),
  /** Gentle, for drifting cameras. */
  soft: bezier(0.4, 0, 0.3, 1),
};
/** Damped spring from 0 to 1. */
export const spring = (t: number, freq = 2.2, damping = 0.42) => {
  if (t <= 0) return 0;
  const w = freq * Math.PI * 2, wd = w * Math.sqrt(1 - damping * damping);
  return 1 - Math.exp(-damping * w * t) * (Math.cos(wd * t) + ((damping * w) / wd) * Math.sin(wd * t));
};
/** Decaying shake after an impact at time 0. */
export const shake = (t: number, amp: number, seed = 0, decay = 9, freq = 23) =>
  t < 0 ? 0 : amp * Math.exp(-decay * t) * Math.sin(t * freq * 6.283 * 0.5 + seed * 2.1) ;

/** Keyframed value: [[time, value, easing to reach it], ...] */
export type Key = [number, number, ((x: number) => number)?];
export const keys = (t: number, k: Key[]) => {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++)
    if (t < k[i][0]) return lerp(k[i - 1][1], k[i][1], (k[i][2] ?? ease.inOut)(seg(t, k[i - 1][0], k[i][0])));
  return k[k.length - 1][1];
};
/** Seeded random generator, so every render tab gets the same numbers. */
export const rng = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let r = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
  return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
};
