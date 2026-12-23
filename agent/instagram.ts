/**
 * Official Instagram API only. Adapted from Jarvis's tested publishing code.
 * Container → upload the file → wait until it is ready → publish → confirm.
 */
import {readFileSync} from 'node:fs';
import {redact} from './config.ts';

export type Creds = {token: string; user: string; version: string};
export class IgError extends Error { transient: boolean; constructor(m: string, transient = false) { super(redact(m)); this.transient = transient; } }
/** Nothing went live, and that is certain. */
export class Refused extends IgError {}
export type State = 'IN_PROGRESS' | 'FINISHED' | 'PUBLISHED' | 'ERROR' | 'EXPIRED' | 'unknown';
/** A way to post. Instagram directly, or Buffer. */
export type Poster = {
  account: () => Promise<string>; room: () => Promise<number>; trials: boolean; container: (caption: string, aiLabel: boolean, coverMs: number, trial?: boolean) => Promise<string>; upload: (id: string, path: string) => Promise<void>;
  state: (id: string) => Promise<{state: State; detail: string}>; publish: (id: string) => Promise<string>; permalink: (id: string) => Promise<string>; find: (caption: string, since: number) => Promise<{id: string; scheduled?: boolean} | null>;
  /** Only Buffer can hold a post until its time. */
  schedule?: (id: string, at: number) => Promise<string>; cancel?: (post: string) => Promise<void>; check?: (posts: string[], since: number) => Promise<Map<string, {status: string; error: string | null}>>; numbers: (ids: string[]) => Promise<Map<string, Record<string, number | null>>>;
};
const METRICS = ['views', 'reach', 'likes', 'comments', 'shares', 'saved', 'ig_reels_avg_watch_time'];
export class Instagram implements Poster {
  c: Creds; f: typeof fetch; base: string; trials = false;
  constructor(c: Creds, f: typeof fetch = fetch) { this.c = c; this.f = f; this.base = `https://${c.token.startsWith('IG') ? 'graph.instagram.com' : 'graph.facebook.com'}/${c.version}`; }
  private async call(url: string, init: RequestInit = {}, timeout = 60_000): Promise<Record<string, unknown>> {
    let r: Response; try { r = await this.f(url, {...init, headers: {Authorization: `Bearer ${this.c.token}`, ...init.headers}, signal: AbortSignal.timeout(timeout)}); } catch (e) { throw new IgError(`Instagram could not be reached: ${(e as Error).message}`, true); }
    const j = (await r.json().catch(() => ({}))) as Record<string, unknown>;
    if (!r.ok || j.error) { const e = (j.error ?? {}) as {message?: string; error_user_msg?: string; code?: number; is_transient?: boolean}; throw new IgError(e.error_user_msg || e.message || `Instagram error ${r.status}`, r.status >= 500 || !!e.is_transient || [1, 2, 4, 17, 32, 613].includes(Number(e.code))); }
    return j;
  }
  private post = (path: string, p: Record<string, string>) => this.call(`${this.base}/${path}`, {method: 'POST', body: new URLSearchParams(p)});
  private get = (path: string, p: Record<string, string>) => this.call(`${this.base}/${path}?${new URLSearchParams(p)}`);
  account = async () => String((await this.get(this.c.user, {fields: 'username'})).username);
  /** How many more posts Instagram allows today. Read each time, never assumed. */
  async room() { const j = await this.get(`${this.c.user}/content_publishing_limit`, {fields: 'quota_usage,config'}), d = (Array.isArray(j.data) ? j.data[0] : j) as {quota_usage?: number; config?: {quota_total?: number}}; return d.config?.quota_total ? d.config.quota_total - (d.quota_usage ?? 0) : 1; }
  async container(caption: string, aiLabel: boolean, coverMs: number) {
    const j = await this.post(`${this.c.user}/media`, {media_type: 'REELS', upload_type: 'resumable', caption, share_to_feed: 'true', thumb_offset: String(coverMs), ...(aiLabel ? {is_ai_generated: 'true'} : {})});
    if (!j.id) throw new IgError('Instagram did not return a container'); return String(j.id);
  }
  async upload(id: string, path: string) {
    const b = readFileSync(path), j = await this.call(`https://rupload.facebook.com/ig-api-upload/${this.c.version}/${id}`, {method: 'POST', headers: {Authorization: `OAuth ${this.c.token}`, offset: '0', file_size: String(b.byteLength)}, body: b}, 900_000);
    if (j.success === false) throw new IgError(`The upload was refused: ${String(j.message ?? '')}`);
  }
  async state(id: string): Promise<{state: State; detail: string}> {
    try { const j = await this.get(id, {fields: 'status_code,status'}), s = String(j.status_code ?? '').toUpperCase(); return {state: (['IN_PROGRESS', 'FINISHED', 'PUBLISHED', 'ERROR', 'EXPIRED'].includes(s) ? s : 'unknown') as State, detail: String(j.status ?? s)}; }
    catch (e) { return {state: 'unknown', detail: (e as Error).message}; }
  }
  async publish(id: string) { const j = await this.post(`${this.c.user}/media_publish`, {creation_id: id}); if (!j.id) throw new IgError('Instagram did not return a post id', true); return String(j.id); }
  async permalink(id: string) { return String((await this.get(id, {fields: 'permalink'})).permalink); }
  /** Finds a post that went live before its id was saved. */
  async find(caption: string, since: number) { const j = await this.get(`${this.c.user}/media`, {fields: 'id,caption,timestamp,permalink', limit: '10'}); return ((j.data ?? []) as {id: string; caption?: string; timestamp?: string; permalink?: string}[]).find((m) => m.caption?.trim() === caption.trim() && Date.parse(m.timestamp ?? '') >= since - 120_000) ?? null; }
  async numbers(ids: string[]) { const out = new Map<string, Record<string, number | null>>(); for (const id of ids) try { out.set(id, await this.metrics(id)); } catch (e) { console.error(`numbers: ${redact((e as Error).message)}`); } return out; }
  /** Numbers Instagram reports. A number it does not give stays null, never 0. */
  async metrics(id: string) {
    const out: Record<string, number | null> = {};
    for (const m of METRICS) try { const j = await this.get(`${id}/insights`, {metric: m}), d = (j.data as {total_value?: {value?: unknown}; values?: {value?: unknown}[]}[] | undefined)?.[0], v = d?.total_value?.value ?? d?.values?.[0]?.value; out[m] = typeof v === 'number' ? v : null; } catch (e) { if (e instanceof IgError && e.transient) throw e; out[m] = null; }
    return out;
  }
}
/** The Business accounts a token can post to. */
export const accounts = async (token: string, version: string, f: typeof fetch = fetch): Promise<{id: string; username: string}[]> => {
  const ig = token.startsWith('IG'), r = await f(`https://${ig ? 'graph.instagram.com' : 'graph.facebook.com'}/${version}/${ig ? 'me?fields=user_id,username' : 'me/accounts?fields=instagram_business_account{id,username}&limit=100'}`, {headers: {Authorization: `Bearer ${token}`}, signal: AbortSignal.timeout(30_000)});
  const j = (await r.json().catch(() => ({}))) as {error?: {message?: string}; user_id?: string; username?: string; data?: {instagram_business_account?: {id: string; username: string}}[]};
  if (!r.ok || j.error) throw new Error(j.error?.message ?? `Instagram error ${r.status}`);
  return ig ? (j.user_id ? [{id: String(j.user_id), username: j.username ?? ''}] : []) : (j.data ?? []).flatMap((p) => (p.instagram_business_account ? [p.instagram_business_account] : []));
};
