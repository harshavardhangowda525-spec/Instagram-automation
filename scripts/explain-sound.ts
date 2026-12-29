/** Sound for an explainer: a light, warm bed, and small paper and tap sounds on the same moments the pictures use. The voice always sits on top. */
import {readFileSync} from 'node:fs';
import {events, type Film, moments, said, seconds} from '../video/explain/spec.ts';
import {bell, clack, hat, key, kick, Mix, pad, pop, whoosh} from './audio.ts';
const SR = 48000;
const wav = (path: string) => { const b = readFileSync(path); let p = 12, rate = 0, at = 0, size = 0; while (p < b.length - 8) { const id = b.toString('ascii', p, p + 4), n = b.readUInt32LE(p + 4); if (id === 'fmt ') rate = b.readUInt32LE(p + 12); if (id === 'data') { at = p + 8; size = n; break; } p += 8 + n + (n % 2); } const s = new Float32Array(size >> 1); for (let i = 0; i < s.length; i++) s[i] = b.readInt16LE(at + i * 2) / 32768; return {s, rate}; };
/** Lays the recorded lines over the music, which ducks under them. */
export const speak = (m: Mix, at: {at: number}[], dir: string, rest = 0.8) => {
  const talk = new Uint8Array(m.n), clips = at.map((b, i) => ({at: Math.round(b.at * SR), ...wav(`${dir}/${i}.wav`)})); for (const c of clips) talk.fill(1, Math.max(0, c.at - 3000), Math.min(m.n, c.at + Math.round((c.s.length / c.rate) * SR) + 4000));
  let g = 0.6; for (let i = 0; i < m.n; i++) { const to = talk[i] ? 0.42 : rest; g += (to - g) / ((to < g ? 0.06 : 0.3) * SR); m.l[i] *= g; m.r[i] *= g; }
  for (const c of clips) for (let i = 0, n = Math.floor((c.s.length / c.rate) * SR) - 1; i < n && c.at + i < m.n; i++) { const x = (i * c.rate) / SR, k = Math.floor(x), v = (c.s[k] + ((c.s[k + 1] ?? 0) - c.s[k]) * (x - k)) * 0.98; m.l[c.at + i] += v; m.r[c.at + i] += v; }
};
export const explainSound = (film: Film, dir: string, path: string) => {
  const m = new Mix(seconds(film)), M = moments(film), total = m.dur, orbit = film.project === 'orbit', root = orbit ? 50 : 53, beat = 0.54;
  const chords = orbit ? [[0, 7, 16, 19], [-3, 4, 12, 16], [-7, 5, 9, 12], [-5, 7, 11, 14]] : [[0, 7, 12, 16], [-5, 7, 11, 14], [-3, 4, 12, 16], [-7, 5, 9, 12]];
  for (let t = 0, i = 0; t < total - 0.6; t += beat * 8, i++) pad(m, t, Math.min(beat * 8 + 0.5, total - t), chords[i % 4].map((n) => root + n), 0.2, () => 900, 0.5, 0.7);
  for (let t = 0, i = 0; t < total - 1; t += beat / 2, i++) { const c = chords[Math.floor(i / 16) % 4]; if ([0, 3, 6, 8, 11, 14].includes(i % 16)) bell(m, t, root + 12 + c[(i * 3) % 4], 0.034, i % 2 ? 0.4 : -0.4, 0.22); if (t > M.s[1].at) { if (i % 4 === 0) kick(m, t, 0.2); if (i % 2) hat(m, t, 0.03); } }
  const land = (t: number, k = 0) => { whoosh(m, t - 0.12, 0.3, 0.3, 700, 2400, 0.6, k % 2 ? 0.5 : -0.5, 0); clack(m, t + 0.2, 0.3, 280 + k * 45, k % 2 ? 0.3 : -0.3); }, ding = (t: number, n = 81) => { pop(m, t, n, 0.24); bell(m, t + 0.04, n, 0.07, 0, 0.4); };
  M.start.forEach((t, i) => { land(t, i); whoosh(m, M.dock[i] - 0.05, 0.4, 0.26, 2200, 800, 0.6, 0.3, -0.5); clack(m, M.dock[i] + 0.36, 0.24, 420, -0.4); });
  if (M.web) { const w = M.web; [0, 1, 2, 3].forEach((i) => land(0.02 + i * 0.13, i)); land(M.promise, 1); ding(w.link, 76); for (let k = 0; k < 9; k++) key(m, w.look + k * 0.06, 0.2); clack(m, w.none, 0.5, 170, 0); whoosh(m, w.next - 0.1, 0.4, 0.4, 600, 2400); [w.work, w.services, w.photos, w.photos + 0.18, w.photos + 0.36, w.person, w.hours, w.map].forEach((t, i) => ding(t, 74 + (i % 4) * 3)); clack(m, w.tap + 0.2, 0.5, 900, 0); for (const k of [0, 0.12, 0.24, 0.6, 0.72, 0.84]) bell(m, w.ring + k, k % 0.24 ? 88 : 84, 0.09, 0, 0.12); land(w.us, 1); land(w.city, 0); land(w.price, 1); ding(w.price + 0.25, 84); for (let k = 0; k < 7; k++) key(m, w.type + k * 0.075, 0.24); ding(w.tell, 86); }
  if (M.orbit) { const o = M.orbit; land(0.02); bell(m, o.night, 88, 0.12, 0.2, 0.7); land(o.name, 1); ding(o.soon, 79); o.jobs.forEach((t, i) => land(t, i)); [o.ask, o.answer, o.slot, o.book, o.remind, o.noted, o.sum].forEach((t, i) => ding(t, 74 + (i % 4) * 3)); clack(m, o.two + 0.3, 0.45, 190, 0.2); whoosh(m, o.scan, 0.9, 0.3, 900, 2600, 0.8); clack(m, o.over, 0.5, 700, 0); ding(o.over + 0.15, 83); land(M.close, 0); clack(m, o.follow + 1.25, 0.5, 900, 0); ding(o.follow + 1.35, 86); }
  events(film).forEach((e, i) => { if (e.s === 'land') land(e.t, i); else if (e.s === 'ding') ding(e.t, 74 + (i % 4) * 3); else if (e.s === 'bad') clack(m, e.t, 0.5, 170, 0); else clack(m, e.t, 0.5, 900, 0); });
  if (film.story) { const at = said(film), closing = film.beats.length - 1; land(M.close, 0); if (orbit) { clack(m, at(closing, 'Follow us') + 1.25, 0.5, 900, 0); ding(at(closing, 'Follow us') + 1.35, 86); } else { const word = film.story.service?.word ?? 'WEBSITE'; if (M.start.length) { const tag = at(7, film.story.service?.on ?? '₹10,000'); land(at(7, 'Infinity'), 1); land(at(7, 'Bengaluru'), 0); land(tag, 1); ding(tag + 0.25, 84); } for (let k = 0; k < word.length; k++) key(m, at(closing, word) + k * 0.075, 0.24); ding(at(closing, 'tell us'), 86); } }
  m.reverb(1, 0.78);
  speak(m, M.s, dir);
  m.save(path, 1.1);
};
