/** npm run agent: runs until you close it. npm run check: tests your setup. */
import {mkdirSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {setTimeout as sleep} from 'node:timers/promises';
import {Agent} from './agent.ts';
import {claudeRunner} from './claude.ts';
import {BufferPoster} from './buffer.ts';
import {config, redact} from './config.ts';
import {openDb} from './db.ts';
import {Instagram} from './instagram.ts';
import {renderFrames, renderReel} from './render.ts';
import {Telegram} from './telegram.ts';
import {keepAwake, openBrowser, openPopup, toast} from './popup.ts';
import {Desk, startPage} from './web.ts';

const work = resolve('data/work'); mkdirSync(work, {recursive: true});
const need = (ok: unknown, m: string) => { if (!ok) { console.error(m); process.exit(1); } };
const claude = claudeRunner(config.claudeUsd), ig = config.igToken && config.igUser ? new Instagram({token: config.igToken, user: config.igUser, version: config.igVersion}) : null;
const command = process.argv[2] ?? 'run';
const tg = config.telegramToken && config.ownerId ? new Telegram(config.telegramToken, config.ownerId) : null;
if (command === 'check') {
  let bad = 0; const test = async (name: string, f: () => Promise<string>) => { try { console.log(`OK    ${name}: ${await f()}`); } catch (e) { bad++; console.log(`FIX   ${name}: ${redact((e as Error).message)}`); } };
  if (!tg) console.log('SKIP  Telegram: not set up, so you approve on the page'); else await test('Telegram', async () => { await tg.say('Your content agent is connected.'); return 'message sent to you'; });
  await test('Claude', async () => { await claude('Reply with only {"ok":true}', {tools: '', cwd: work}); return 'signed in'; });
  if (ig) await test('Instagram', async () => `connected to @${await ig.account()}`); else console.log('SKIP  Instagram: no keys yet, so you post by hand');
  console.log(bad ? `\n${bad} to fix.` : '\nReady. Start it with: npm run agent'); process.exit(bad ? 1 : 0);
}
const buffer = new BufferPoster(), viaBuffer = buffer.ready();
need(!config.publishing || ig || viaBuffer, 'PUBLISHING is on, but the Instagram keys are empty.');
const db = openDb('data/agent.db'), desk = new Desk(tg), agent = new Agent({cfg: config, db, tg: desk, ig, claude, frames: renderFrames, render: renderReel, work, notify: (kind, p) => {
  const at = `http://localhost:${config.port}`, name = `Reel ${p.id}, ${p.project === 'orbit' ? 'Orbit' : 'website'}`;
  if (kind === 'started') return toast('Making today\'s reels', 'I will show you each one when it is ready.', at);
  if (kind === 'live') return toast('Your reel is live', name, p.permalink ?? at); if (kind === 'problem') return toast('A reel needs you', name, `${at}/watch/${p.id}`);
  toast('Your reel is ready', p.status === 'waiting' ? `${name}. Watch it and say yes or no.` : `${name}. Watch it now. It posts by itself ${new Date(p.post_at!).toLocaleString('en-IN', {weekday: 'short', hour: '2-digit', minute: '2-digit'})}.`, `${at}/watch/${p.id}`); if (Date.now() - desk.watched > 6_000) openPopup(`${at}/watch/${p.id}`);
}});
// One copy at a time: two would both answer you and could both post.
const beat = Number(db.kv('alive') ?? 0);
if (Date.now() - beat < 90_000 && await fetch(`http://localhost:${config.port}/state`).then((r) => r.ok, () => false)) { console.log('The agent is already running, so I opened its page instead.'); openBrowser(`http://localhost:${config.port}`); process.exit(3); }
need(Date.now() - beat > 90_000, 'The agent is already running, or stopped less than 90 seconds ago.');
db.setKv('alive', String(Date.now())); setInterval(() => db.setKv('alive', String(Date.now())), 20_000);
for (const s of ['SIGINT', 'SIGTERM'] as const) process.on(s, () => { db.setKv('alive', '0'); process.exit(0); });
const guard = async (name: string, f: () => unknown) => { try { await f(); } catch (e) { console.error(`${name}: ${redact((e as Error).message)}`); } };
if (viaBuffer) agent.connect(buffer); // Posting still needs your yes for every reel.
await guard('recover', () => agent.recover());
const page = await startPage({agent, desk, db, cfg: config, port: config.port, buffer}).catch((e) => { db.setKv('alive', '0'); console.error(`The page could not start: ${(e as Error).message}`); process.exit(1); });
console.log(`The agent is running. Keep this window open. Your page: ${page.url}`); if (process.env.OPEN_PAGE) openBrowser(page.url); writeFileSync('data/started.txt', new Date().toISOString());
const every = async (name: string, ms: number, f: () => unknown) => { for (;;) { await guard(name, f); await sleep(ms); } };
void every('awake', 15_000, () => keepAwake(agent.busy || (!agent.paused() && db.by('queued').length > 0))); void every('plan', 30_000, () => agent.plan()); void every('make', 5_000, () => agent.makeNext()); void every('publish', 15_000, () => agent.publishDue()); void every('numbers', 600_000, () => agent.learn());
if (tg) for (;;) {
  try { for (const u of await tg.updates(Number(db.kv('offset') ?? 0))) { db.setKv('offset', String(u.update_id + 1)); const i = tg.read(u); if (i) await guard('message', () => agent.handle(i)); } }
  catch (e) { console.error(redact((e as Error).message)); await sleep(5_000); }
}
