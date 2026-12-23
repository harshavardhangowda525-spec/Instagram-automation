/** Speech for the reels. Kokoro (Apache 2.0) runs on this computer: no account, no cost per reel. */
import {createHash} from 'node:crypto';
import {createReadStream, existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync} from 'node:fs';
import {join, resolve} from 'node:path';
import ort from 'onnxruntime-node';
import {phonemize} from 'phonemizer';
import bz2 from 'unbzip2-stream';
import {allLines, type Reel, type Who} from '../video/daily/spec.ts';

export type Clip = {samples: Float32Array; seconds: number};
/** Row of each voice in voices.bin, and how fast it talks. */
export const CAST: Record<Who, {row: number; speed: number}> = {narrator: {row: 16, speed: 1.08}, customer: {row: 34, speed: 1.05}, aria: {row: 2, speed: 1.08}};
export const RATE = 24000;
const NAME = 'kokoro-int8-multi-lang-v1_0', DIR = resolve('data/voice', NAME), FILES = ['model.int8.onnx', 'voices.bin', 'tokens.txt'];
const SHA = '72c347230107ef8a31098ec4d468a605244beef5f1ed00db97efa13518800653';
/** Unpacks only the wanted files from a .tar.bz2, in JavaScript: Windows' own tar cannot read bzip2. */
export const unpack = async (zip: string, wanted: string[]): Promise<Map<string, Buffer>> => {
  const out = new Map<string, Buffer>(), left = new Set(wanted); let buf: Buffer[] = [], have = 0, need = 512, file = '';
  const src = createReadStream(zip), tar = src.pipe(bz2()); src.on('error', (e) => tar.emit('error', e));
  await new Promise<void>((ok, no) => {
    tar.on('error', no); tar.on('end', ok); tar.on('data', (d: Buffer) => {
      buf.push(d); have += d.length; if (have < need) return; let b = Buffer.concat(buf);
      while (b.length >= need) {
        if (need === 512 && !file) {
          const name = b.toString('utf8', 0, 100).replace(/\0.*$/s, ''), size = parseInt(b.toString('ascii', 124, 136), 8) || 0; if (!size) { b = b.subarray(512); continue; }
          file = name || '?'; need = 512 + Math.ceil(size / 512) * 512;
        } else { const size = parseInt(b.toString('ascii', 124, 136), 8); if (left.delete(file)) out.set(file, Buffer.from(b.subarray(512, 512 + size))); b = b.subarray(need); file = ''; need = 512; }
      }
      buf = [b]; have = b.length;
    });
  });
  if (left.size) throw new Error(`missing ${[...left].join(', ')}`); return out;
};
/** Downloads the voice once (about 130 MB). A finished download is kept if unpacking stops, so it is not fetched twice. */
export const ensureVoice = async () => {
  if (FILES.every((f) => existsSync(join(DIR, f)))) return; const root = resolve('data/voice'), zip = join(root, 'voice.tar.bz2'), tmp = join(root, 'new'); mkdirSync(root, {recursive: true});
  const good = () => existsSync(zip) && createHash('sha256').update(readFileSync(zip)).digest('hex') === SHA;
  if (!good()) {
    console.log('Downloading the voice, once only (130 MB)...'); const r = await fetch(`https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/${NAME}.tar.bz2`); if (!r.ok) throw new Error(`The voice download failed (${r.status})`);
    writeFileSync(zip, Buffer.from(await r.arrayBuffer())); if (!good()) { rmSync(zip, {force: true}); throw new Error('The voice download was incomplete or changed. Run setup again.'); }
  }
  console.log('Unpacking the voice. This takes a minute or two...');
  const files = await unpack(zip, FILES.map((f) => `${NAME}/${f}`)).catch((e) => { throw new Error(`The voice could not be unpacked: ${(e as Error).message}`); });
  rmSync(tmp, {recursive: true, force: true}); mkdirSync(tmp, {recursive: true}); for (const f of FILES) writeFileSync(join(tmp, f), files.get(`${NAME}/${f}`)!);
  rmSync(DIR, {recursive: true, force: true}); renameSync(tmp, DIR); rmSync(zip, {force: true});
};
const ones = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
/** Written text → how a person says it. */
export const spoken = (s: string) => s.replace(/\s+/g, ' ').replace(/₹\s?10,000/g, 'ten thousand rupees').replace(/(\d{1,2}):00 ?([AP])M/g, '$1 $2M').replace(/(\d{1,2}):0(\d) ?([AP])M/g, '$1 oh $2 $3M').replace(/(\d{1,2}):(\d\d) ?([AP])M/g, '$1 $2 $3M').replace(/\b([AP])M\b/g, '$1 M').replace(/\bDM\b/g, 'D M').replace(/\bAI\b/g, 'A I').replace(/@infinity\.webandapps/g, 'Infinity Web and Apps').replace(/@orbit_ai_bingo/g, 'Orbit').replace(/&/g, 'and').replace(/\b(\d|1[0-2])\b/g, (_, n: string) => ones[Number(n)]).trim();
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
