/** A private Telegram bot that answers one person: the owner. Everyone else is ignored. */
import {readFileSync} from 'node:fs';
import {basename} from 'node:path';
import {redact} from './config.ts';

export type Button = {text: string; data: string};
export type Incoming = {kind: 'text'; text: string; replyTo: number | null} | {kind: 'button'; id: string; data: string; message: number};
type Update = {update_id: number; message?: {from?: {id: number; first_name?: string}; chat: {id: number; type: string}; text?: string; reply_to_message?: {message_id: number}}; callback_query?: {id: string; from: {id: number}; data?: string; message?: {message_id: number}}};
export class Telegram {
  token: string; owner: number; f: typeof fetch;
  constructor(token: string, owner: number, f: typeof fetch = fetch) { this.token = token; this.owner = owner; this.f = f; }
  async call<T>(method: string, body: object | FormData, timeout = 60_000): Promise<T> {
    let r: Response;
    try { r = await this.f(`https://api.telegram.org/bot${this.token}/${method}`, {method: 'POST', signal: AbortSignal.timeout(timeout), ...(body instanceof FormData ? {body} : {body: JSON.stringify(body), headers: {'content-type': 'application/json'}})}); }
    catch (e) { throw new Error(redact(`Telegram could not be reached: ${(e as Error).message}`)); }
    const j = (await r.json().catch(() => ({}))) as {ok?: boolean; result?: T; description?: string};
    if (!j.ok) throw new Error(redact(`Telegram refused ${method}: ${j.description ?? r.status}`)); return j.result as T;
  }
  keyboard = (rows?: Button[][]) => (rows ? {inline_keyboard: rows.map((r) => r.map((b) => ({text: b.text, callback_data: b.data})))} : undefined);
  say = (text: string, rows?: Button[][]) => this.call<{message_id: number}>('sendMessage', {chat_id: this.owner, text: redact(text).slice(0, 4000), reply_markup: this.keyboard(rows), link_preview_options: {is_disabled: true}});
  async video(path: string, caption: string, rows?: Button[][]) {
    const f = new FormData(); f.set('chat_id', String(this.owner)); f.set('caption', redact(caption).slice(0, 1000)); f.set('supports_streaming', 'true'); f.set('width', '1080'); f.set('height', '1920');
    if (rows) f.set('reply_markup', JSON.stringify(this.keyboard(rows))); f.set('video', new Blob([readFileSync(path)], {type: 'video/mp4'}), basename(path));
    return this.call<{message_id: number}>('sendVideo', f, 600_000);
  }
  clearButtons = (message: number) => this.call('editMessageReplyMarkup', {chat_id: this.owner, message_id: message}).catch(() => undefined);
  answer = (id: string, text = '') => this.call('answerCallbackQuery', {callback_query_id: id, text: text.slice(0, 190)}).catch(() => undefined);
  updates = (offset: number, wait = 25) => this.call<Update[]>('getUpdates', {offset, timeout: wait, allowed_updates: ['message', 'callback_query']}, (wait + 15) * 1000);
  /** Only a private chat with the owner counts. */
  read(u: Update): Incoming | null {
    if (u.callback_query) return this.owner && u.callback_query.from.id === this.owner && u.callback_query.data ? {kind: 'button', id: u.callback_query.id, data: u.callback_query.data, message: u.callback_query.message?.message_id ?? 0} : null;
    const m = u.message; return this.owner && m?.from?.id === this.owner && m.chat.type === 'private' && m.text ? {kind: 'text', text: m.text.trim(), replyTo: m.reply_to_message?.message_id ?? null} : null;
  }
}
