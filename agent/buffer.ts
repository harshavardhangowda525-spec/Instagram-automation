/**
 * Posts through Buffer (buffer.com), which uses Instagram's official API. You log in once in the browser: no keys.
 * Log in → upload the file → create the post → wait until Buffer says it was sent.
 * Buffer's free plan allows 1,000 requests in 30 days, so this asks as rarely as it can.
 */
import {createHash, randomBytes} from 'node:crypto';
import {existsSync, readFileSync, renameSync, rmSync, writeFileSync} from 'node:fs';
import {redact, secrets} from './config.ts';
import {IgError, type Poster, Refused, type State} from './instagram.ts';

const MCP = 'https://mcp.buffer.com/mcp', AUTH = 'https://auth.buffer.com', SCOPE = 'account:read posts:read posts:write assets:read assets:write insights:read offline_access', MAX = 100 * 1024 * 1024;
export type Channel = {id: string; name: string; org: string; problem: string | null};
type Saved = {client?: string; redirect?: string; access?: string; expires?: number; refresh?: string; key?: string; scope?: string; channel?: Channel};
type Json = Record<string, unknown>;
/** Buffer refused the call, so it did nothing. */
class ToolError extends IgError {}
const walk = function* (x: unknown): Generator<Json> { if (Array.isArray(x)) for (const v of x) yield* walk(v); else if (x && typeof x === 'object') { yield x as Json; for (const v of Object.values(x)) yield* walk(v); } };
const objects = (x: unknown, ...keys: string[]) => [...walk(x)].filter((o) => keys.every((k) => typeof o[k] === 'string'));
const idOf = (o: Json) => [o.id, o._id, o.channelId, o.organizationId].find((x): x is string => typeof x === 'string' && !!x) ?? null;
/** Only the names of the fields, never what is in them. */
const shape = (x: unknown, deep = 0): string => (Array.isArray(x) ? `[${x.length ? shape(x[0], deep + 1) : ''}]` : x && typeof x === 'object' ? (deep > 5 ? '{}' : `{${Object.entries(x).map(([k, v]) => `${k}:${shape(v, deep + 1)}`).join(',')}}`) : typeof x);
/** Some servers put words before or after the JSON. */
const parsed = (t: string): unknown => { for (const x of [t, ...['{', '['].map((a) => (t.includes(a) ? t.slice(t.indexOf(a), t.lastIndexOf(a === '{' ? '}' : ']') + 1) : ''))]) try { const j = JSON.parse(x) as unknown; if (j && typeof j === 'object') return j; } catch { /* try the next */ } return {text: t}; };
const text = (x: unknown, key: string) => { for (const o of walk(x)) if (typeof o[key] === 'string' && o[key]) return o[key] as string; return null; };
const url64 = (b: Buffer) => b.toString('base64url');

export class BufferPoster implements Poster {
  file: string; f: typeof fetch; wait: (ms: number) => Promise<void>; s: Saved = {}; problem: string | null = null; trials = true; options: Channel[] = [];
  private flow: {state: string; verifier: string} | null = null; private session: string | null = null; private started = false; private n = 0; private renewing: Promise<void> | null = null;
  private drafts = new Map<string, {caption: string; ai: boolean; cover: number; trial: boolean; asset?: string}>(); private links = new Map<string, string>();
  constructor(file = '.env.buffer', f: typeof fetch = fetch, wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))) {
    this.file = file; this.f = f; this.wait = wait; if (existsSync(file)) try { this.s = JSON.parse(readFileSync(file, 'utf8')) as Saved; } catch { this.problem = 'The saved Buffer login could not be read. Connect again.'; } this.hide();
  }
  private hide() { for (const x of [this.s.access, this.s.refresh, this.s.key]) if (x) secrets.add(x); }
  /** Written to a new file first, so a power cut can't lose the login. .env.* is never uploaded. */
  private save(f: Saved) { this.s = {...this.s, ...f}; this.hide(); writeFileSync(`${this.file}.new`, JSON.stringify(this.s), {mode: 0o600}); renameSync(`${this.file}.new`, this.file); }
  loggedIn = () => !!(this.s.key || this.s.refresh || this.s.access);
  ready = () => this.loggedIn() && !!this.s.channel;
  view = () => ({name: this.s.channel?.name ?? null, loggedIn: this.loggedIn(), problem: this.problem, results: !!this.s.key || /insights:read|unknown/.test(this.s.scope ?? ''), options: this.options.map(({id, name, problem}) => ({id, name, problem}))});
  forget() { this.s = {client: this.s.client, redirect: this.s.redirect}; this.options = []; this.problem = null; this.looks = 0; this.session = null; this.started = false; rmSync(this.file, {force: true}); }

  /* ---- logging in ---- */
  /** The Buffer page where you press Allow. */
  async begin(redirect: string) {
    if (!this.s.client || this.s.redirect !== redirect) {
      const r = await this.f(`${AUTH}/reg`, {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify({client_name: 'Content agent', redirect_uris: [redirect], grant_types: ['authorization_code', 'refresh_token'], response_types: ['code'], token_endpoint_auth_method: 'none', scope: SCOPE}), signal: AbortSignal.timeout(30_000)}).catch((e) => { throw new IgError(`Buffer could not be reached: ${(e as Error).message}`); });
      const j = (await r.json().catch(() => ({}))) as Json; if (!r.ok || typeof j.client_id !== 'string') throw new IgError(`Buffer did not accept the login request (${r.status}). Try again, or use a key.`); this.s.client = j.client_id; this.s.redirect = redirect;
    }
    this.flow = {state: url64(randomBytes(24)), verifier: url64(randomBytes(32))};
    return `${AUTH}/auth?${new URLSearchParams({client_id: this.s.client!, redirect_uri: redirect, response_type: 'code', scope: SCOPE, state: this.flow.state, code_challenge: url64(createHash('sha256').update(this.flow.verifier).digest()), code_challenge_method: 'S256', prompt: 'consent', resource: MCP})}`;
  }
  /** Buffer sends the browser back here. The state proves that this login was started on this page. */
  async finish(q: URLSearchParams) {
    const flow = this.flow; if (!flow || q.get('state') !== flow.state) throw new IgError('That login was not started here, or is too old. Press Connect again.'); this.flow = null; this.looks = 0;
    if (q.get('error') || !q.get('code')) throw new IgError(q.get('error') === 'access_denied' ? 'You did not allow it, so nothing was connected.' : `Buffer did not finish the login (${q.get('error') ?? 'no code'}).`);
    const t = await this.token({grant_type: 'authorization_code', code: q.get('code')!, redirect_uri: this.s.redirect!, code_verifier: flow.verifier}); this.session = null; this.started = false; this.save({...t, key: undefined, channel: undefined}); await this.pick();
  }
  async useKey(key: string) { this.session = null; this.started = false; const old = this.s; secrets.add(key); this.s = {client: old.client, redirect: old.redirect, key}; try { await this.pick(); } catch (e) { this.s = old; throw e; } this.save({}); }
  private async token(p: Record<string, string>): Promise<Saved> {
    const r = await this.f(`${AUTH}/token`, {method: 'POST', headers: {'content-type': 'application/x-www-form-urlencoded'}, body: new URLSearchParams({...p, client_id: this.s.client!, resource: MCP}), signal: AbortSignal.timeout(30_000)}).catch((e) => { throw new IgError(`Buffer could not be reached: ${(e as Error).message}`, true); });
    const j = (await r.json().catch(() => ({}))) as {access_token?: string; refresh_token?: string; expires_in?: number; scope?: string; error?: string};
    if (!r.ok || !j.access_token) throw r.status >= 500 || r.status === 429 ? new IgError(`Buffer could not renew the login just now (${r.status}).`, true) : new ToolError(`Buffer refused the login (${j.error ?? r.status}).`);
    return {access: j.access_token, refresh: j.refresh_token ?? this.s.refresh, expires: Date.now() + (j.expires_in ?? 3600) * 1000, scope: j.scope ?? this.s.scope ?? 'unknown'};
  }
  /** Each renewal token works once, and using an old one ends the login. So only one renewal runs at a time. */
  private renew() {
    return (this.renewing ??= (async () => { try { if (!this.s.refresh) throw new ToolError('no renewal'); this.save(await this.token({grant_type: 'refresh_token', refresh_token: this.s.refresh})); } catch (e) { if (!(e instanceof ToolError)) throw e; this.save({access: undefined, refresh: undefined}); this.problem = 'Your Buffer login has ended. Connect again.'; throw new IgError(this.problem); } })().finally(() => { this.renewing = null; }));
  }
  /** The Instagram accounts in your Buffer. Connects by itself if there is only one. */
  private looked = 0; private looks = 0;
  /** Logged in, but no Instagram yet: looks again by itself while the page is open, every 30 seconds for half an hour. */
  async look(now = Date.now()) { if (!this.loggedIn() || this.s.channel || this.options.length || this.looks >= 60 || now - this.looked < 30_000) return false; this.looked = now; this.looks++; await this.pick(); return this.ready() && !this.problem; }
  async pick(id?: string) {
    if (!id) {
      this.session = null; this.started = false; // A new session, so an account added a minute ago is seen.
      const me = await this.tool('get_account', {}), orgs = new Map<string, string>(), all = new Map<string, Json>(); let raw: unknown = me;
      for (const o of walk(me)) for (const [k, v] of Object.entries(o)) if (/organi[sz]ation/i.test(k)) { if (typeof v === 'string' && /id$/i.test(k)) orgs.set(v, orgs.get(v) ?? ''); for (const x of walk(v)) { const org = idOf(x); if (org && !/plan|limit|member/i.test(k)) orgs.set(org, String(x.name ?? '')); } }
      this.options = []; let read = 0; for (const org of orgs.keys()) { let j: unknown; try { j = await this.tool('list_channels', {organizationId: org}); } catch (e) { if (orgs.size > 1 && e instanceof ToolError) continue; throw e; } raw = j; if ([...walk(j)].some((o) => Object.values(o).some(Array.isArray)) || Array.isArray(j) && !j.some((x) => x && typeof x === 'object' && 'text' in x)) read++;
        for (const c of walk(j)) { const cid = idOf(c), kind = [c.service, c.serviceName, c.network, c.platform, c.descriptor, c.type].filter((x) => typeof x === 'string').join(' ').toLowerCase(); if (!cid || !kind || all.has(cid)) continue; all.set(cid, c); if (kind.includes('instagram')) this.options.push({id: cid, org, name: String(c.name ?? c.username ?? c.displayName ?? 'Instagram').replace(/^@/, ''), problem: c.isDisconnected === true ? 'Buffer has lost its connection to this account. Reconnect it in Buffer.' : c.isLocked === true ? 'This account is locked in Buffer.' : null}); } }
      if (this.options.length !== 1) {
        const names = [...orgs.values()].filter(Boolean).join(', '), others = [...all.values()].map((c) => `${String(c.service ?? c.descriptor ?? c.type)} (${String(c.name ?? c.displayName ?? 'no name')})`).join(', ');
        this.problem = this.options.length ? null : !orgs.size || (!read && !all.size) ? `Buffer answered in a form I could not read. Your Instagram may be fine. Send this line to Claude: ${shape(raw).slice(0, 400)}` : `You are logged in to Buffer${names ? ` as "${names}"` : ''}, but it lists ${others ? `only ${others}` : 'no accounts'} there, and no Instagram. If your Instagram is under another Buffer login, press Use another Buffer login.`; if (this.problem) console.log(redact(this.problem)); return;
      } id = this.options[0].id;
    }
    const c = this.options.find((x) => x.id === id); if (!c) throw new IgError('That account is not in your Buffer.'); if (c.problem) { this.problem = c.problem; return; } this.problem = null; this.save({channel: c});
  }

  /* ---- calling Buffer ---- */
  private async send(body: Json, timeout: number): Promise<{status: number; r: Response}> {
    const t = this.s.key ?? this.s.access; let r: Response;
    try { r = await this.f(MCP, {method: 'POST', headers: {'content-type': 'application/json', accept: 'application/json, text/event-stream', 'mcp-protocol-version': '2025-06-18', authorization: `Bearer ${t ?? ''}`, ...(this.session ? {'mcp-session-id': this.session} : {})}, body: JSON.stringify(body), signal: AbortSignal.timeout(timeout)}); } catch (e) { throw new IgError(`Buffer could not be reached: ${(e as Error).message}`, true); }
    return {status: r.status, r};
  }
  /** One answer, sent either as JSON or as a stream that may stay open. */
  private async answer(r: Response, id: number): Promise<Json> {
    if (!r.headers.get('content-type')?.includes('event-stream')) return (await r.json().catch(() => ({}))) as Json;
    const read = r.body!.getReader(), d = new TextDecoder(); let buf = '';
    for (;;) { const {value, done} = await read.read(); buf += value ? d.decode(value, {stream: true}) : ''; if (done) buf += '\n\n'; const parts = buf.split(/\r?\n\r?\n/); buf = parts.pop()!; for (const p of parts) { const data = p.split(/\r?\n/).filter((l) => l.startsWith('data:')).map((l) => l.slice(5).trimStart()).join('\n'); if (data) try { const j = JSON.parse(data) as Json; if (j.id === id) { void read.cancel().catch(() => undefined); return j; } } catch { /* not ours */ } } if (done) throw new IgError('Buffer ended the answer early', true); }
  }
  private async rpc(method: string, params: Json, timeout = 60_000): Promise<Json> {
    if (!this.s.key && (!this.s.access || (this.s.expires ?? 0) < Date.now() + 60_000)) await this.renew();
    for (let i = 0; ; i++) {
      if (!this.started && method !== 'initialize') { this.started = true; try { await this.rpc('initialize', {protocolVersion: '2025-06-18', capabilities: {}, clientInfo: {name: 'content-agent', version: '1.0.0'}}); await (await this.send({jsonrpc: '2.0', method: 'notifications/initialized'}, 30_000)).r.text(); } catch (e) { this.started = false; throw e; } }
      const id = ++this.n, {status, r} = await this.send({jsonrpc: '2.0', id, method, params}, timeout);
      // These two answers mean that the call was not run, so sending it again is safe.
      if (status === 401 && i === 0 && !this.s.key) { await r.text(); await this.renew(); continue; }
      if (status === 404 && i === 0 && this.session) { await r.text(); this.session = null; this.started = false; continue; }
      if (status === 401 || status === 403) throw new ToolError(this.s.key ? 'Buffer does not accept this key.' : 'Buffer does not allow this. Connect again.');
      if (status === 429) { const s = Number(r.headers.get('retry-after')); throw new ToolError(`Your Buffer plan has no requests left for now.${s ? ` Try again in ${s < 5400 ? `${Math.ceil(s / 60)} minutes` : `${Math.ceil(s / 3600)} hours`}.` : ''}`); }
      if (!r.ok) throw new IgError(`Buffer error ${status}`, status >= 500);
      if (method === 'initialize') this.session = r.headers.get('mcp-session-id'); const j = await this.answer(r, id);
      if (j.error) throw new ToolError(`Buffer said: ${String((j.error as Json).message ?? 'error').slice(0, 400)}`); return (j.result ?? {}) as Json;
    }
  }
  private async tool(name: string, args: Json): Promise<unknown> {
    const r = await this.rpc('tools/call', {name, arguments: args}), said = ((r.content ?? []) as {type?: string; text?: string}[]).filter((c) => c.type === 'text').map((c) => c.text ?? '');
    if (r.isError) throw new ToolError(`Buffer said: ${said.join(' ').slice(0, 400) || 'error'}`); if (r.structuredContent) return r.structuredContent;
    return said.map(parsed);
  }

  /* ---- posting ---- */
  private channel() { if (!this.s.channel) throw new IgError('No Instagram account is connected.'); return this.s.channel; }
  account = async () => this.channel().name;
  room = async () => 1; // Buffer checks the daily limit itself when the post is created.
  async container(caption: string, ai: boolean, cover: number, trial = false) { const id = `buffer-${url64(randomBytes(9))}`; this.drafts.set(id, {caption, ai, cover, trial}); return id; }
  async upload(id: string, path: string) {
    const d = this.drafts.get(id)!, b = readFileSync(path), org = this.channel().org; if (b.byteLength > MAX) throw new IgError('The video is over 100 MB, which is Buffer\'s limit.');
    const j = await this.tool('upload_asset', {organizationId: org, file: {name: `${id}.mp4`, size: b.byteLength}}); let to: string | null = null;
    for (const o of walk(j)) for (const v of Object.values(o)) if (typeof v === 'string' && !to) { const m = /https:\/\/[a-z0-9.-]*\.?buffer\.com\/[^\s"'<>`]*/i.exec(v)?.[0]; if (m && new URL(m).hostname === 'uploads.buffer.com') to = m; }
    if (!to) throw new IgError('Buffer did not say where to upload the video.');
    const r = await this.f(to, {method: 'PUT', headers: {'content-type': 'application/octet-stream'}, body: b, signal: AbortSignal.timeout(900_000)}).catch((e) => { throw new IgError(`The upload stopped: ${(e as Error).message}`, true); }), a = (await r.json().catch(() => ({}))) as {id?: string; status?: string; message?: string};
    if (!r.ok) throw new IgError(`Buffer refused the upload (${r.status}). ${a.message ?? ''}`); const asset = a.id ?? objects(j, 'id')[0]?.id as string | undefined; if (!asset) throw new IgError('Buffer did not name the uploaded video.');
    for (let i = 0, st = a.status; st === 'processing'; i++) { if (i > 9) throw new IgError('Buffer took too long to read the video.'); await this.wait(20_000); st = objects(await this.tool('list_assets', {organizationId: org, ids: [asset]}), 'id', 'status').find((x) => x.id === asset)?.status as string | undefined; if (st === 'failed') throw new IgError('Buffer could not read the video.'); }
    d.asset = asset;
  }
  async state(id: string): Promise<{state: State; detail: string}> { return this.drafts.get(id)?.asset ? {state: 'FINISHED', detail: 'uploaded'} : {state: 'unknown', detail: 'not known'}; }
  private async create(id: string, when: Json) {
    const d = this.drafts.get(id), c = this.channel(); if (!d?.asset) throw new Refused('The video was not uploaded.'); this.drafts.delete(id); const since = Date.now(); let j: unknown;
    try { j = await this.tool('create_post', {channelId: c.id, schedulingType: 'automatic', ...when, text: d.caption, assets: [{video: {id: d.asset, metadata: {thumbnailOffset: d.cover}}}], metadata: {instagram: {type: 'reel', shouldShareToFeed: true, isAiGenerated: d.ai, ...(d.trial ? {trialReelGraduationStrategy: 'automatic'} : {})}}}); }
    catch (e) { if (e instanceof ToolError && !(await this.list(since).then((l) => l.some((p) => this.same(p, d.caption)), () => true))) throw new Refused(e.message); throw e; }
    const post = objects(j, 'id', 'status')[0]?.id as string | undefined; if (!post) throw new IgError('Buffer did not name the post.', true); return post;
  }
  /** Creates the post once. If the answer is lost, the agent looks for the post instead of sending it again. */
  publish = async (id: string) => this.sent(await this.create(id, {mode: 'shareNow'}), [15, 20, 30, 45, 60, 90, 120, 180, 240]);
  /** Gives Buffer the reel with its time. Buffer posts it then, even if this computer is off. */
  schedule = (id: string, at: number) => this.create(id, {mode: 'customScheduled', dueAt: new Date(at).toISOString()});
  async cancel(post: string) { await this.tool('delete_post', {postId: post}); }
  /** One request for many posts. */
  async check(posts: string[], since: number) { const out = new Map<string, {status: string; error: string | null}>(); for (const p of await this.pages(since, 1)) if (posts.includes(String(p.id))) { this.keep(String(p.id), p); out.set(String(p.id), {status: String(p.status), error: text(p.error, 'message')}); } return out; }
  private async sent(post: string, waits: number[]) {
    for (const w of waits) { await this.wait(w * 1000); let j: unknown; try { j = await this.tool('get_post', {postId: post}); } catch (e) { if (e instanceof IgError && e.transient) continue; throw e; }
      const p = objects(j, 'id', 'status').find((x) => x.id === post); if (p?.status === 'sent') { this.keep(post, j); return post; } if (p?.status === 'error') throw new Refused(`Instagram did not accept it: ${text([...walk(j)].map((o) => o.error), 'message') ?? 'Buffer gave no reason'}`); }
    throw new IgError('Buffer has the reel, but has not confirmed that it went out yet.', true);
  }
  private keep(post: string, j: unknown) { const l = text(j, 'externalLink'); if (l && /^https:\/\/(www\.)?instagram\.com\//.test(l)) this.links.set(post, l); }
  async permalink(id: string) { if (!this.links.has(id)) this.keep(id, await this.tool('get_post', {postId: id})); const l = this.links.get(id); if (!l) throw new IgError('no link yet', true); return l; }
  private same = (p: Json, caption: string) => typeof p.text === 'string' && p.text.trim() === caption.trim();
  private async list(since: number, extra: Json = {}) { const c = this.channel(); return objects(await this.tool('list_posts', {organizationId: c.org, channelIds: [c.id], createdAt: {start: new Date(since - 120_000).toISOString()}, first: 20, ...extra}), 'id', 'status'); }
  private async pages(since: number, max: number, extra: Json = {}) {
    const c = this.channel(), out: Json[] = []; let after: string | null = null;
    for (let i = 0; i < max; i++) { const j: unknown = await this.tool('list_posts', {organizationId: c.org, channelIds: [c.id], createdAt: {start: new Date(since - 120_000).toISOString()}, first: 100, ...extra, ...(after ? {after} : {})}), got = objects(j, 'id', 'status'); out.push(...got); after = [...walk(j)].some((o) => o.hasNextPage === true) ? text(j, 'endCursor') : null; if (!after) break; } return out;
  }
  async find(caption: string, since: number) {
    for (const w of [0, 30, 60]) { if (w) await this.wait(w * 1000); const p = (await this.list(since)).find((x) => this.same(x, caption)); if (!p || p.status === 'error') return null; if (p.status === 'sent') { this.keep(String(p.id), p); return {id: String(p.id)}; } if (p.status === 'scheduled') return {id: String(p.id), scheduled: true}; } return null;
  }
  /** One request for each 100 recent posts. Buffer says 0 both for "none" and "not known", so 0 is shown as not known. */
  async numbers(ids: string[]) {
    const out = new Map<string, Record<string, number | null>>(); if (!ids.length) return out;
    const names: Record<string, string> = {views: 'views', reach: 'reach', reactions: 'likes', comments: 'comments', shares: 'shares', saves: 'saved', follows: 'follows', averageTimeWatched: 'ig_reels_avg_watch_time'};
    for (const p of await this.pages(Date.now() - 30 * 86_400_000, 4, {status: ['sent'], includeMetrics: true})) if (ids.includes(String(p.id)) && Array.isArray(p.metrics)) { const m: Record<string, number | null> = Object.fromEntries(Object.values(names).map((k) => [k, null])); for (const x of p.metrics as Json[]) { const k = names[String(x.type)]; if (k && typeof x.value === 'number' && x.value > 0) m[k] = x.type === 'averageTimeWatched' ? x.value * 1000 : x.value; } const read = Date.parse(String(p.metricsUpdatedAt)); if (read) m.at = read; out.set(String(p.id), m); }
    return out;
  }
}
export const why = (e: unknown) => redact((e as Error).message);
