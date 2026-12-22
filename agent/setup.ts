/** npm run setup: signs in to Claude and gets everything ready. npm run telegram: adds Telegram, if you want it. Both are safe to run again. */
import {spawnSync} from 'node:child_process';
import {copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {createInterface} from 'node:readline/promises';
import {pathToFileURL} from 'node:url';

/** Sets one value in the text of a .env file and leaves every other line alone. */
export const setEnv = (text: string, key: string, value: string) => { const re = new RegExp(`^${key}=.*$`, 'm'); return re.test(text) ? text.replace(re, () => `${key}=${value}`) : `${text.trimEnd()}\n${key}=${value}\n`; };

const main = async () => {
  const rl = createInterface({input: process.stdin, output: process.stdout}), win = process.platform === 'win32';
  const ask = async (q: string) => (await rl.question(`${q} `)).trim(), yes = async (q: string) => /^y/i.test(await ask(`${q} (y/n)`)), step = (t: string) => console.log(`\n== ${t}`);
  const stop = (t: string): never => { console.log(`\nSTOPPED: ${t}\nFix that, then run setup again.`); process.exit(1); };
  if (!existsSync('.env')) copyFileSync('.env.example', '.env'); const save = (k: string, v: string) => writeFileSync('.env', setEnv(readFileSync('.env', 'utf8'), k, v));

  const {config} = await import('./config.ts');
  if (process.argv[2] === 'telegram') {
    step('Telegram');
    const {Telegram} = await import('./telegram.ts'); let token = config.telegramToken, owner = config.ownerId, bot = '';
    const nameOf = async (t: string) => (await new Telegram(t, 0).call<{username: string}>('getMe', {})).username;
    if (token) bot = await nameOf(token).catch(() => '');
    while (!bot) {
      token = await ask('In Telegram, open @BotFather, send /newbot and follow it. Paste the token it gives you here:'); if (!token) continue;
      try { bot = await nameOf(token); } catch (e) { console.log(`That did not work: ${(e as Error).message.replaceAll(token, '[token]')}`); }
    }
    save('TELEGRAM_BOT_TOKEN', token); console.log(`Connected to @${bot}.`);
    if (!owner) {
      const tg = new Telegram(token, 0); let offset = 0; console.log(`Now open https://t.me/${bot} on your phone, press Start and send "hi".`);
      for (let i = 0; i < 15 && !owner; i++) for (const u of await tg.updates(offset, 20)) { offset = u.update_id + 1; const f = u.message?.from; if (!owner && f && u.message?.chat.type === 'private' && await yes(`A message came from ${f.first_name ?? 'someone'}. Is that you?`)) owner = f.id; }
      if (!owner) stop('no message arrived from you.'); await tg.updates(offset, 0); save('TELEGRAM_OWNER_ID', String(owner));
    }
    await new Telegram(token, owner).say('Your content agent is connected. Only you can use this bot.'); console.log('Check Telegram: a message just arrived there.');
    rl.close(); console.log('Close the agent window and start it again to use Telegram.'); return;
  }
  step('1 of 3: Claude');
  const claude = (...a: string[]) => spawnSync('claude', a, {shell: win, stdio: a[1] === 'status' ? 'ignore' : 'inherit'});
  if (claude('auth', 'status').status !== 0) { console.log('Your browser will open. Sign in with your Claude plan.'); rl.pause(); claude('auth', 'login'); rl.resume(); }
  const {claudeRunner} = await import('./claude.ts'); mkdirSync('data/work', {recursive: true});
  await claudeRunner(config.claudeUsd)('Reply with only {"ok":true}', {tools: '', cwd: resolve('data/work')}).then(() => console.log('Claude is working.'), (e) => stop((e as Error).message));

  step('2 of 3: Voice and video tools (a few minutes, once only)');
  const {speak} = await import('../scripts/voice.ts'); await speak('Your content agent is ready.', 'narrator').then(() => console.log('The voice is working.'), (e) => stop((e as Error).message));
  if (spawnSync(process.execPath, ['node_modules/@remotion/cli/remotion-cli.js', 'browser', 'ensure'], {stdio: 'inherit'}).status !== 0) stop('the video tool could not be downloaded.');

  step('3 of 3: Start by itself');
  if (win && process.env.APPDATA && await yes('Start the agent whenever you sign in to Windows?')) { writeFileSync(join(process.env.APPDATA, 'Microsoft', 'Windows', 'Start Menu', 'Programs', 'Startup', 'infinity-content-agent.cmd'), `@echo off\r\nstart "Content agent" /min "${resolve('start-agent.cmd')}"\r\n`); console.log('Done. To undo it, press Win+R, type shell:startup, and delete infinity-content-agent.'); }
  rl.close(); console.log('\nEverything is ready.');
};
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
