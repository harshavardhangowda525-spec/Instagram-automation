/** Makes explainer reels: node scripts/explain.ts <film name> [voice | props | sound]. Needs VOICE_MODELS (folder) and VOICE_PYTHON. It never posts anything. */
import {execFileSync} from 'node:child_process';
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import * as films from '../video/explain/films.ts';
import {type Film, seconds} from '../video/explain/spec.ts';
import {explainSound} from './explain-sound.ts';

/** Words that are written one way and spoken another. */
const spoken = (w: string) => w.replace('₹10,000', 'ten thousand rupees').replace('WEBSITE', 'website').replace('AUTOMATION', 'automation').replace('APP', 'app').replace('Kannada', 'Kunnada');
const name = process.argv[2], film = (films as Record<string, Film>)[name], dir = `data/work/${name}`; if (!film) throw new Error(`No film called ${name}. There are: ${Object.keys(films).join(', ')}`); mkdirSync(dir, {recursive: true});
if (process.argv[3] !== 'sound') {
  const beats = film.beats.map((b) => { const w = b.say.split(/\s+/); return {say: b.say, speak: w.map(spoken).join(' '), spans: Object.fromEntries(w.filter((x) => spoken(x).includes(' ')).map((x) => [x, spoken(x).split(' ').length]))}; });
  const key = JSON.stringify(beats); if (!existsSync(`${dir}/voice.json`) || !existsSync(`${dir}/beats.json`) || readFileSync(`${dir}/beats.json`, 'utf8') !== key) { writeFileSync(`${dir}/beats.json`, key); execFileSync(process.env.VOICE_PYTHON ?? 'python3', ['scripts/narrate.py', process.env.VOICE_MODELS ?? 'data/voice', `${dir}/beats.json`, dir], {stdio: 'inherit'}); }
}
const ready: Film = {...film, voice: JSON.parse(readFileSync(`${dir}/voice.json`, 'utf8'))}; mkdirSync('public/audio', {recursive: true});
explainSound(ready, dir, `public/audio/explain-${name}.wav`); writeFileSync(`${dir}/props.json`, JSON.stringify({film: ready, sound: `audio/explain-${name}.wav`})); console.log(name, seconds(ready).toFixed(1), 'seconds');
