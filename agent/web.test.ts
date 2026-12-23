import assert from 'node:assert/strict';
import {mkdtempSync, writeFileSync} from 'node:fs';
import {request} from 'node:http';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {test} from 'node:test';
import {Agent} from './agent.ts';
import {type Config, config} from './config.ts';
import {openDb} from './db.ts';
import {Desk, startPage} from './web.ts';

const start = async () => {
  const video = join(mkdtempSync(join(tmpdir(), 'page-')), 'v.mp4'); writeFileSync(video, '0123456789');
  const cfg: Config = {...config, publishing: false, maxRemakes: 2, maxPerDay: 4}, db = openDb(':memory:'), desk = new Desk(null), agent = new Agent({cfg, db, tg: desk, ig: null, claude: async () => '', frames: async () => ({dir: '', spoken: ''}), render: async () => video, work: '.'});
  db.add({project: 'orbit', source: 'schedule', day: '2026-12-22'}); db.set(1, {status: 'waiting', video, caption: 'Hello', draft: '{"scenes":[],"brief":{}}'}); const page = await startPage({agent, desk, db, cfg, port: 0});
  // node:http, because fetch does not let a test fake the Host header
  const call = (path: string, o: {method?: string; headers?: Record<string, string>; body?: object} = {}) => new Promise<{status: number; text: string}>((ok, no) => { const r = request(`${page.url.replace('localhost', '127.0.0.1')}${path}`, {method: o.method ?? 'GET', headers: {host: page.url.slice(7), 'content-type': 'application/json', ...o.headers}}, (x) => { let t = ''; x.on('data', (d) => { t += d; }); x.on('end', () => ok({status: x.statusCode!, text: t})); }); r.on('error', no); r.end(o.body ? JSON.stringify(o.body) : undefined); });
  return {db, page, call, act: (body: object, headers: Record<string, string> = {'x-key': page.key}) => call('/act', {method: 'POST', headers, body})};
};
test('the page approves, hands over the caption and marks it posted', async () => {
  const s = await start(); try {
    assert.equal((await s.act({button: 'now:1:0'})).status, 200); assert.equal(s.db.get(1)!.status, 'handed'); assert.ok((await s.call('/state')).text.includes('posted:1:0'));
    await s.act({button: 'posted:1:0'}); assert.equal(s.db.get(1)!.status, 'posted'); assert.equal((await s.call('/video/1', {headers: {range: 'bytes=2-4'}})).text, '234');
  } finally { s.page.close(); }
});
test('another website or program cannot approve a post', async () => {
  const s = await start(); try {
    assert.equal((await s.act({button: 'now:1:0'}, {})).status, 403); assert.equal((await s.act({button: 'now:1:0'}, {'x-key': s.page.key, origin: 'https://evil.example'})).status, 403);
    assert.equal((await s.call('/', {headers: {host: 'evil.example'}})).status, 403); assert.equal((await s.call('/video/../../.env')).status, 404); assert.equal(s.db.get(1)!.status, 'waiting');
  } finally { s.page.close(); }
});
test('a typed change remakes the reel, up to the limit', async () => {
  const s = await start(); try { await s.act({change: {id: 1, text: 'Use a salon'}}); const p = s.db.get(1)!; assert.equal(p.status, 'queued'); assert.equal(p.remakes, 1); assert.ok(p.note!.includes('Use a salon')); } finally { s.page.close(); }
});
test('the popup page opens, and the start time can be changed', async () => {
  const s = await start(); try { assert.match((await s.call('/watch/1')).text, /Jarvis/); await s.act({time: '17:45'}); assert.equal(JSON.parse((await s.call('/state')).text).makeAt, '17:45'); assert.equal((await s.call('/still/1/999')).status, 404); } finally { s.page.close(); }
});
test('the caption can be edited until the reel is approved, for the version on screen only', async () => {
  const s = await start(), save = async (text: string, version = 0) => JSON.parse((await s.act({caption: {id: 1, version, text}})).text).message as string; try {
    assert.equal(await save('Mine #a'), 'Caption saved.'); assert.equal(s.db.get(1)!.caption, 'Mine #a'); await save('Old', 3); await save('  '); await save('x'.repeat(2201)); await save('#a '.repeat(31)); assert.equal(s.db.get(1)!.caption, 'Mine #a');
    await s.act({button: 'now:1:0'}); await save('Late'); assert.equal(s.db.get(1)!.caption, 'Mine #a');
  } finally { s.page.close(); }
});
test('the page loads only its own files, and never shows a made-up number', async () => {
  const s = await start(); try { for (const f of ['/app.js', '/style.css', '/font.woff2', '/cohorts', '/cohorts.js', '/cohorts.css', '/group.js', '/rounded.js', '/three.module.js', '/three.core.js']) assert.equal((await s.call(f)).status, 200); assert.equal((await s.call('/agent/config.ts')).status, 404); const p = JSON.parse((await s.call('/state')).text).posts[0]; assert.equal(p.results, null); } finally { s.page.close(); }
});
test('the cohort page has no made-up numbers, and other websites cannot read it', async () => {
  const s = await start(); try { const d = JSON.parse((await s.call('/cohorts.json')).text); assert.deepEqual(d.reels, []); assert.equal(d.goal.views, null); assert.equal(d.need, 1); assert.ok(d.today.every((x: {state: string}) => x.state === 'free')); assert.equal((await s.call('/cohorts.json', {headers: {host: 'evil.example'}})).status, 403); } finally { s.page.close(); }
});
