/** Speech for the reels. Kokoro (Apache 2.0) runs on this computer: no account, no cost per reel. */
import {spawnSync} from 'node:child_process';
import {existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync} from 'node:fs';
import {join, resolve} from 'node:path';
import ort from 'onnxruntime-node';
import {phonemize} from 'phonemizer';
import {allLines, type Reel, type Who} from '../video/daily/spec.ts';

export type Clip = {samples: Float32Array; seconds: number};
/** Row of each voice in voices.bin, and how fast it talks. */
export const CAST: Record<Who, {row: number; speed: number}> = {narrator: {row: 16, speed: 1.08}, customer: {row: 34, speed: 1.05}, aria: {row: 2, speed: 1.08}};
export const RATE = 24000;
const NAME = 'kokoro-int8-multi-lang-v1_0', DIR = resolve('data/voice', NAME), FILES = ['model.int8.onnx', 'voices.bin', 'tokens.txt'];
/** Downloads the voice once (about 130 MB). */
export const ensureVoice = async () => {
  if (FILES.every((f) => existsSync(join(DIR, f)))) return; const root = resolve('data/voice'), zip = join(root, 'voice.tar.bz2'), tmp = join(root, 'new');
  console.log('Downloading the voice, once only (130 MB)...'); rmSync(tmp, {recursive: true, force: true}); mkdirSync(tmp, {recursive: true});
  const r = await fetch(`https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/${NAME}.tar.bz2`); if (!r.ok) throw new Error(`The voice download failed (${r.status})`); writeFileSync(zip, Buffer.from(await r.arrayBuffer()));
  // Windows' own tar, because another one on the PATH may read C: as a computer name.
  const tar = process.platform === 'win32' ? join(process.env.SystemRoot ?? 'C:\\Windows', 'System32', 'tar.exe') : 'tar';
  const t = spawnSync(tar, ['-xjf', 'voice.tar.bz2', '-C', 'new', ...FILES.map((f) => `${NAME}/${f}`)], {cwd: root, encoding: 'utf8'}); if (t.status !== 0) throw new Error(`The voice could not be unpacked: ${(t.stderr || t.error?.message || '').slice(0, 300)}`);
  rmSync(DIR, {recursive: true, force: true}); renameSync(join(tmp, NAME), DIR); rmSync(tmp, {recursive: true, force: true}); rmSync(zip, {force: true});
};
const ones = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
/** Written text → how a person says it. */
export const spoken = (s: string) => s.replace(/\s+/g, ' ').replace(/₹\s?10,000/g, 'ten thousand rupees').replace(/(\d{1,2}):00 ?([AP])M/g, '$1 $2M').replace(/(\d{1,2}):0(\d) ?([AP])M/g, '$1 oh $2 $3M').replace(/(\d{1,2}):(\d\d) ?([AP])M/g, '$1 $2 $3M').replace(/\b([AP])M\b/g, '$1 M').replace(/\bDM\b/g, 'D M').replace(/\bAI\b/g, 'A I').replace(/@infinitywebapps/g, 'Infinity Web Apps').replace(/&/g, 'and').replace(/\b(\d|1[0-2])\b/g, (_, n: string) => ones[Number(n)]).trim();
let model: Promise<{run: (ids: number[], who: Who) => Promise<Float32Array>; ids: Map<string, number>}> | null = null;
const load = async () => {
  await ensureVoice(); const s = await ort.InferenceSession.create(join(DIR, 'model.int8.onnx')), raw = readFileSync(join(DIR, 'voices.bin')), all = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength));
  const ids = new Map(readFileSync(join(DIR, 'tokens.txt'), 'utf8').split(/\r?\n/).filter(Boolean).map((l) => { const i = l.lastIndexOf(' '); return [l.slice(0, i), Number(l.slice(i + 1))] as const; }));
  const run = async (t: number[], who: Who) => { const at = (CAST[who].row * 510 + Math.min(509, t.length)) * 256; const o = await s.run({tokens: new ort.Tensor('int64', BigInt64Array.from([0, ...t, 0].map(BigInt)), [1, t.length + 2]), style: new ort.Tensor('float32', all.slice(at, at + 256), [1, 256]), speed: new ort.Tensor('float32', [CAST[who].speed], [1])}); return o.audio.data as Float32Array; };
  return {run, ids};
};
export const speak = async (text: string, who: Who): Promise<Clip> => {
  const m = await (model ??= load()); let ph = '';
  for (const part of spoken(text).match(/[^,.?!;:]+|[,.?!;:]+/g) ?? []) ph += /^[,.?!;:]/.test(part) ? `${part[0]} ` : (await phonemize(part.trim(), 'en-us')).join(' ');
  ph = ph.trim().replace(/ʲ/g, 'j').replace(/r/g, 'ɹ').replace(/x/g, 'k').replace(/ɬ/g, 'l'); if (!/[.?!]$/.test(ph)) ph += '.';
  const t = [...ph].map((c) => m.ids.get(c)).filter((x) => x !== undefined); if (!t.length || t.length > 500) throw new Error(`This line cannot be spoken: "${text}"`);
  const a = await m.run(t, who); let i = 0, j = a.length; while (i < j && Math.abs(a[i]) < 0.01) i++; while (j > i && Math.abs(a[j - 1]) < 0.01) j--;
  let peak = 0; const s = a.slice(Math.max(0, i - 480), Math.min(a.length, j + 1200)); for (const v of s) peak = Math.max(peak, Math.abs(v)); for (let k = 0; k < s.length; k++) s[k] *= 0.9 / (peak || 1);
  return {samples: s, seconds: s.length / RATE};
};
const said = new Map<string, Clip>();
/** Speaks every line of a reel and records the real lengths, so picture and sound follow the voice. */
export const voiceReel = async (reel: Reel): Promise<{reel: Reel; clips: Float32Array[][]}> => {
  const all: Clip[][] = [];
  for (const scene of allLines(reel)) { const out: Clip[] = []; for (const l of scene) { const k = `${l.who}:${l.text}`; if (!said.has(k)) { if (said.size > 200) said.clear(); said.set(k, await speak(l.text, l.who)); } out.push(said.get(k)!); } all.push(out); }
  return {reel: {...reel, voice: all.map((s) => s.map((c) => Math.round(c.seconds * 1000) / 1000))}, clips: all.map((s) => s.map((c) => c.samples))};
};
