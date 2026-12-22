/** Turns a draft into sound, video and review frames, using only what npm install brings. */
import {spawn} from 'node:child_process';
import {existsSync, mkdirSync, readdirSync, renameSync, rmSync, writeFileSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {dailySound} from '../scripts/audio.ts';
import {voiceReel} from '../scripts/voice.ts';
import {type Reel, timeline, totalSeconds} from '../video/daily/spec.ts';

const cli = resolve('node_modules/@remotion/cli/remotion-cli.js');
const remotion = (args: string[], timeout: number, on?: (done: number, total: number) => void) => new Promise<void>((ok, no) => {
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(TELEGRAM|INSTAGRAM)_/.test(k)));
  const p = spawn(process.execPath, [cli, ...args], {env, windowsHide: true}); let log = ''; const keep = (d: Buffer) => { log = (log + d).slice(-3000); }; p.stdout.on('data', (d: Buffer) => { keep(d); const m = [...String(d).matchAll(/Rendered (\d+)\/(\d+)/g)].at(-1); if (m) on?.(Number(m[1]), Number(m[2])); }); p.stderr.on('data', keep);
  const timer = setTimeout(() => p.kill(), timeout); p.on('error', (e) => { clearTimeout(timer); no(e); });
  p.on('close', (code) => { clearTimeout(timer); if (code === 0) ok(); else no(new Error(`Video step "${args[0]}" failed: ${log.slice(-700)}`)); });
});
/** Two small stills a second. The reviewer scores these, so a weak script never costs a full render. */
export const renderFrames = async (id: number, script: Reel, on?: (done: number, total: number) => void): Promise<{dir: string; spoken: string}> => {
  const {reel} = await voiceReel(script), dir = resolve('data/posts', String(id)), frames = join(dir, 'frames'), props = join(dir, 'props.json'), n = Math.round(totalSeconds(reel) * 30);
  on?.(0, Math.ceil(n / 15)); rmSync(frames, {recursive: true, force: true}); mkdirSync(frames, {recursive: true}); writeFileSync(props, JSON.stringify({reel, samples: 4, scale3d: 0.45}));
  await remotion(['render', 'video/index.ts', 'daily', frames, `--props=${props}`, `--frames=${Array.from({length: Math.ceil(n / 15)}, (_, i) => i * 15).join(',')}`, '--image-format=jpeg', '--scale=0.5'], 3_600_000, on);
  const made = readdirSync(frames).filter((f) => f.endsWith('.jpeg')); if (!made.length) throw new Error('The review frames were not created');
  for (const f of made) renameSync(join(frames, f), join(frames, f.replace(/\.jpeg$/, '.jpg')));
  // The reviewer cannot hear, so it is told what is spoken over which stills.
  const still = (s: number) => String(Math.max(0, Math.round(s * 2) * 15)).padStart(3, '0');
  return {dir: frames, spoken: timeline(reel).flatMap((t) => t.says.map((l) => `stills ${still(t.at + l.start)} to ${still(t.at + l.start + l.seconds)}, ${l.who}: "${l.text}"`)).join('\n')};
};
/** The full video with sound. Returns its path. */
export const renderReel = async (id: number, script: Reel, samples: number, on?: (done: number, total: number) => void, scale3d = 0.75): Promise<string> => {
  const {reel, clips} = await voiceReel(script), dir = resolve('data/posts', String(id)), video = join(dir, 'reel.mp4'), wav = `audio/daily-${id}.wav`, props = join(dir, 'props.json');
  mkdirSync(dir, {recursive: true}); rmSync(video, {force: true});
  try {
    dailySound(reel, join('public', wav), clips); writeFileSync(props, JSON.stringify({reel, audio: wav, samples, scale3d}));
    await remotion(['render', 'video/index.ts', 'daily', video, `--props=${props}`, '--image-format=jpeg', '--jpeg-quality=95', '--video-bitrate=10M', '--color-space=bt709'], 4 * 3_600_000, on);
  } finally { rmSync(join('public', wav), {force: true}); }
  if (!existsSync(video)) throw new Error('The video was not created'); return video;
};
