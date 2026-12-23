import assert from 'node:assert/strict';
import {type Plan, planFor} from './growth.ts';
import {mkdtempSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {test} from 'node:test';
import {Agent, type Live} from './agent.ts';
import type {Runner} from './claude.ts';
import {type Config, config} from './config.ts';
import {openDb} from './db.ts';
import {accounts, Instagram} from './instagram.ts';
import {toastScript} from './popup.ts';
import {type Draft, draftSchema, problems} from './rules.ts';
import {setEnv} from './setup.ts';
import {type Button, Telegram} from './telegram.ts';

const orbit: Draft = {idea: 'A tailor misses a fitting request', brief: {who: 'tailors', takeaway: 'late messages are customers', action: 'follow', proof: 'chat', visual: 'wall'},
  scenes: [{type: 'messages', headline: 'Shop shut.\nPhone still busy.', say: 'You closed the shop, but customers kept asking.', messages: Array.from({length: 12}, (_, i) => `Is it ready ${i}?`)}, {type: 'chat', headline: 'Aria answers.', say: 'Booked, while you were at home.', shop: 'Needle Nook', customer: 'Can I come for a fitting tomorrow?', reply: 'Yes, 5 PM is free. Shall I book it?', confirm: 'Yes please', booked: ['Fitting', 'Tomorrow, 5 PM']}],
  caption: 'Your shop closes. Your customers keep asking. Orbit is coming soon. Follow @infinitywebapps.', hashtags: ['#tailor', '#bengaluru', '#smallbusiness']};
const good = '{"purpose":9,"hook":8,"motion":8,"texture":9,"clarity":8,"fixes":[]}', poor = '{"purpose":9,"hook":5,"motion":8,"texture":9,"clarity":8,"fixes":["Shorter hook"]}';
test('setup changes one setting and keeps the rest', () => { assert.equal(setEnv('A=1\nTELEGRAM_OWNER_ID=\nB=2\n', 'TELEGRAM_OWNER_ID', '5'), 'A=1\nTELEGRAM_OWNER_ID=5\nB=2\n'); assert.equal(setEnv('A=1', 'T', 'x$&y'), 'A=1\nT=x$&y\n'); });
const video = join(mkdtempSync(join(tmpdir(), 'agent-')), 'v.mp4'); writeFileSync(video, 'video'); writeFileSync(join(video, '..', 'f001.jpg'), 'x');
type IgOpts = {publish?: 'ok' | 'lost' | 'dead'; state?: string};
const EACH: Record<string, object> = {
  board: {type: 'board', headline: 'Tuition: 3 asked,\nnobody answered', say: 'Three parents asked.', rows: ['6:10 PM', '7:25 PM', 'NO REPLY']}, bill: {type: 'bill', headline: 'What tonight cost', say: 'Nobody sends this bill.', title: 'TONIGHT', lines: [['Haircut', 'no reply'], ['Trial', 'no reply'], ['Colour', 'no reply']], total: '3 people left'},
  diary: {type: 'diary', headline: 'One empty slot', say: 'One slot stayed empty.', day: 'SATURDAY', slots: [['10 AM', 'Meera'], ['12 PM', 'Asha'], ['3 PM', ''], ['5 PM', 'Divya']]}, door: {type: 'door', headline: 'You closed at eight', say: 'The door shuts early.', from: 'OPEN', to: 'CLOSED', note: 'Back at 10 AM'},
  clock: {type: 'clock', headline: 'A long wait', say: 'He asked at six.', from: '6:00 PM', to: '9:40 PM'}, street: {type: 'street', headline: 'Dark every night', say: 'Nobody answers here.', name: 'Glow', kind: 'Salon', lightsOn: false}, shutter: {type: 'shutter', headline: 'Shut for the night', say: 'You close at eight.', word: 'CLOSED'},
  thrown: {type: 'thrown', headline: 'She asked once', say: 'One late reply.', text: 'Found another one.', time: '9:15 PM'}, messages: orbit.scenes[0], chat: orbit.scenes.find((x) => x.type === 'chat')!};
/** A stand-in writer that does what the plan asks. */
const follow = (prompt: string) => { const a = /first scene must be of type "(\w+)"/.exec(prompt)?.[1], b = /must also use a "(\w+)"/.exec(prompt)?.[1]; if (/This reel is a "paper" reel/.test(prompt)) return paper; return a ? {...orbit, scenes: [EACH[a], ...(b ? [EACH[b]] : []), EACH.chat]} : orbit; };
const setup = (o: {cfg?: Partial<Config>; reviews?: string[]; ig?: IgOpts; at?: string} = {}) => {
  const said: string[] = [], buttons: Button[][][] = [], clock = {t: new Date(o.at ?? '2026-12-22T09:00:00')}, calls = {publish: 0, render: 0, frames: 0, write: 0}; let live = false, n = 100;
  const tg = {say: async (t: string, r?: Button[][]) => { said.push(t); if (r) buttons.push(r); return {message_id: ++n}; }, video: async (_: string, t: string, r?: Button[][]) => { said.push(t); if (r) buttons.push(r); return {message_id: ++n}; }, answer: async (_: string, t = '') => { said.push(`toast:${t}`); }, clearButtons: async () => undefined};
  const reviews = [...(o.reviews ?? [good])];
  const claude: Runner = async (prompt, {tools}) => { if (tools) return reviews.length > 1 ? reviews.shift()! : reviews[0]; calls.write++; return JSON.stringify(follow(prompt)); };
  const db = openDb(':memory:');
  const f = (async (url: string, init?: RequestInit) => {
    const u = String(url), j = (x: object, s = 200) => new Response(JSON.stringify(x), {status: s}), caption = db.recent(1)[0]?.caption;
    if (u.includes('content_publishing_limit')) return j({data: [{quota_usage: 1, config: {quota_total: 100}}]});
    if (u.includes('media_publish')) { calls.publish++; if (o.ig?.publish === 'dead') throw new Error('socket closed'); live = true; if (o.ig?.publish === 'lost') throw new Error('socket closed'); return j({id: 'M1'}); }
    if (u.includes('rupload')) return j({success: true});
    if (u.includes('/U1/media?')) return j({data: live ? [{id: 'M1', caption, timestamp: new Date().toISOString()}] : []});
    if (u.includes('/U1/media') && init?.method === 'POST') return j({id: 'C1'});
    if (u.includes('permalink')) return j({permalink: 'https://instagram.com/reel/x'});
    if (u.includes('/C1')) return j({status_code: o.ig?.state ?? 'FINISHED'});
    return j({error: {message: `unexpected ${u}`}}, 400);
  }) as typeof fetch;
  const cfg: Config = {...config, makeAt: '08:00', postAt: '19:00', daily: ['orbit'], perDay: 1, publishing: !!o.ig, autoPublish: {orbit: false, website: false}, maxRemakes: 2, maxPerDay: 4, ...o.cfg};
  const agent = new Agent({cfg, db, tg: tg as never, ig: o.ig ? new Instagram({token: 'EAAsecret', user: 'U1', version: 'v26.0'}, f) : null, claude, render: async () => { calls.render++; return video; }, frames: async () => { calls.frames++; return {dir: join(video, '..'), spoken: ''}; }, work: '.', now: () => clock.t, wait: async () => undefined});
  const press = (a: string, id = 1, v = 0) => agent.handle({kind: 'button', id: 'q', data: `${a}:${id}:${v}`, message: 1});
  return {agent, db, said, buttons, calls, clock, press};
};

test('plans once a day, waits for approval, and hands over for posting by hand', async () => {
  const s = setup(); s.agent.plan(); s.agent.plan(); assert.equal(s.db.by('queued').length, 1); await s.agent.makeNext(); assert.equal(s.db.get(1)!.status, 'waiting');
  await s.press('now'); assert.equal(s.db.get(1)!.status, 'handed'); assert.ok(s.said.at(-1)!.includes('Follow @infinitywebapps')); await s.press('posted'); assert.equal(s.db.get(1)!.status, 'posted');
});
test('does not plan before MAKE_AT, and catches up if the computer was off', () => { const s = setup({at: '2026-12-22T07:59:00'}); s.agent.plan(); assert.equal(s.db.by('queued').length, 0); s.clock.t = new Date('2026-12-22T15:00:00'); s.agent.plan(); assert.equal(s.db.by('queued').length, 1); });
test('no reply means it is never posted', async () => { const s = setup({ig: {}}); s.agent.plan(); await s.agent.makeNext(); s.clock.t = new Date('2027-01-05T19:30:00'); await s.agent.publishDue(); assert.equal(s.calls.publish, 0); assert.equal(s.db.get(1)!.status, 'waiting'); });
test('posts at the chosen time, once, even if the button is pressed twice', async () => {
  const s = setup({ig: {}}); s.agent.plan(); await s.agent.makeNext(); await s.press('slot'); await s.press('now'); await s.agent.publishDue(); assert.equal(s.calls.publish, 0);
  s.clock.t = new Date('2026-12-22T19:01:00'); await Promise.all([s.agent.publishDue(), s.agent.publishDue()]); await s.agent.publishDue(); assert.equal(s.calls.publish, 1); assert.equal(s.db.get(1)!.status, 'published'); assert.ok(s.said.at(-1)!.includes('https://instagram.com/reel/x'));
});
test('a lost answer is checked, not retried', async () => { const s = setup({ig: {publish: 'lost'}}); s.agent.plan(); await s.agent.makeNext(); await s.press('now'); await s.agent.publishDue(); await s.agent.publishDue(); assert.equal(s.calls.publish, 1); assert.equal(s.db.get(1)!.status, 'published'); });
test('if it cannot tell, it asks the owner and never retries', async () => { const s = setup({ig: {publish: 'dead'}}); s.agent.plan(); await s.agent.makeNext(); await s.press('now'); await s.agent.publishDue(); await s.press('now'); await s.agent.publishDue(); await s.agent.recover(); assert.equal(s.calls.publish, 1); assert.equal(s.db.get(1)!.status, 'check'); });
test('a rejected upload goes back to waiting', async () => { const s = setup({ig: {state: 'ERROR'}}); s.agent.plan(); await s.agent.makeNext(); await s.press('now'); await s.agent.publishDue(); assert.equal(s.calls.publish, 0); assert.equal(s.db.get(1)!.status, 'waiting'); });
test('a missed time is held, not posted late', async () => { const s = setup({ig: {}}); s.agent.plan(); await s.agent.makeNext(); await s.press('slot'); s.clock.t = new Date('2026-12-23T08:30:00'); await s.agent.publishDue(); assert.equal(s.calls.publish, 0); assert.equal(s.db.get(1)!.status, 'waiting'); });
test('remakes below 8, then drops with the reason', async () => { const s = setup({reviews: [poor, good]}); s.agent.plan(); await s.agent.makeNext(); assert.equal(s.calls.frames, 2); assert.equal(s.calls.render, 1); assert.equal(s.db.get(1)!.status, 'waiting'); const d = setup({reviews: [poor]}); d.agent.plan(); await d.agent.makeNext(); assert.equal(d.calls.frames, 3); assert.equal(d.calls.render, 0); assert.equal(d.db.get(1)!.status, 'rejected'); assert.ok(d.said.at(-1)!.includes('Shorter hook')); });
test('the owner can remake twice, and old buttons stop working', async () => { const s = setup(); s.agent.plan(); await s.agent.makeNext(); await s.press('remake'); await s.agent.makeNext(); await s.press('now', 1, 0); assert.equal(s.db.get(1)!.status, 'waiting'); await s.press('remake', 1, 1); await s.agent.makeNext(); await s.press('remake', 1, 2); assert.equal(s.db.get(1)!.status, 'waiting'); assert.ok(s.said.at(-1)!.includes('limit')); });
test('pause stops making and posting; the daily limit holds', async () => { const s = setup({ig: {}}); s.agent.plan(); await s.agent.makeNext(); await s.press('now'); await s.agent.handle({kind: 'text', text: '/pause', replyTo: null}); await s.agent.publishDue(); assert.equal(s.calls.publish, 0); await s.agent.handle({kind: 'text', text: '/resume', replyTo: null}); await s.agent.publishDue(); assert.equal(s.calls.publish, 1); for (let i = 0; i < 6; i++) await s.agent.handle({kind: 'text', text: '/make orbit', replyTo: null}); assert.equal(s.db.onDay('2026-12-22').length, 4); });
test('auto-publish is off by default and only works when turned on', async () => { assert.deepEqual(config.autoPublish, {orbit: false, website: false}); const s = setup({ig: {}, cfg: {autoPublish: {orbit: true, website: false}}}); s.agent.plan(); await s.agent.makeNext(); assert.equal(s.db.get(1)!.status, 'approved'); });
test('unfinished work restarts after a crash', async () => { const s = setup(); s.agent.plan(); s.db.set(1, {status: 'making'}); await s.agent.recover(); assert.equal(s.db.get(1)!.status, 'queued'); });
test('only the owner, in a private chat, is heard', () => {
  const t = new Telegram('x', 7), m = (from: number, type = 'private') => t.read({update_id: 1, message: {from: {id: from}, chat: {id: 1, type}, text: '/make orbit'}});
  assert.ok(m(7)); assert.equal(m(8), null); assert.equal(m(7, 'group'), null); assert.equal(t.read({update_id: 1, callback_query: {id: 'a', from: {id: 8}, data: 'now:1:0'}}), null); assert.equal(new Telegram('x', 0).read({update_id: 1, callback_query: {id: 'a', from: {id: 0}, data: 'now:1:0'}}), null);
});
test('honesty rules', () => {
  assert.ok(draftSchema.safeParse(orbit).success); assert.deepEqual(problems('orbit', orbit), []);
  for (const bad of ['Trusted by 500+ shops.', '80% of customers leave.', 'We guarantee more bookings.', 'Orbit works on WhatsApp.', 'Join the waitlist.', 'Launching next month.', 'Rank on Google.', 'Only ₹4,999.', '50% discount']) assert.ok(problems('orbit', {...orbit, caption: `${orbit.caption} ${bad}`}).length, bad);
  assert.ok(problems('orbit', {...orbit, caption: orbit.caption.replace('coming soon', 'here')}).length); assert.ok(!draftSchema.safeParse({...orbit, scenes: [{...orbit.scenes[0], headline: 'This headline is far too long to fit'}, orbit.scenes[1]]}).success);
});
test('a long or garbled review does not waste the render', async () => { const s = setup({reviews: ['sorry, no', JSON.stringify({purpose: 9, hook: 8, motion: 8, texture: 9, clarity: 8, fixes: ['x'.repeat(900)]})]}); s.agent.plan(); await s.agent.makeNext(); assert.equal(s.calls.frames, 1); assert.equal(s.db.get(1)!.status, 'waiting'); });
test('starts at 17:00 unless the owner picks another time on the page', () => {
  assert.equal(config.makeAt, '17:00'); const s = setup({at: '2026-12-22T17:30:00'}); assert.match(s.agent.setMakeAt('18:15'), /18:15/); s.agent.plan(); assert.equal(s.db.by('queued').length, 0); s.clock.t = new Date('2026-12-22T18:15:00'); s.agent.plan(); assert.equal(s.db.by('queued').length, 1); s.agent.setMakeAt('99:99'); assert.equal(s.agent.makeAt(), '18:15');
});
test('tells you when it starts, when a reel is ready and when it is live, with real progress', async () => {
  const s = setup({ig: {}}), told: string[] = [], seen: Live[] = []; s.agent.d.notify = (k, p) => told.push(`${k} ${p.id}`);
  s.agent.d.render = async (_id, _r, _n, on) => { on!(3, 10); seen.push({...s.agent.live!}); return s.db.get(1)!.video ?? process.argv[1]; };
  s.agent.plan(); await s.agent.makeNext(); assert.equal(seen[0].stage, 'render'); assert.equal(seen[0].done, 3); assert.equal(seen[0].total, 10); assert.equal(s.agent.live, null); assert.deepEqual(told, ['started 1', 'ready 1']);
  await s.press('now'); await s.agent.publishDue(); assert.deepEqual(told, ['started 1', 'ready 1', 'live 1']); assert.equal(s.calls.publish, 1); assert.equal(s.agent.live, null);
});
test('finds the Instagram account from the token', async () => {
  const f = (b: object, ok = true) => (async () => new Response(JSON.stringify(b), {status: ok ? 200 : 400})) as unknown as typeof fetch;
  assert.deepEqual(await accounts('EAA', 'v26.0', f({data: [{}, {instagram_business_account: {id: '9', username: 'shop'}}]})), [{id: '9', username: 'shop'}]); await assert.rejects(accounts('EAA', 'v26.0', f({error: {message: 'expired'}}, false)), /expired/);
});
test('notification text cannot break out of its script', () => { const t = toastScript('a"><x>', "');Remove-Item", 'http://localhost:4600/watch/1'); assert.ok(!t.includes('Remove-Item')); const doc = Buffer.from(/FromBase64String\('([^']+)'/.exec(t)![1], 'base64').toString(); assert.ok(doc.includes('&#34;') && !doc.includes('<x>')); });
test('says when the script is tried again', async () => {
  const {writeDraft} = await import('./claude.ts'), told: string[] = []; await assert.rejects(writeDraft(async () => 'no', 'orbit', [], null, '.', null, (t) => told.push(t)), /3 times/); assert.equal(told.length, 2); assert.match(told[0], /try 2 of 3/);
});
test('shows each reel as soon as it is made, without waiting for the rest, also when it posts by itself', async () => {
  for (const auto of [false, true]) { const s = setup({ig: {}, cfg: {perDay: 3, autoPublish: {orbit: auto, website: auto}}}), told: string[] = []; s.agent.d.notify = (k, p) => told.push(`${k} ${p.id} ${p.status}`); s.agent.plan(); await s.agent.makeNext(); assert.deepEqual(told.slice(1), [`ready 1 ${auto ? 'approved' : 'waiting'}`]); assert.equal(s.db.by('queued').length, 2); }
});
const paper: Draft = {...orbit, scenes: [{type: 'cards', headline: 'Three jobs that wait\nuntil you close', keys: ['Three'], who: 'tailors', shop: 'Needle Nook', kind: 'Tailor'}, {type: 'step', card: 'Late questions', show: 'moon', text: ['Is it ready?', 'Asked at 9:40 PM'], say: 'The questions start after you close.', keys: ['after']}, {type: 'step', card: 'The reply', show: 'reply', text: ['Fitting tomorrow?', '5 PM is free. Book it?'], say: 'Aria, an AI assistant, will answer them.', keys: ['AI']}, {type: 'step', card: 'The booking', show: 'booked', text: ['Blouse fitting', 'Tomorrow, 5 PM'], say: 'The fitting goes into your diary.', keys: ['diary']}]};
test('a paper reel is one honest list', () => {
  const bad = (f: (d: Draft) => void) => { const d = structuredClone(paper); f(d); return problems('orbit', draftSchema.parse(d)).join(' | '); };
  assert.equal(bad(() => undefined), ''); assert.match(bad((d) => { d.scenes.pop(); }), /3 or 4 steps/); assert.match(bad((d) => { (d.scenes[0] as {headline: string}).headline = 'Four jobs that wait\nuntil you close'; (d.scenes[0] as {keys: string[]}).keys = ['Four']; }), /says four, but there are 3/);
  assert.match(bad((d) => { (d.scenes[1] as {show: string}).show = 'map'; }), /other project/); assert.match(bad((d) => { (d.scenes[1] as {keys: string[]}).keys = ['never']; }), /not in its spoken line/); assert.match(bad((d) => { d.scenes[3] = orbit.scenes[1]; }), /paper reel is one/); assert.match(bad((d) => { (d.scenes[1] as {say: string}).say = 'It sends your bookings on WhatsApp after.'; }), /does not have working/);
});
test('ten reels in a row: no two neighbours look alike, and every plan can be written', () => {
  const db = openDb(':memory:'), plans: Plan[] = [], mix: string[] = [];
  for (let i = 0; i < 20; i++) { const project = i % 2 ? 'website' as const : 'orbit' as const, p = planFor(project, db); plans.push(p); mix.push(`${project} ${p.opening} ${p.second} ${p.paper}`); assert.notEqual(p.opening, p.second); if (i > 1) assert.equal(!!p.paper, i % 4 > 1); db.set(db.add({project, source: 'you', day: 'd'}).id, {plan: JSON.stringify(p)});
    if (project === 'orbit' && !p.paper) { const d = {...orbit, scenes: [EACH[p.opening], EACH[p.second!], EACH.chat]}, r = draftSchema.safeParse(d); assert.ok(r.success, JSON.stringify(r.error?.issues)); assert.deepEqual(problems('orbit', r.data), [], p.opening); } }
  for (const look of [plans.filter((p) => p.paper).map((p) => p.paper), plans.filter((p) => !p.paper).map((p) => p.world)]) { assert.equal(look.length, 10); for (let i = 0; i < 4; i++) assert.equal(new Set(look.slice(i, i + 7)).size, 7); } assert.equal(new Set(mix.slice(0, 10)).size, 10);
});
