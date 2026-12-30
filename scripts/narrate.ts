/** Records the lines of a film, one file for each, and keeps the recording while the words stay the same. */
import {execFileSync} from 'node:child_process';
import {existsSync, readFileSync, writeFileSync} from 'node:fs';
/** Words that are written one way and spoken another. */
const spoken = (w: string) => w.replace('’', "'").replace('₹10,000', 'ten thousand rupees').replace(/^[A-Z]{3,}(?=[.,]?$)/, (x) => x[0] + x.slice(1).toLowerCase()).replace('AUTOMATION', 'automation').replace('APP', 'app').replace('Kannada', 'Kunnada');
export const narrate = (says: string[], dir: string) => {
  const beats = says.map((say) => { const w = say.split(/\s+/); return {say, speak: w.map(spoken).join(' '), spans: Object.fromEntries(w.filter((x) => spoken(x).includes(' ')).map((x) => [x, spoken(x).split(' ').length]))}; });
  const key = JSON.stringify(beats); if (existsSync(`${dir}/voice.json`) && existsSync(`${dir}/beats.json`) && readFileSync(`${dir}/beats.json`, 'utf8') === key) return;
  writeFileSync(`${dir}/beats.json`, key); execFileSync(process.env.VOICE_PYTHON ?? 'python3', ['scripts/narrate.py', process.env.VOICE_MODELS ?? 'data/voice', `${dir}/beats.json`, dir], {stdio: 'inherit'});
};
