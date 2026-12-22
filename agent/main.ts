/** npm run agent: runs until you close it. npm run check: tests your setup. npm run telegram-id: finds your Telegram ID. */
import {mkdirSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {setTimeout as sleep} from 'node:timers/promises';
import {Agent} from './agent.ts';
import {claudeRunner} from './claude.ts';
import {config, redact} from './config.ts';
import {openDb} from './db.ts';
import {Instagram} from './instagram.ts';
import {renderFrames, renderReel} from './render.ts';
import {Telegram} from './telegram.ts';

const work = resolve('data/work'); mkdirSync(work, {recursive: true});
const need = (ok: unknown, m: string) => { if (!ok) { console.error(m); process.exit(1); } };
const claude = claudeRunner(config.claudeUsd), ig = config.igToken && config.igUser ? new Instagram({token: config.igToken, user: config.igUser, version: config.igVersion}) : null;
const command = process.argv[2] ?? 'run';
need(config.telegramToken, 'TELEGRAM_BOT_TOKEN is empty. Add it to the .env file.');

if (command === 'telegram-id') {
  const tg = new Telegram(config.telegramToken, 0); console.log('Open your bot in Telegram and send it any message. Waiting up to 2 minutes...');
  for (let i = 0, offset = 0; i < 6; i++) for (const u of await tg.updates(offset, 20)) { offset = u.update_id + 1; if (u.message?.from) { console.log(`\nMessage from ${u.message.from.first_name ?? 'someone'}. If that is you, put this in .env:\nTELEGRAM_OWNER_ID=${u.message.from.id}`); process.exit(0); } }
  console.log('No message arrived. Send your bot a message and run this again.'); process.exit(1);
}
need(config.ownerId, 'TELEGRAM_OWNER_ID is empty. Run: npm run telegram-id');
const tg = new Telegram(config.telegramToken, config.ownerId);
if (command === 'check') {
  let bad = 0; const test = async (name: string, f: () => Promise<string>) => { try { console.log(`OK    ${name}: ${await f()}`); } catch (e) { bad++; console.log(`FIX   ${name}: ${redact((e as Error).message)}`); } };
  await test('Telegram', async () => { await tg.say('Your content agent is connected.'); return 'message sent to you'; });
  await test('Claude', async () => { await claude('Reply with only {"ok":true}', {tools: '', cwd: work}); return 'signed in'; });
  if (ig) await test('Instagram', async () => `connected to @${await ig.account()}`); else console.log('SKIP  Instagram: no keys yet, so you post by hand');
  console.log(bad ? `\n${bad} to fix.` : '\nReady. Start it with: npm run agent'); process.exit(bad ? 1 : 0);
}
need(!config.publishing || ig, 'PUBLISHING is on, but the Instagram keys are empty.');
const db = openDb('data/agent.db'), agent = new Agent({cfg: config, db, tg, ig, claude, frames: renderFrames, render: renderReel, work});
// One copy at a time: two would both answer you and could both post.
const beat = Number(db.kv('alive') ?? 0); need(Date.now() - beat > 90_000, 'The agent is already running, or stopped less than 90 seconds ago.');
db.setKv('alive', String(Date.now())); setInterval(() => db.setKv('alive', String(Date.now())), 20_000);
for (const s of ['SIGINT', 'SIGTERM'] as const) process.on(s, () => { db.setKv('alive', '0'); process.exit(0); });
const guard = async (name: string, f: () => unknown) => { try { await f(); } catch (e) { console.error(`${name}: ${redact((e as Error).message)}`); } };
await guard('recover', () => agent.recover()); console.log('The agent is running. Keep this window open. Send /status to your bot.'); writeFileSync('data/started.txt', new Date().toISOString());
const every = async (name: string, ms: number, f: () => unknown) => { for (;;) { await guard(name, f); await sleep(ms); } };
void every('plan', 30_000, () => agent.plan()); void every('make', 5_000, () => agent.makeNext()); void every('publish', 15_000, () => agent.publishDue()); void every('numbers', 600_000, () => agent.learn());
for (;;) {
  try { for (const u of await tg.updates(Number(db.kv('offset') ?? 0))) { db.setKv('offset', String(u.update_id + 1)); const i = tg.read(u); if (i) await guard('message', () => agent.handle(i)); } }
  catch (e) { console.error(redact((e as Error).message)); await sleep(5_000); }
}
