/** The approval page: http://localhost:4600, on this computer only. Does everything Telegram can, with no account. */
import {randomBytes} from 'node:crypto';
import {createReadStream, existsSync, readdirSync, readFileSync, statSync} from 'node:fs';
import {createServer, type ServerResponse} from 'node:http';
import {join, resolve} from 'node:path';
import {allLines, type Reel} from '../video/daily/spec.ts';
import {type Agent, dayOf} from './agent.ts';
import type {BufferPoster} from './buffer.ts';
import {cohortPage} from './cohorts.ts';
import {type Config, redact} from './config.ts';
import type {Db, Post} from './db.ts';
import type {Plan} from './growth.ts';
import type {Button, Telegram} from './telegram.ts';

type Out = Pick<Telegram, 'say' | 'video' | 'answer' | 'clearButtons'>;
/** Where the agent's messages go: the page always, and Telegram too if it is set up. */
export class Desk implements Out {
  log: {at: number; text: string}[] = []; watched = 0; toast = ''; tg: Out | null; n = 0;
  constructor(tg: Out | null) { this.tg = tg; }
  say = async (text: string, rows?: Button[][]) => {
    if (!/^Reel \d+\n\nFor:/.test(text)) this.log = [{at: Date.now(), text: text.slice(0, 1500)}, ...this.log].slice(0, 20);
    return (await this.tg?.say(text, rows).catch((e) => { console.error((e as Error).message); return null; })) ?? {message_id: --this.n};
  };
  video = async (path: string, caption: string, rows?: Button[][]) => (await this.tg?.video(path, caption, rows).catch((e) => { console.error((e as Error).message); return null; })) ?? {message_id: --this.n};
  answer = async (id: string, text = '') => { if (id === 'page') { this.toast = text; return undefined; } return this.tg?.answer(id, text); };
  clearButtons = async (message: number) => (message > 0 ? this.tg?.clearButtons(message) : undefined);
}
const parse = (s: string | null) => { try { return s ? (JSON.parse(s) as {scenes: Reel['scenes']; brief: Record<string, string>}) : null; } catch { return null; } };
const parsePlan = (s: string | null) => { try { return s ? (JSON.parse(s) as Plan) : null; } catch { return null; } };
export const viewOf = (p: Post, cfg: Config, direct: boolean, results: Record<string, number | null> | null = null, slot = cfg.postAt, trial = false) => {
  const d = parse(p.draft), b = (text: string, a: string) => ({text, data: `${a}:${p.id}:${p.remakes}`});
  const buttons = p.status === 'waiting' ? [...(direct ? (trial ? [b('Approve as a trial', 'trial'), b(`Trial at ${slot}`, 'tslot'), b('Post to everyone', 'now')] : [b('Approve and post', 'now'), b(`Post at ${slot}`, 'slot')]) : [b('Approve', 'now')]), b('Remake', 'remake'), b('Drop', 'drop')] : p.status === 'approved' || p.status === 'scheduled' ? [b('Stop this post', 'drop')] : p.status === 'handed' ? [b('I have posted it', 'posted')] : [];
  return {id: p.id, project: p.project, status: p.status, day: p.day, idea: p.idea, caption: p.caption, scores: p.scores, version: p.remakes, postAt: p.post_at, link: p.permalink, error: ['rejected', 'failed', 'check', 'waiting'].includes(p.status) ? p.error : null,
    hasVideo: !!p.video && p.status !== 'queued' && p.status !== 'making', canChange: p.status === 'waiting', results, trial: !!p.trial, liveAt: p.live_at, plan: parsePlan(p.plan), brief: d?.brief ?? null, voice: d && p.status !== 'queued' && p.status !== 'making' ? allLines({project: p.project, scenes: d.scenes}).flat() : [], buttons};
};
/** The only files the page may load. */
const UI: Record<string, [string, string]> = {'/app.js': ['agent/ui/app.js', 'text/javascript; charset=utf-8'], '/style.css': ['agent/ui/style.css', 'text/css; charset=utf-8'], '/cohorts': ['agent/ui/cohorts.html', 'text/html; charset=utf-8'], '/cohorts.js': ['agent/ui/cohorts.js', 'text/javascript; charset=utf-8'], '/group.js': ['agent/ui/group.js', 'text/javascript; charset=utf-8'], '/cohorts.css': ['agent/ui/cohorts.css', 'text/css; charset=utf-8'], '/three.module.js': ['node_modules/three/build/three.module.js', 'text/javascript; charset=utf-8'], '/three.core.js': ['node_modules/three/build/three.core.js', 'text/javascript; charset=utf-8'], '/font.woff2': ['designs/fonts/hanken.woff2', 'font/woff2']};
const CSP = "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";
const send = (res: ServerResponse, code: number, type: string, body: string | Buffer) => { res.writeHead(code, {'content-type': type, 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'x-frame-options': 'DENY', 'referrer-policy': 'no-referrer', 'content-security-policy': CSP}); res.end(body); };

export const startPage = (o: {agent: Agent; desk: Desk; db: Db; cfg: Config; port: number; buffer?: BufferPoster}) => {
  const {agent, desk, db, cfg} = o, key = randomBytes(24).toString('hex'), boot = randomBytes(6).toString('hex'), direct = () => cfg.publishing && !!agent.d.ig, buffer = o.buffer;
  const stills = (id: number | string) => { const dir = resolve('data/posts', String(id), 'frames'); return existsSync(dir) ? readdirSync(dir).filter((x) => /\.jpe?g$/.test(x)).sort().map((x) => join(dir, x)) : []; };
  const server = createServer(async (req, res) => {
    try {
      // Only this computer, only this page. Another website open in the browser must not be able to approve a post.
      const port = (server.address() as {port: number}).port, hosts = [`localhost:${port}`, `127.0.0.1:${port}`], origin = req.headers.origin;
      if (!hosts.includes(req.headers.host ?? '') || (origin && !hosts.some((h) => origin === `http://${h}`))) return send(res, 403, 'text/plain', 'Not allowed');
      const url = new URL(req.url ?? '/', 'http://x'), path = url.pathname;
      if (req.method === 'GET' && (path === '/' || /^\/watch(\/\d+)?$/.test(path))) return send(res, 200, 'text/html; charset=utf-8', readFileSync(resolve('agent/ui/index.html'), 'utf8').replace('__KEY__', key));
      if (req.method === 'GET' && UI[path]) return send(res, 200, UI[path][1], readFileSync(resolve(UI[path][0])));
      if (req.method === 'GET' && path === '/rounded.js') return send(res, 200, 'text/javascript; charset=utf-8', readFileSync(resolve('node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js'), 'utf8').replace("'three'", "'/three.module.js'"));
      if (req.method === 'GET' && path === '/cohorts.json') return send(res, 200, 'application/json', JSON.stringify({...cohortPage(agent, db), name: buffer && agent.d.ig === buffer ? buffer.view().name : null, results: buffer && agent.d.ig === buffer ? buffer.view().results : true}));
      if (req.method === 'GET' && path === '/state') { if (url.searchParams.has('watch')) { desk.watched = Date.now(); void buffer?.look().then((found) => { if (found && !agent.d.ig) agent.connect(buffer); }).catch((e) => console.error(redact((e as Error).message))); } const last = db.latest(30), ids = new Set(last.map((p) => p.id)), posts = [...last, ...db.by('queued', 'waiting', 'approved', 'scheduled', 'publishing', 'handed', 'check').filter((p) => !ids.has(p.id)).reverse()], slot = agent.slotText(), now = agent.now(), L = agent.live, dr = L && L.stage !== 'write' ? parse(db.get(L.id)?.draft ?? null) : null; return send(res, 200, 'application/json', JSON.stringify({boot, now: now.getTime(), startedToday: db.kv('planned') === dayOf(now), today: db.onDay(dayOf(now)).length, trial: agent.trial(), canTrial: !!agent.d.ig?.trials, growth: agent.growth(), max: agent.max(), perDay: agent.perDay(), took: Number(db.kv('took') ?? 0) || null, buffer: buffer ? {...buffer.view(), on: agent.d.ig === buffer} : null, postAt: cfg.postAt, marks: agent.marks, stills: L ? stills(L.id).length : 0, lines: dr ? allLines({project: L!.project, scenes: dr.scenes}).flat().map((l) => ({who: l.who, text: l.text})) : [], paused: agent.paused(), makeAt: agent.makeAt(), live: agent.live, direct: direct(), daily: cfg.daily, auto: agent.auto('orbit') || agent.auto('website'), canAuto: !!agent.d.ig?.schedule, times: agent.times(), resting: Date.now() < agent.rest ? agent.rest : null, log: desk.log, posts: posts.map((p) => viewOf(p, cfg, direct(), p.media_id ? db.metrics(p.id) : null, slot, agent.trial()))})); }
      const st = /^\/still\/(\d+)\/(\d+)$/.exec(path);
      if (req.method === 'GET' && st) { const f = stills(st[1])[Number(st[2])]; return f ? send(res, 200, 'image/jpeg', readFileSync(f)) : send(res, 404, 'text/plain', 'No picture'); }
      const v = /^\/video\/(\d+)$/.exec(path);
      if (req.method === 'GET' && v) {
        const file = db.get(Number(v[1]))?.video; if (!file) return send(res, 404, 'text/plain', 'No video'); const size = statSync(file).size, r = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? ''), a = r ? Number(r[1]) : 0, z = r?.[2] ? Math.min(Number(r[2]), size - 1) : size - 1;
        if (a > z) { res.writeHead(416, {'content-range': `bytes */${size}`}); return void res.end(); }
        res.writeHead(r ? 206 : 200, {'content-type': 'video/mp4', 'accept-ranges': 'bytes', 'content-length': z - a + 1, 'cache-control': 'no-store', 'cross-origin-resource-policy': 'same-origin', ...(r ? {'content-range': `bytes ${a}-${z}/${size}`} : {})}); return void createReadStream(file, {start: a, end: z}).on('error', () => res.destroy()).pipe(res);
      }
      if (req.method === 'GET' && path === '/buffer/callback' && buffer) {
        try { await buffer.finish(url.searchParams); if (buffer.ready()) agent.connect(buffer); } catch (e) { buffer.problem = redact((e as Error).message); }
        res.writeHead(302, {location: '/#instagram', 'cache-control': 'no-store', 'referrer-policy': 'no-referrer'}); return void res.end();
      }
      if (req.method === 'POST' && path === '/act') {
        if (req.headers['x-key'] !== key) return send(res, 403, 'text/plain', 'Reload the page');
        let body = ''; for await (const c of req) { body += c; if (body.length > 12_000) return send(res, 413, 'text/plain', 'Too long'); }
        const j = JSON.parse(body) as {auto?: boolean; trial?: boolean; perDay?: number; buffer?: 'login' | 'check' | 'forget'; key?: string; channel?: string; button?: string; text?: string; time?: string; change?: {id: number; text: string}; caption?: {id: number; version: number; text: string}}, before = desk.log[0]; desk.toast = ''; let go = '';
        if (typeof j.button === 'string') await agent.handle({kind: 'button', id: 'page', data: j.button, message: 0});
        else if (j.change && typeof j.change.text === 'string' && j.change.text.trim()) await agent.change(Number(j.change.id), j.change.text.trim().slice(0, 1000));
        else if (j.caption && typeof j.caption.text === 'string') desk.toast = agent.editCaption(Number(j.caption.id), Number(j.caption.version), j.caption.text);
        else if (typeof j.text === 'string' && /^\/(make (orbit|website)|pause|resume)$/.test(j.text)) await agent.handle({kind: 'text', text: j.text, replyTo: null});
        else if (typeof j.auto === 'boolean') desk.toast = await agent.setAuto(j.auto);
        else if (typeof j.trial === 'boolean') desk.toast = agent.setTrial(j.trial);
        else if (typeof j.perDay === 'number') desk.toast = agent.setPerDay(j.perDay);
        else if (buffer && (j.buffer || typeof j.key === 'string' || typeof j.channel === 'string')) try {
          if (agent.live?.stage === 'post') throw new Error('A reel is being posted right now. Try again when it is done.');
          if (j.buffer === 'login') { const port = (server.address() as {port: number}).port; go = await buffer.begin(`http://localhost:${port}/buffer/callback`); desk.toast = 'Opening Buffer'; }
          else if (j.buffer === 'forget') { const left = agent.d.ig === buffer ? await agent.takeBack() : 0; if (agent.d.ig === buffer) agent.connect(null); buffer.forget(); desk.toast = left ? `Disconnected. ${left} scheduled reels are still in Buffer. Remove them there.` : 'Disconnected. Approved reels now wait for you.'; }
          else { if (typeof j.key === 'string') await buffer.useKey(j.key.trim().slice(0, 500)); else await buffer.pick(j.channel); if (buffer.ready() && !buffer.problem) { agent.connect(buffer); desk.toast = `Connected to @${buffer.view().name}.`; } else desk.toast = buffer.problem ?? 'Choose the account to post to.'; }
        } catch (e) { desk.toast = redact((e as Error).message); }
        else if (typeof j.time === 'string') desk.toast = agent.setMakeAt(j.time);
        else return send(res, 400, 'text/plain', 'Unknown request');
        return send(res, 200, 'application/json', JSON.stringify({message: desk.toast || (desk.log[0] !== before ? desk.log[0].text : ''), go}));
      }
      send(res, 404, 'text/plain', 'Not found');
    } catch (e) { console.error(`page: ${(e as Error).message}`); if (!res.headersSent) send(res, 500, 'text/plain', 'Something went wrong'); else res.destroy(); }
  });
  return new Promise<{url: string; key: string; close: () => void}>((ok, no) => { server.once('error', no); server.listen(o.port, '127.0.0.1', () => ok({url: `http://localhost:${(server.address() as {port: number}).port}`, key, close: () => server.close()})); });
};
