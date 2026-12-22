/**
 * Final render: node scripts/render.ts <composition> [--samples 12] [--concurrency 2] [--cover <seconds>]
 * Frames are saved one by one, so a stopped render continues where it left off.
 * Delete out/frames/<composition> after changing a reel.
 */
import {execFileSync} from 'node:child_process';
import {existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {globSync} from 'node:fs';
import {bundle} from '@remotion/bundler';
import {renderFrames, selectComposition} from '@remotion/renderer';

const args = process.argv.slice(2), id = args[0];
const opt = (n: string, d: number) => { const i = args.indexOf(`--${n}`); return i < 0 ? d : Number(args[i + 1]); };
if (!id) throw new Error('Which reel? For example: node scripts/render.ts after-hours');
const samples = opt('samples', 12), concurrency = opt('concurrency', 2), dir = `out/frames/${id}`;

// Frames from an older version of the code must never be mixed with new ones.
const hash = createHash('sha1'); for (const f of globSync('video/**/*.{ts,tsx}').sort()) hash.update(readFileSync(f)); hash.update(String(samples));
const stamp = hash.digest('hex');
if (existsSync(`${dir}/.version`) && readFileSync(`${dir}/.version`, 'utf8') !== stamp) { console.log('The code or quality changed: starting the frames again.'); rmSync(dir, {recursive: true}); }
mkdirSync(dir, {recursive: true}); writeFileSync(`${dir}/.version`, stamp);

const browserExecutable = process.env.REMOTION_BROWSER ?? null, chromiumOptions = {gl: (process.env.REMOTION_GL ?? 'angle') as 'angle' | 'swangle'}, inputProps = {samples, scale3d: 1};
const serveUrl = await bundle({entryPoint: `${process.cwd()}/video/index.ts`, enableCaching: false});
const composition = await selectComposition({serveUrl, id, inputProps, browserExecutable, chromiumOptions});
const name = (f: number) => `${dir}/${String(f).padStart(5, '0')}.png`, start = Date.now(); let done = 0;
const todo = Array.from({length: composition.durationInFrames}, (_, f) => f).filter((f) => !existsSync(name(f)));
console.log(`${id}: ${todo.length} of ${composition.durationInFrames} frames to render`);
// Contiguous runs, in blocks, so one crash costs little.
for (let i = 0; i < todo.length;) {
  let j = i; while (j + 1 < todo.length && todo[j + 1] === todo[j] + 1 && j - i < 59) j++;
  await renderFrames({composition, serveUrl, inputProps, browserExecutable, chromiumOptions, imageFormat: 'png', outputDir: null, concurrency, muted: true, timeoutInMilliseconds: 240_000, frameRange: [todo[i], todo[j]], onStart: () => undefined,
    onFrameUpdate: () => undefined, onFrameBuffer: (buf, frame) => { writeFileSync(`${name(frame)}.part`, buf); renameSync(`${name(frame)}.part`, name(frame)); if (++done % 30 === 0) console.log(`${id}: ${done}/${todo.length}, ${((Date.now() - start) / done / 1000).toFixed(2)} s per frame`); }});
  i = j + 1;
}
rmSync(serveUrl, {recursive: true, force: true});
const out = `out/${id}.mp4`, cover = opt('cover', id === 'after-hours' ? 7.6 : 13.6);
execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(composition.fps), '-i', `${dir}/%05d.png`, '-i', `public/audio/${id}.wav`, '-vf', 'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-maxrate', '22M', '-bufsize', '40M', '-profile:v', 'high', '-g', '30', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-movflags', '+faststart', '-shortest', out]);
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', name(Math.round(cover * composition.fps)), '-q:v', '2', `out/${id}-cover.jpg`]);
console.log(`Saved ${out} and out/${id}-cover.jpg`);
