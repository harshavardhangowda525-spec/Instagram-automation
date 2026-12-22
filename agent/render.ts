// Remotion's bundled ffmpeg has no fps filter, so frames are picked with -r.
/** Turns a draft into sound, video and review frames, using only what npm install brings. */
import {spawn} from 'node:child_process';
import {existsSync, mkdirSync, readdirSync, rmSync, writeFileSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {dailySound} from '../scripts/audio.ts';
import type {Reel} from '../video/daily/spec.ts';

const cli = resolve('node_modules/@remotion/cli/remotion-cli.js');
const remotion = (args: string[], timeout: number) => new Promise<void>((ok, no) => {
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(TELEGRAM|INSTAGRAM)_/.test(k)));
  const p = spawn(process.execPath, [cli, ...args], {env, windowsHide: true}); let log = ''; const keep = (d: Buffer) => { log = (log + d).slice(-3000); }; p.stdout.on('data', keep); p.stderr.on('data', keep);
  const timer = setTimeout(() => p.kill(), timeout); p.on('error', (e) => { clearTimeout(timer); no(e); });
  p.on('close', (code) => { clearTimeout(timer); if (code === 0) ok(); else no(new Error(`Video step "${args[0]}" failed: ${log.slice(-700)}`)); });
});
export type Rendered = {video: string; frames: string};
export const renderReel = async (id: number, reel: Reel, samples: number, scale3d = 0.75): Promise<Rendered> => {
  const dir = resolve('data/posts', String(id)), frames = join(dir, 'frames'), video = join(dir, 'reel.mp4'), wav = `audio/daily-${id}.wav`, props = join(dir, 'props.json');
  rmSync(frames, {recursive: true, force: true}); mkdirSync(frames, {recursive: true});
  try {
    dailySound(reel, join('public', wav)); writeFileSync(props, JSON.stringify({reel, audio: wav, samples, scale3d}));
    await remotion(['render', 'video/index.ts', 'daily', video, `--props=${props}`, '--image-format=jpeg', '--jpeg-quality=95', '--video-bitrate=10M', '--color-space=bt709', '--log=error'], 4 * 3_600_000);
    await remotion(['ffmpeg', '-y', '-v', 'error', '-i', video, '-vf', 'scale=540:960', '-r', '2', '-q:v', '4', join(frames, 'f%03d.jpg')], 300_000);
  } finally { rmSync(join('public', wav), {force: true}); }
  if (!existsSync(video) || !readdirSync(frames).length) throw new Error('The video was not created'); return {video, frames};
};
