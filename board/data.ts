/** Makes the one file the board reads: node board/data.ts <data.json> <growth.json>. It holds real numbers, so it is never committed. */
import {readFileSync, writeFileSync} from 'node:fs';
import type {Reel} from '../growth/measure.ts';
import {brandOf, files} from '../growth/types.ts';
const [a, b] = process.argv.slice(2), d = JSON.parse(readFileSync(a, 'utf8')) as {reels: Reel[]; today: {at: number; project: string; hook: string}[]; notes: string[]}, g = JSON.parse(readFileSync(b, 'utf8')) as {leads: {brand: string; stage: string; count: number}[]; reports: {brand: string; kind: string; date: string; from: string; to: string; numbers: object[]; tables: object[]; lists: object[]; six: {q: string; a: string}[]}[]};
const tags = files.tags(), who = Object.fromEntries(files.audiences().map((x) => [x.id, x.name])), brands = ['infinity', 'orbit'];
/** The opening line alone: the part that asks for a message is dropped. */
const opening = (t: string) => { const c = t.replace(/[\p{Extended_Pictographic}\uFE0F]/gu, '').trim(), i = c.search(/\bmessage [A-Z]{2,}/i); if (!/\b[Mm]essage [A-Z]{2,}/.test(c) || i < 1) return c; const h = c.slice(0, i), e = Math.max(h.lastIndexOf('.'), h.lastIndexOf('?'), h.lastIndexOf('!')); return e < 8 ? h.trim() : h.slice(0, e + 1 + (h[e + 1] === '"' ? 1 : 0)).trim(); };
const count = (k: string, s: string) => { const l = g.leads.filter((x) => x.brand === k && x.stage === s); return l.length ? l.reduce((n, x) => n + x.count, 0) : null; };
/** The table ends at day 7, so after that only the newest reading is kept and the file stays small for years. */
const thin = <T extends {at: number}>(from: number, l: T[]) => l.filter((x, i) => i === l.length - 1 || x.at < from + 11 * 864e5);
/** The newest reports: a month of days and half a year of weeks for each brand. */
const reports = brands.flatMap((k) => Object.entries({daily: 31, weekly: 26}).flatMap(([kind, n]) => g.reports.filter((r) => r.brand === k && r.kind === kind).sort((p, q) => q.date.localeCompare(p.date)).slice(0, n)));
const reels = d.reels.map((r) => { const t = tags[r.id]; return {b: brandOf(r.project), at: r.at, hook: opening(t?.text ?? r.hook), who: t ? who[t.audience] ?? null : null, kind: t?.hook ?? null, r: thin(r.at, [...r.readings].sort((p, q) => p.at - q.at)).map((x) => [x.at, x.reach ?? null, x.views ?? null, x.likes ?? null, (x.views ?? 0) < 5 ? null : x.watched ?? null])}; });
writeFileSync(new URL('board.json', import.meta.url), JSON.stringify({today: d.today.map((x) => ({at: x.at, b: brandOf(x.project), hook: x.hook})), notes: d.notes, reports, read: Math.max(...reels.flatMap((r) => r.r.map((x) => x[0] as number))), reels, six: Object.fromEntries(brands.map((k) => [k, g.reports.filter((r) => r.brand === k && r.kind === 'weekly').sort((p, q) => q.date.localeCompare(p.date))[0].six])), leads: Object.fromEntries(brands.map((k) => [k, ['message', 'qualified', 'demo', 'customer'].map((s) => count(k, s))]))})); console.log(reels.length, 'reels');
