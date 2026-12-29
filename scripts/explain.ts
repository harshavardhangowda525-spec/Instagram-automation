/** Makes explainer reels: node scripts/explain.ts <film name> [voice | props | sound]. Needs VOICE_MODELS (folder) and VOICE_PYTHON. It never posts anything. */
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import * as films from '../video/explain/films.ts';
import {type Film, seconds} from '../video/explain/spec.ts';
import {explainSound} from './explain-sound.ts';
import {narrate} from './narrate.ts';

const name = process.argv[2], film = (films as Record<string, Film>)[name], dir = `data/work/${name}`; if (!film) throw new Error(`No film called ${name}. There are: ${Object.keys(films).join(', ')}`); mkdirSync(dir, {recursive: true});
if (process.argv[3] !== 'sound') narrate(film.beats.map((b) => b.say), dir);
const ready: Film = {...film, voice: JSON.parse(readFileSync(`${dir}/voice.json`, 'utf8'))}; mkdirSync('public/audio', {recursive: true});
explainSound(ready, dir, `public/audio/explain-${name}.wav`); writeFileSync(`${dir}/props.json`, JSON.stringify({film: ready, sound: `audio/explain-${name}.wav`})); console.log(name, seconds(ready).toFixed(1), 'seconds');
