/** Makes a day's reels, several at a time: node scripts/today.ts <plan.json>. Each finished reel gets data/posts/<id>/reel.mp4 and post.json. It never posts anything. */
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {claudeRunner, passes, type Past, reviewFrames, writeDraft} from '../agent/claude.ts';
import {config} from '../agent/config.ts';
import {openDb} from '../agent/db.ts';
import {type Angle, briefFor, lengthOf, type Plan} from '../agent/growth.ts';
import {renderFrames, renderReel} from '../agent/render.ts';
import {type Draft, fullCaption} from '../agent/rules.ts';
import type {Project} from '../video/daily/spec.ts';

type Job = {id: number; project: Project; concept: string; spare: string; angle: Angle; opening: string; second?: string; world?: Plan['world']; paper?: Plan['paper']};
const {past, jobs} = JSON.parse(readFileSync(process.argv[2], 'utf8')) as {past: Past[]; jobs: Job[]}, run = claudeRunner(config.claudeUsd), db = openDb(':memory:'), work = resolve('data/work'), T = Date.now(); mkdirSync(work, {recursive: true});
/** At most n at a time, first come first served. */
const gate = (n: number) => { let free = n; const line: (() => void)[] = []; return async <X>(f: () => Promise<X>): Promise<X> => { if (free) free--; else await new Promise<void>((r) => line.push(r)); try { return await f(); } finally { const next = line.shift(); if (next) next(); else free++; } }; };
const write = gate(5), stills = gate(2), full = gate(1);
const make = async (j: Job) => {
  const say = (s: string) => console.log(`${((Date.now() - T) / 60_000).toFixed(1)}m  ${j.id} ${j.project}: ${s}`), dir = `data/posts/${j.id}`; mkdirSync(dir, {recursive: true}); if (existsSync(`${dir}/post.json`)) return say('already made');
  const others = jobs.filter((x) => x.id !== j.id).map((x) => ({project: x.project, idea: x.concept}));
  for (const concept of [j.concept, j.spare]) {
    const plan: Plan = {kind: 'test', angle: j.angle, opening: j.opening, from: null, second: j.second, world: j.world, paper: j.paper}, brief = `${briefFor(j.project, plan, db)}\nThe concept for this reel, already chosen so that no two reels today are alike. Build on it: ${concept}`; let note: string | null = null;
    try {
      for (let round = 0; round <= config.maxRemakes; round++) {
        const draft: Draft = await write(() => writeDraft(run, j.project, [...past, ...others], note, work, {opening: j.opening, second: j.second, paper: j.paper, brief})), reel = {project: j.project, scenes: draft.scenes, world: j.world, paper: j.paper};
        const f = await stills(() => renderFrames(j.id, reel)), s = await write(() => reviewFrames(run, f.dir, JSON.stringify(draft.scenes), f.spoken, j.project)); say(`round ${round + 1}: ${JSON.stringify(s)}`);
        if (passes(s)) { const {fixes: _, ...scores} = s, video = await full(() => renderReel(j.id, reel, config.samples)); writeFileSync(`${dir}/post.json`, JSON.stringify({...j, concept, idea: draft.idea, hook: (draft.scenes[0] as {headline: string}).headline, scenes: draft.scenes, caption: fullCaption(draft), seconds: lengthOf(video), scores}, null, 1)); return say('READY'); }
        note = `Your last version, as JSON: ${JSON.stringify(draft)}\nThe reviewer scored it ${JSON.stringify(s)}. Fix: ${s.fixes.join(' ')}`;
      }
      say('dropped: under 8 after the remakes');
    } catch (e) { say(`stopped: ${(e as Error).message.slice(0, 400)}`); }
  }
  say('NOT MADE');
};
await Promise.all(jobs.map(make)); console.log('ALL DONE'); process.exit(0);
