import {existsSync} from 'node:fs';
import type {Project} from '../video/daily/spec.ts';

if (existsSync('.env')) process.loadEnvFile('.env');
const e = process.env, on = (k: string, d = false) => (e[k]?.trim() ? /^(on|true|yes|1)$/i.test(e[k]!.trim()) : d);
const clock = (k: string, d: string) => { const v = e[k]?.trim() || d; if (!/^([01]?\d|2[0-3]):[0-5]\d$/.test(v)) throw new Error(`${k} must be a time like 08:00, not "${v}"`); return v.padStart(5, '0'); };
const num = (k: string, d: number) => { const v = Number(e[k]?.trim() || d); if (!(v > 0)) throw new Error(`${k} must be a number above 0`); return v; };
const daily = (e.DAILY_POSTS?.trim() || 'orbit,website').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
for (const p of daily) if (p !== 'orbit' && p !== 'website') throw new Error(`DAILY_POSTS can only contain orbit and website, not "${p}"`);

export const config = {
  telegramToken: e.TELEGRAM_BOT_TOKEN?.trim() ?? '', ownerId: Number(e.TELEGRAM_OWNER_ID?.trim() || 0),
  makeAt: clock('MAKE_AT', '17:00'), postAt: clock('POST_AT', '19:00'), daily: daily as Project[],
  perDay: num('REELS_PER_DAY', 10), maxPerDay: 4, maxRemakes: 2,
  publishing: on('PUBLISHING'), igToken: e.INSTAGRAM_ACCESS_TOKEN?.trim() ?? '', igUser: e.INSTAGRAM_BUSINESS_ID?.trim() ?? '',
  igVersion: e.INSTAGRAM_GRAPH_VERSION?.trim() || 'v26.0', aiLabel: on('INSTAGRAM_AI_LABEL', true),
  autoPublish: {orbit: on('AUTO_PUBLISH_ORBIT'), website: on('AUTO_PUBLISH_WEBSITE')} as Record<Project, boolean>,
  goal: {followers: num('GOAL_FOLLOWERS', 50_000), views: num('GOAL_VIEWS', 10_000_000)},
  claudeUsd: num('CLAUDE_MAX_USD', 1), samples: num('RENDER_SAMPLES', 5), port: num('PAGE_PORT', 4600),
};
export type Config = typeof config;
/** Logins that are not in .env, such as Buffer's. */
export const secrets = new Set<string>();
/** Removes secrets from any text before it is logged or sent. */
export const redact = (s: string) => [config.telegramToken, config.igToken, ...secrets].filter((x) => x.length > 5).reduce((a, x) => a.replaceAll(x, '[secret]'), s);
