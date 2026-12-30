/** Voice, music and hits for the tales of a day: node scripts/tale-sound.ts <day> [name...]. Every hit sits on a moment from video/tale/spec.ts. It never posts anything. */
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {cues, lines, type Tale, type Voice} from '../video/tale/spec.ts';
import {bell, boom, clack, hat, key, kick, Mix, pad, pop, whoosh} from './audio.ts';
import {speak} from './explain-sound.ts';
import {narrate} from './narrate.ts';
const [day, ...names] = process.argv.slice(2), films = await import(`../video/tale/days/${day}.ts`) as Record<string, Tale>;
const TUNES = [[[0, 7, 12, 16], [-3, 4, 9, 12], [5, 9, 12, 17], [7, 11, 14, 19]], [[0, 7, 12, 15], [-4, 3, 8, 12], [3, 7, 10, 15], [-2, 5, 10, 14]], [[0, 4, 11, 14], [5, 9, 12, 16], [-3, 4, 7, 12], [7, 11, 14, 17]]];
for (const id of names.length ? names : Object.keys(films)) {
  const f = films[id], dir = `data/work/${id}`, say = lines(f); mkdirSync(dir, {recursive: true}); mkdirSync('public/audio', {recursive: true}); narrate(say, dir);
  const voice = JSON.parse(readFileSync(`${dir}/voice.json`, 'utf8')) as Voice, c = cues(f, voice), m = new Mix(c.total), n = [...id].reduce((a, x) => a + x.charCodeAt(0), 0), beat = 60 / (116 + (n % 5) * 4), chords = TUNES[n % 3], root = f.root ?? 43;
  writeFileSync(`${dir}/props.json`, JSON.stringify({film: {...f, beats: say.map((s) => ({say: s}))}, voice, sound: `audio/${id}.wav`}));
  const thud = (t: number, g = 1, tone = 180) => { kick(m, t, 0.95 * g); clack(m, t, 0.45 * g, tone, 0); }, fly = (t: number, len = 0.3, g = 0.4) => whoosh(m, t - len, len, g, 400, 3200, 0.9), ding = (t: number, k = 79) => { pop(m, t, k, 0.34); bell(m, t + 0.03, k, 0.1, 0.2, 0.4); }, tap = (t: number) => { key(m, t, 0.8); clack(m, t, 0.5, 1100, 0); [76, 81, 88].forEach((k, i) => bell(m, t + 0.05 + i * 0.05, k, 0.12, i * 0.3 - 0.3, 0.5)); };
  // Quiet at first; the beat drops when the problem is cleared away, breathes at the good news, and comes back brighter.
  for (let i = 0, t = c.smash; t < c.loop - 0.02; i++, t = c.smash + (i * beat) / 2) { const h = chords[Math.floor(i / 8) % 4], rest = t > c.whip && t < c.pay.at(-1)!, up = t > c.day; if (i % 8 === 0) pad(m, t, Math.min(beat * 4 + 0.2, c.total - t), h.map((k) => root + 12 + k), 0.2, () => (up ? 2200 : 1500), 0.04, 0.4); if (rest) continue; if (i % 2 === 0) kick(m, t, 0.6); else { hat(m, t, 0.1); pad(m, t, beat / 2, [root + h[0]], 0.36, () => 460, 0.01, 0.06); } if (i % 4 === 2) clack(m, t, 0.24, 1500, 0.15); hat(m, t + beat / 4, 0.04, -0.4); bell(m, t, root + (up ? 36 : 24) + h[(i * (3 + (n % 2) * 2)) % 4], 0.05, i % 2 ? 0.45 : -0.45, 0.16); }
  pad(m, 0, c.wallIn, [root - 12, root, root + 7], 0.12, () => 500, 0.05, 0.3); pad(m, c.wallIn, c.smash - c.wallIn, [root - 12, root - 5, root + 1], 0.14, (t) => 300 + t * 800, 0.2, 0.05);
  fly(c.hook[0], 0.2, 0.6); c.hook.forEach((t, i) => { thud(t, 1, 170 + i * 30); if (i) fly(t, 0.3, 0.35); }); whoosh(m, c.act, 0.4, 0.4, 2400, 300, 0.4); bell(m, c.act + 0.1, 65, 0.08, 0.3, 0.6); boom(m, c.wallIn + 0.12, 0.6);
  c.drops.forEach((t, i) => { ding(t, 72 + ((i * 5) % 12)); clack(m, t + 0.08, 0.35, 160 + (i % 3) * 60, i % 2 ? 0.5 : -0.5); }); thud(c.wall.at(-1)!, 1.1); whoosh(m, c.smash - 0.42, 0.42, 0.8, 250, 5200, 0.97); if (f.wall.hit === 'wipe') whoosh(m, c.smash, 0.5, 0.8, 5200, 900, 0.3, -0.8, 0.8); boom(m, c.smash, f.wall.hit === 'wipe' ? 0.6 : 1); for (let k = 0; k < 14; k++) clack(m, c.smash + 0.02 + k * 0.04, 0.24, 700 + ((k * 7) % 6) * 380, k % 2 ? 0.7 : -0.7);
  fly(c.land, 0.24, 0.5); thud(c.land, 1.2); [72, 76, 79, 84].forEach((k, i) => bell(m, c.land + 0.08 + i * 0.05, k, 0.11, 0, 0.7)); whoosh(m, c.through - 0.05, 0.42, 0.7, 300, 5000, 0.8);
  c.sheets.forEach((s) => { whoosh(m, s.in - 0.05, 0.4, 0.45, 500, 3000, 0.5); thud(s.title[0] + 0.05, 1.1, 230); bell(m, s.title[0] + 0.05, 60, 0.12, 0, 0.6); s.taps.forEach((q) => tap(q[0])); ding(s.title[1] + 0.1, 79); });
  whoosh(m, c.whip - 0.05, 0.45, 0.8, 600, 6000, 0.6, 0, 0); [60, 64, 67, 72, 76].forEach((k, i) => bell(m, c.day + 0.1 + i * 0.08, k, 0.12, i * 0.2 - 0.4, 1)); c.pops.forEach((t, i) => { thud(t + 0.05, 0.5, 300); [84, 91].forEach((k, j) => bell(m, t + j * 0.05, k + (i % 3) * 2, 0.12, 0.3, 0.35)); }); if (c.tap) tap(c.tap[0]);
  whoosh(m, c.fold - 0.05, c.end - c.fold + 0.05, 0.8, 400, 5600, 0.97); boom(m, c.end, 0.9); thud(c.name[0], 0.6); fly(c.ask[0], 0.3, 0.5); c.ask.forEach((t, i) => thud(t, 0.7, 180 + i * 30)); ding(c.serve, 76); fly(c.button - 0.2, 0.2); thud(c.button, 0.9); ding(c.button + 0.05, 81); tap(c.press); whoosh(m, c.loop - 0.02, 0.38, 0.6, 300, 4200, 0.95);
  m.reverb(0.9, 0.7); speak(m, c.say.map((at) => ({at})), dir, 0.85); m.save(`public/audio/${id}.wav`, 1.15); console.log(id, c.total.toFixed(1), 's');
}
