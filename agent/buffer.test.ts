import assert from 'node:assert/strict';
import {existsSync, mkdtempSync, readFileSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {test} from 'node:test';
import {Agent} from './agent.ts';
import {BufferPoster} from './buffer.ts';
import {config, redact} from './config.ts';
import {openDb} from './db.ts';

const BACK = 'http://localhost:4600/buffer/callback';
type O = {create?: 'ok' | 'lost' | 'dead' | 'refused' | 'error' | 'slow'; channels?: object[]; prefix?: string; account?: object; list?: object; sse?: boolean; renew?: 'ok' | 'ended' | 'down'; busy?: boolean};
/** A stand-in for Buffer that behaves as its guide describes. */
const fake = (o: O = {}) => {
  const n: Record<string, number> = {}, posts: {id: string; text: string; status: string; externalLink?: string; error?: object; metrics?: object[]}[] = [], seen: {create?: Record<string, never>; put?: number; auth: string[]} = {auth: []}; let access = 0;
  const f = (async (input: string, init: RequestInit = {}) => {
    const u = String(input), h = init.headers as Record<string, string>, J = (x: object, status = 200, headers = {}) => new Response(JSON.stringify(x), {status, headers: {'content-type': 'application/json', ...headers}}), hit = (k: string) => { n[k] = (n[k] ?? 0) + 1; };
    if (u.endsWith('/reg')) { hit('reg'); return J({client_id: 'app1'}, 201); }
    if (u.endsWith('/token')) { const p = init.body as URLSearchParams; hit(p.get('grant_type')!); if (p.get('grant_type') === 'refresh_token') { if (o.renew === 'down') return J({}, 503); if (o.renew === 'ended') return J({error: 'invalid_grant'}, 400); if (p.get('refresh_token') !== `renew-${access}`) return J({error: 'invalid_grant'}, 400); } else assert.ok(p.get('code_verifier')); access++; return J({access_token: `secret-access-${access}`, refresh_token: `renew-${access}`, expires_in: 3600}); }
    if (u.startsWith('https://uploads.buffer.com/')) { hit('put'); assert.equal(h.authorization, undefined); seen.put = (init.body as Uint8Array).byteLength; return J({id: 'asset1', status: 'ready'}); }
    assert.equal(u, 'https://mcp.buffer.com/mcp'); const b = JSON.parse(String(init.body)) as {id?: number; method: string; params: {name: string; arguments: Record<string, never>}}; seen.auth.push(h.authorization);
    if (h.authorization !== `Bearer secret-access-${access}` && h.authorization !== 'Bearer mykey123') return J({}, 401);
    const ok = (result: object) => (o.sse ? new Response(`: hi\n\nevent: message\ndata: ${JSON.stringify({jsonrpc: '2.0', id: b.id, result})}\n\n`, {headers: {'content-type': 'text/event-stream'}}) : J({jsonrpc: '2.0', id: b.id, result}, 200, {'mcp-session-id': 's1'}));
    const out = (x: object) => ok({content: [{type: 'text', text: (o.prefix ?? '') + JSON.stringify(x)}]}), a = b.params?.arguments as Record<string, unknown>;
    if (b.method === 'initialize') return ok({protocolVersion: '2025-06-18'}); if (b.method.startsWith('notifications')) return new Response('', {status: 202}); hit(b.params.name); if (o.busy) return J({}, 429, {'retry-after': '7200'});
    if (b.params.name === 'get_account') return out(o.account ?? {account: {id: 'me', organizations: [{id: 'org1', name: 'Mine'}]}}); if (b.params.name === 'list_channels') return out(o.list ?? {channels: o.channels ?? [{id: 'c1', service: 'instagram', name: 'shop'}, {id: 'c2', service: 'twitter', name: 'x'}]});
    if (b.params.name === 'upload_asset') return out({asset: {id: 'asset1'}, upload: {url: 'https://uploads.buffer.com/put/abc?sig=1', evil: 'https://evil.example/put'}});
    if (b.params.name === 'create_post') { seen.create = a as never; if (o.create === 'dead') throw new Error('socket closed'); if (o.create === 'refused') return ok({isError: true, content: [{type: 'text', text: 'Daily limit reached'}]}); const later = a.mode === 'customScheduled'; if (later) assert.ok(Date.parse(String(a.dueAt))); posts.push({id: `p${posts.length + 1}`, text: String(a.text), status: later ? 'scheduled' : 'sending'}); if (o.create === 'lost') { if (!later) posts[0].status = 'sent'; throw new Error('socket closed'); } return out({post: posts.at(-1)}); }
    if (b.params.name === 'delete_post') { const i = posts.findIndex((p) => p.id === a.postId); if (i < 0 || posts[i].status !== 'scheduled') return ok({isError: true, content: [{type: 'text', text: 'Cannot delete'}]}); posts.splice(i, 1); return out({deleted: true}); }
    if (b.params.name === 'get_post') { const p = posts[0]; if (o.create === 'error') return out({post: {...p, status: 'error', error: {message: 'Wrong shape'}}}); if (o.create !== 'slow') { p.status = 'sent'; p.externalLink = 'https://www.instagram.com/reel/R1/'; } return out({post: p}); }
    if (b.params.name === 'list_posts') return out({posts: posts.map((p) => ({...p, metrics: [{type: 'views', value: 50}, {type: 'reach', value: 0}, {type: 'averageTimeWatched', value: 4.5}]}))}); throw new Error(`unexpected ${b.params.name}`);
  }) as unknown as typeof fetch;
  return {f, n, seen, posts, o};
};
const video = join(mkdtempSync(join(tmpdir(), 'buf-')), 'v.mp4'); writeFileSync(video, 'video');
const login = async (o: O = {}) => { const s = fake(o), file = join(mkdtempSync(join(tmpdir(), 'buf-')), '.env.buffer'), b = new BufferPoster(file, s.f, async () => undefined), go = new URL(await b.begin(BACK)); await b.finish(new URLSearchParams({code: 'c', state: go.searchParams.get('state')!})); return {...s, b, file, go}; };
const reel = async (o: O = {}, auto = false) => {
  const s = await login(o), db = openDb(':memory:'), said: string[] = [], cfg = {...config, publishing: false, perDay: 2}, tg = {say: async (t: string) => { said.push(t); return {message_id: 1}; }, video: async () => ({message_id: 1}), answer: async () => undefined, clearButtons: async () => undefined};
  const agent = new Agent({cfg, db, tg: tg as never, ig: null, claude: async () => '', render: async () => video, frames: async () => ({dir: '', spoken: ''}), work: '.', wait: async () => undefined}); agent.connect(s.b); if (!auto) agent.setAuto(false);
  db.add({project: 'orbit', source: 'you', day: '2026-12-23'}); db.set(1, {status: 'waiting', caption: 'Hello #a', video}); const press = (a = 'now') => agent.handle({kind: 'button', id: 'q', data: `${a}:1:0`, message: 1}); return {...s, agent, db, said, press};
};

test('logs in without a key, and keeps the login on this computer only', async () => {
  const s = await login(); assert.equal(s.go.origin + s.go.pathname, 'https://auth.buffer.com/auth'); assert.equal(s.go.searchParams.get('redirect_uri'), BACK); assert.equal(s.go.searchParams.get('code_challenge_method'), 'S256'); assert.ok(s.b.ready()); assert.equal(s.b.view().name, 'shop');
  assert.ok(!JSON.stringify(s.b.view()).includes('secret')); assert.ok(!redact('x secret-access-1 renew-1').includes('secret-access-1')); assert.ok(new BufferPoster(s.file, s.f).ready()); s.b.forget(); assert.ok(!existsSync(s.file)); assert.ok(!s.b.ready());
});
test('refuses a login that was not started here, or was not allowed', async () => {
  const s = fake(), b = new BufferPoster(join(tmpdir(), 'none.buffer'), s.f); await assert.rejects(b.finish(new URLSearchParams({code: 'c', state: 'x'})), /not started here/); const st = new URL(await b.begin(BACK)).searchParams.get('state')!;
  await assert.rejects(b.finish(new URLSearchParams({code: 'c', state: 'wrong'})), /not started here/); await assert.rejects(b.finish(new URLSearchParams({error: 'access_denied', state: st})), /did not allow/); assert.equal(s.n.authorization_code, undefined);
});
test('asks which account when there are several, and says so when there are none', async () => {
  const many = await login({channels: [{id: 'a', service: 'instagram', name: 'one'}, {id: 'b', service: 'instagram', name: 'two'}]}); assert.ok(!many.b.ready()); assert.equal(many.b.view().options.length, 2); await many.b.pick('b'); assert.equal(many.b.view().name, 'two'); await assert.rejects(many.b.pick('zzz'));
  const none = await login({channels: []}); assert.ok(!none.b.ready()); assert.match(none.b.problem!, /no Instagram/i); const off = await login({channels: [{id: 'a', service: 'instagram', name: 'one', isDisconnected: true}]}); assert.ok(!off.b.ready());
});
test('posts once through Buffer after a yes, as a reel with the AI label, and saves the link', async () => {
  for (const sse of [false, true]) { const s = await reel({sse}); await s.agent.publishDue(); assert.equal(s.n.create_post, undefined); await s.press(); await s.press(); await Promise.all([s.agent.publishDue(), s.agent.publishDue()]); await s.agent.publishDue();
    assert.equal(s.n.create_post, 1); assert.equal(s.seen.put, 5); const c = s.seen.create as unknown as {mode: string; text: string; metadata: object; assets: object[]}; assert.equal(c.mode, 'shareNow'); assert.equal(c.text, 'Hello #a'); assert.deepEqual(c.metadata, {instagram: {type: 'reel', shouldShareToFeed: true, isAiGenerated: true}});
    const p = s.db.get(1)!; assert.equal(p.status, 'published'); assert.equal(p.permalink, 'https://www.instagram.com/reel/R1/'); assert.ok((s.n.upload_asset ?? 0) + s.n.create_post + s.n.get_post + (s.n.list_posts ?? 0) <= 5); }
});
test('a lost answer is looked up, never sent again', async () => { const s = await reel({create: 'lost'}); await s.press(); await s.agent.publishDue(); await s.agent.publishDue(); assert.equal(s.n.create_post, 1); assert.equal(s.db.get(1)!.status, 'published'); });
test('if it cannot tell, it asks you and does not send again', async () => { for (const create of ['dead', 'slow'] as const) { const s = await reel({create}); await s.press(); await s.agent.publishDue(); await s.press(); await s.agent.publishDue(); assert.equal(s.n.create_post, 1); assert.equal(s.db.get(1)!.status, 'check'); } });
test('a clear refusal goes back to you with the reason', async () => { for (const [create, m] of [['refused', /Daily limit/], ['error', /Wrong shape/]] as const) { const s = await reel({create}); await s.press(); await s.agent.publishDue(); const p = s.db.get(1)!; assert.equal(p.status, 'waiting'); assert.match(p.error!, m); } });
test('no requests left: nothing is posted, and it says when to try again', async () => { const s = await reel(); s.o.busy = true; await s.press(); await s.agent.publishDue(); assert.equal(s.db.get(1)!.status, 'waiting'); assert.match(s.db.get(1)!.error!, /2 hours/); });
test('renews the login once at a time, and saves each new one', async () => {
  const s = await login(); s.b.s.expires = 0; await Promise.all([s.b.numbers(['p1']), s.b.numbers(['p1']), s.b.numbers(['p1'])]); assert.equal(s.n.refresh_token, 1); assert.equal(JSON.parse(readFileSync(s.file, 'utf8')).refresh, 'renew-2');
  s.o.renew = 'down'; s.b.s.expires = 0; await assert.rejects(s.b.numbers(['p1']), /just now/); assert.ok(s.b.loggedIn()); s.o.renew = 'ended'; await assert.rejects(s.b.numbers(['p1']), /Connect again/); assert.ok(!s.b.loggedIn()); assert.match(s.b.problem!, /Connect again/);
});
test('a key works too, and a wrong one changes nothing', async () => { const s = fake(), file = join(mkdtempSync(join(tmpdir(), 'buf-')), '.env.buffer'), b = new BufferPoster(file, s.f); await assert.rejects(b.useKey('wrongkey'), /does not accept/); assert.ok(!b.loggedIn()); await b.useKey('mykey123'); assert.ok(b.ready()); });
test('a number Buffer may not know is never shown as 0', async () => { const s = await reel(); await s.press(); await s.agent.publishDue(); await s.agent.learn(); const m = s.db.metrics(1)!; assert.equal(m.views, 50); assert.equal(m.reach, null); assert.equal(m.saved, null); assert.equal(m.ig_reels_avg_watch_time, 4500); assert.equal(s.n.list_posts, 1); });
test('disconnecting stops posting, and approved reels wait again', async () => { const s = await reel(); await s.press(); s.agent.connect(null); await s.agent.publishDue(); assert.equal(s.n.create_post, undefined); assert.equal(s.db.get(1)!.status, 'waiting'); });
test('many reels a day: each gets its own time, in the daytime, and unmade ones do not pile up', async () => {
  const s = await reel(), t = new Date('2026-12-23T08:00:00'); s.agent.d.now = () => t; assert.match(s.agent.setPerDay(26), /1 to 25/); assert.match(s.agent.setPerDay(25), /25 reels/); s.agent.setMakeAt('07:00'); s.agent.plan(); assert.equal(s.db.by('queued').length, 24);
  const at: number[] = []; for (const p of s.db.by('queued')) { const x = s.agent.slot(); at.push(x); s.db.set(p.id, {status: 'approved', post_at: x}); } const d = at.map((x) => new Date(x)); assert.equal(d[0].getHours(), 9); assert.ok(d.every((x) => x.getDate() === 23 && x.getHours() >= 9 && x.getHours() <= 21)); at.sort((a, b) => a - b); assert.ok(at.every((x, i) => !i || x - at[i - 1] >= 25 * 60_000));
  for (const p of s.db.by('approved')) s.db.set(p.id, {status: 'queued'}); t.setDate(24); s.agent.plan(); assert.equal(s.db.by('queued').length, 25);
});
test('a trial goes out as a trial only when you chose it, and the login asks for results', async () => {
  const s = await reel(); assert.ok(s.agent.trial()); assert.ok(s.go.searchParams.get('scope')!.includes('insights:read')); await s.press('trial'); await s.agent.publishDue(); assert.equal((s.seen.create as unknown as {metadata: {instagram: Record<string, unknown>}}).metadata.instagram.trialReelGraduationStrategy, 'automatic'); assert.equal(s.db.get(1)!.trial, 1); assert.ok(s.db.get(1)!.live_at);
  const n = await reel(); await n.press('now'); await n.agent.publishDue(); assert.equal((n.seen.create as unknown as {metadata: {instagram: object}}).metadata.instagram.hasOwnProperty('trialReelGraduationStrategy'), false); n.agent.setTrial(false); assert.ok(!n.agent.trial());
});
test('if a trial is refused it is not posted to everyone instead', async () => { const s = await reel({create: 'refused'}); await s.press('trial'); await s.agent.publishDue(); await s.agent.publishDue(); assert.equal(s.n.create_post, 1); assert.equal(s.db.get(1)!.status, 'waiting'); assert.match(s.db.get(1)!.error!, /Post to everyone/); });

/** Three finished reels, posting by itself, at 08:00. */
const hands = async (o: O = {}) => { const s = await reel(o, true), t = {at: new Date('2026-12-23T08:00:00')}; s.agent.d.now = () => t.at; s.agent.setPerDay(10); for (const id of [1, 2, 3]) { if (id > 1) s.db.add({project: 'orbit', source: 'schedule', day: '2026-12-23'}); s.db.set(id, {status: 'approved', caption: `Reel ${id}`, video, post_at: s.agent.slot(), trial: 1}); } return {...s, t}; };
test('10 a day have 10 separate times from 9 in the morning to 9 at night', async () => { const s = await hands(); assert.equal(s.agent.times().length, 10); assert.equal(s.agent.times()[0], 540); assert.equal(s.agent.times()[9], 1260); assert.equal(new Set([1, 2, 3].map((i) => s.db.get(i)!.post_at)).size, 3); });
test('posts by itself: gives each reel to Buffer once with its time, and sees that it went live', async () => {
  const s = await hands(); for (let i = 0; i < 5; i++) await s.agent.publishDue(); assert.equal(s.n.create_post, 3); assert.equal(s.db.by('scheduled').length, 3); assert.equal((s.seen.create as unknown as {mode: string; dueAt: string}).dueAt, new Date(s.db.get(3)!.post_at!).toISOString());
  s.t.at = new Date('2026-12-23T12:30:00'); for (const p of s.posts) p.status = 'sent'; await s.agent.publishDue(); assert.equal(s.db.by('published').length, 3); assert.equal(s.db.get(1)!.live_at, s.db.get(1)!.post_at); assert.equal(s.n.create_post, 3); assert.ok(s.n.list_posts <= 1);
});
test('a lost answer while scheduling never makes a second post', async () => { const s = await hands({create: 'lost'}); for (const id of [2, 3]) s.db.set(id, {status: 'failed'}); for (let i = 0; i < 3; i++) await s.agent.publishDue(); assert.equal(s.n.create_post, 1); assert.equal(s.db.get(1)!.status, 'scheduled'); });
test('pause and Ask me first take scheduled reels back from Buffer', async () => {
  for (const how of ['pause', 'ask']) { const s = await hands(); for (let i = 0; i < 3; i++) await s.agent.publishDue(); assert.equal(s.posts.length, 3); if (how === 'pause') await s.agent.handle({kind: 'text', text: '/pause', message: 1} as never); else await s.agent.setAuto(false); assert.equal(s.posts.length, 0); await s.agent.publishDue(); assert.equal(s.posts.length, 0); assert.equal(s.db.by(how === 'pause' ? 'approved' : 'waiting').length, 3); }
});
test('after a long pause, overdue reels get new times instead of going out together', async () => { const s = await hands(); s.t.at = new Date('2026-12-23T20:00:00'); await s.agent.publishDue(); assert.equal(s.n.create_post, undefined); const at = [1, 2, 3].map((i) => s.db.get(i)!.post_at!); assert.equal(new Set(at).size, 3); assert.ok(at.every((x) => x > s.t.at.getTime())); });
test('stops by itself after 3 failures in a row, and tells you', async () => { const s = await hands({create: 'refused'}); for (let i = 0; i < 6; i++) await s.agent.publishDue(); assert.equal(s.n.create_post, 3); assert.equal(s.agent.auto('orbit'), false); assert.ok(s.db.by('waiting').length); assert.ok(s.said.some((x) => /3 times in a row/.test(x))); });
test('an Instagram added to Buffer after the login is found by itself', async () => {
  const s = await login({channels: []}); assert.match(s.b.problem!, /"Mine".*no accounts/); assert.equal(await s.b.look(), false); s.o.channels = [{id: 'c1', service: 'instagram', name: 'shop'}]; assert.equal(await s.b.look(Date.now() + 5000), false); assert.equal(await s.b.look(Date.now() + 40_000), true); assert.equal(s.b.view().name, 'shop'); const n = s.n.list_channels; await s.b.look(Date.now() + 90_000); assert.equal(s.n.list_channels, n);
});
test('says what Buffer lists instead, and never blames Instagram for an answer it cannot read', async () => {
  const x = await login({channels: [{id: 'c2', service: 'facebook', name: 'My page'}]}); assert.match(x.b.problem!, /only facebook \(My page\)/);
  const odd = await login({account: {hello: 'secret-name'}}); assert.match(odd.b.problem!, /could not read/); assert.ok(!odd.b.problem!.includes('secret-name'));
});
test('reads other forms of the answer', async () => {
  for (const o of [{prefix: 'Here are your channels:\n'}, {account: {organizations: {items: [{id: 'org1', name: 'Mine'}]}}}, {account: {currentOrganization: {id: 'org1'}}}, {account: {organizationId: 'org1'}}, {list: {items: [{channelId: 'c1', serviceName: 'Instagram', username: '@shop'}]}}, {list: [{id: 'c1', type: 'business', descriptor: 'Instagram Business', name: 'shop'}]}] as O[]) { const s = await login(o); assert.ok(s.b.ready(), JSON.stringify([o, s.b.problem])); assert.equal(s.b.view().name, 'shop'); }
});
