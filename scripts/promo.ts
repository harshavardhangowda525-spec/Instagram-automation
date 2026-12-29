/** Voice and sound for a promo: node scripts/promo.ts <film> [sound]. Needs VOICE_MODELS and VOICE_PYTHON. It never posts anything. */
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import * as films from '../video/promo/films.ts';
import {beatsOf, cues, type Promo} from '../video/promo/spec.ts';
import {bell, boom, clack, hat, key, kick, Mix, pad, pop, whoosh} from './audio.ts';
import {speak} from './explain-sound.ts';
import {narrate} from './narrate.ts';
const name = process.argv[2], film = (films as Record<string, Promo>)[name], dir = `data/work/${name}`; if (!film) throw new Error(`No promo called ${name}. There are: ${Object.keys(films).join(', ')}`);
mkdirSync(dir, {recursive: true}); mkdirSync('public/audio', {recursive: true}); if (process.argv[3] !== 'sound') narrate(beatsOf(film), dir);
const ready: Promo = {...film, voice: JSON.parse(readFileSync(`${dir}/voice.json`, 'utf8'))}, q = cues(ready), m = new Mix(q.total), orbit = film.project === 'orbit', root = orbit ? 45 : 43, beat = 60 / (orbit ? 116 : 122);
// The beat starts when the object breaks the wall, so the music lands on the same moment as the picture.
const chords = orbit ? [[0, 7, 12, 15], [-4, 3, 8, 12], [3, 7, 10, 15], [-2, 5, 10, 14]] : [[0, 7, 12, 16], [-3, 4, 9, 12], [5, 9, 12, 17], [7, 11, 14, 19]], start = q.turnIn % beat;
for (let t = start - beat * 4, i = 0; t < q.total; t += beat / 2, i++) { if (t < 0) continue; const since = t - q.turnIn + 0.01, full = since >= 0 && t < q.total - 0.5, bar = Math.floor(i / 8) % 4, c = chords[bar]; if (i % 8 === 0) pad(m, t, Math.min(beat * 4 + 0.3, q.total - t), c.map((n) => root + 12 + n), full ? 0.2 : 0.13, () => (full ? 1500 : 700), 0.05, 0.4);
  if (full) { if (i % 2 === 0) kick(m, t, 0.55); else { hat(m, t, 0.09); pad(m, t, beat / 2, [root + c[0]], 0.34, () => 420, 0.01, 0.06); } if (i % 4 === 2) clack(m, t, 0.2, 1500, 0.15); hat(m, t + beat / 4, 0.035, -0.4); bell(m, t, root + 24 + c[(i * 3) % 4], 0.045, i % 2 ? 0.45 : -0.45, 0.16); } else if (i % 2 === 0) hat(m, t, 0.05); }
const land = (t: number, i: number) => { whoosh(m, t - 0.16, 0.22, 0.3, 500, 2600, 0.8, i % 2 ? 0.5 : -0.5, 0); kick(m, t + 0.05, 0.6); clack(m, t + 0.05, 0.3, 200 + i * 40, 0); };
q.hook.forEach(land); q.turn.forEach(land); q.pay.forEach(land); whoosh(m, q.turnIn - 0.5, 0.52, 0.7, 300, 5200, 0.97); boom(m, q.turnIn, 0.7); for (let k = 0; k < 9; k++) clack(m, q.turnIn + 0.03 + k * 0.045, 0.16, 900 + ((k * 7) % 5) * 420, k % 2 ? 0.6 : -0.6);
q.shots.forEach((t, i) => { whoosh(m, t - 0.08, 0.42, 0.45, 400, 3000, 0.5, i % 2 ? 0.6 : -0.6, 0); pop(m, t + 0.35, 74 + i * 3, 0.2); }); whoosh(m, q.payIn - 0.15, 0.45, 0.4, 2600, 600);
const click = (t: number) => { key(m, t, 0.7); clack(m, t, 0.5, 1100, 0); [76, 81, 88].forEach((n, k) => bell(m, t + 0.05 + k * 0.05, n + (orbit ? 0 : -2), 0.13, k * 0.3 - 0.3, 0.5)); }; click(q.tap); film.payoff.stack.forEach((_, k) => pop(m, q.tap + 0.24 + k * 0.2, 79 + k * 4, 0.3)); whoosh(m, q.endIn - 0.4, 0.42, 0.55, 300, 4800, 0.96); boom(m, q.endIn, 0.55); click(q.button + 0.55); whoosh(m, q.loop - 0.05, 0.46, 0.5, 300, 3600, 0.9);
m.reverb(0.9, 0.72); speak(m, q.spans, dir, 0.85); m.save(`public/audio/promo-${name}.wav`, 1.15);
writeFileSync(`${dir}/props.json`, JSON.stringify({film: {...ready, beats: beatsOf(film).map((say) => ({say}))}, sound: `audio/promo-${name}.wav`})); console.log(name, q.total.toFixed(1), 'seconds');
