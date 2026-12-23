/** The shape of a draft and the honesty rules. Checked by code on every draft, whatever the writer says. */
import {z} from 'zod';
import {totalSeconds, type Project} from '../video/daily/spec.ts';

const line = (max: number) => z.string().trim().min(1).max(max);
/** One or two short lines that fit beside Instagram's buttons. */
const headline = z.string().trim().min(1).refine((s) => s.split('\n').length <= 2 && s.split('\n').every((l) => l.length <= 21), 'a headline is at most 2 lines of 21 characters, split with \\n');
/** What the narrator says. Short enough to be spoken while the scene plays. */
const say = z.string().trim().min(8).max(75).refine((s) => !/[@#₹\n]/.test(s), 'spoken lines use plain words only');
const clock = z.string().regex(/^(1[0-2]|[1-9]):[0-5]\d [AP]M$/, 'a time looks like 6:00 PM');
const scene = z.discriminatedUnion('type', [
  z.object({type: z.literal('shutter'), headline, say, word: z.string().trim().regex(/^[A-Z ]{3,8}$/, 'word is 3 to 8 capital letters')}),
  z.object({type: z.literal('messages'), headline, say, messages: z.array(line(24)).min(8).max(12)}),
  z.object({type: z.literal('thrown'), headline, say, text: line(30), time: z.string().regex(/^\d{1,2}:\d\d [AP]M$/)}),
  z.object({type: z.literal('chat'), headline, say, shop: line(18), customer: line(48), reply: line(70), confirm: line(20), booked: z.tuple([line(16), line(20)])}),
  z.object({type: z.literal('street'), headline, say, name: line(14), kind: line(18), lightsOn: z.boolean()}),
  z.object({type: z.literal('board'), headline, say, rows: z.array(z.string().trim().transform((s) => s.toUpperCase()).pipe(z.string().regex(/^[A-Z0-9 :.?-]{1,9}$/, 'a board row is at most 9 letters, numbers or : . ? -'))).min(3).max(4)}),
  z.object({type: z.literal('bill'), headline, say, title: line(16), lines: z.array(z.tuple([line(15), line(10)])).min(3).max(4), total: line(18)}),
  z.object({type: z.literal('diary'), headline, say, day: line(12), slots: z.array(z.tuple([line(8), z.string().trim().max(16)])).min(4).max(5).refine((s) => s.some(([, x]) => !x) && s.some(([, x]) => x), 'the diary needs at least one empty slot and one full one')}),
  z.object({type: z.literal('door'), headline, say, from: z.string().trim().regex(/^[A-Z ]{3,8}$/), to: z.string().trim().regex(/^[A-Z ]{3,8}$/), note: z.string().trim().max(22)}),
  z.object({type: z.literal('clock'), headline, say, from: clock, to: clock}),
  z.object({type: z.literal('site'), headline, after: headline, say, sayAfter: say, name: line(14), kind: line(18), search: line(20), others: z.array(line(20)).length(3), siteHeadline: line(42), open: line(24)}),
]);
export const draftSchema = z.object({
  idea: line(200),
  brief: z.object({who: line(200), takeaway: line(200), action: line(120), proof: line(200), visual: line(200)}),
  scenes: z.array(scene).min(2).max(4),
  caption: z.string().trim().min(40).max(900),
  hashtags: z.array(z.string().regex(/^#[A-Za-z0-9_]{2,30}$/)).min(3).max(6),
});
export type Draft = z.infer<typeof draftSchema>;
const allowed: Record<Project, string[]> = {orbit: ['shutter', 'messages', 'thrown', 'street', 'board', 'bill', 'diary', 'door', 'clock', 'chat'], website: ['shutter', 'thrown', 'street', 'board', 'bill', 'door', 'clock', 'site']};
const banned: [RegExp, string][] = [
  [/\d\s*%|\bper ?cent\b/i, 'a percentage (no saved source)'], [/\b\d[\d,]*\s*\+|\b\d[\d,.]*\s*(?:k|lakhs?|crores?|thousand|million|clients|customers|users|businesses|owners|shops|clinics)\b/i, 'a number of people or businesses'],
  [/\bout of \d|\b(?:studies|surveys?|research|statistics)\b/i, 'a statistic'], [/\btestimonials?\b|\breviews? (?:from|by|say)|\bour (?:clients|customers) (?:say|love|trust)|\btrusted by\b/i, 'a testimonial or client claim'],
  [/\bguarantee[ds]?\b|\b100\b|#\s?1\b|\bno\.? ?1\b|\bnumber one\b|\bbest in\b/i, 'a guarantee or "best" claim'], [/\bdiscount|\boffer ends|\blimited (?:time|slots|offer)|\bfree (?:website|domain|hosting|trial)|\bonly \d+ (?:left|slots)/i, 'a discount or false urgency'],
  [/\b(?:rank(?:s|ed|ing)?|top of google|first page)\b/i, 'a search-ranking promise'], [/\b(?:double|triple|2x|3x|10x|more sales|more bookings|more revenue)\b/i, 'a promised result'],
  [/can(?:'|’)?t (?:be found|find you)|cannot be found|invisible (?:on|to) google|not on google/i, 'a claim that a business without a website cannot be found'],
];
const orbitBanned: [RegExp, string][] = [
  [/\bwhats ?app|\bsms\b|\bgoogle calendar|\brazorpay|\bgmail|\bmessenger\b|\boutlook\b|\bphone calls?\b/i, 'a channel Orbit does not have working yet'], [/\bavailable now|\bout now|\blive now|\bsign up\b|\bbuy\b|\btry it (?:now|today)|\bjoin the waitlist|\blaunch(?:es|ing)? (?:on|in|this|next)\b/i, 'something that suggests Orbit has launched or has a date'], [/₹|\bRs\.? ?\d/i, 'a price for Orbit'],
];
/** Every problem found, in plain words. An empty list means the draft may be rendered. */
export const problems = (project: Project, d: Draft): string[] => {
  const out: string[] = [], shown = d.scenes.map((s) => JSON.stringify(s)).join('\n').replaceAll('\\n', ' '), text = `${shown}\n${d.caption}\n${d.hashtags.join(' ')}`;
  for (const s of d.scenes) if (!allowed[project].includes(s.type)) out.push(`scene "${s.type}" is not used for ${project}`);
  for (const [re, why] of [...banned, ...(project === 'orbit' ? orbitBanned : [])]) { const m = text.match(re); if (m) out.push(`contains ${why}: "${m[0]}"`); }
  for (const m of text.matchAll(/(?:₹|\bRs\.? ?)\s*([\d,]+)/g)) if (m[1].replaceAll(',', '') !== '10000') out.push(`has a price that is not ₹10,000: "${m[0]}"`);
  if (project === 'orbit' && !/coming soon/i.test(d.caption)) out.push('the Orbit caption must say "Coming soon"');
  if (project === 'orbit' && !d.scenes.some((s) => s.type === 'chat')) out.push('an Orbit reel must show the product in a "chat" scene');
  if (project === 'website' && !d.scenes.some((s) => s.type === 'site')) out.push('a website reel must show the site in a "site" scene');
  if (project === 'website' && !/₹10,000/.test(d.caption)) out.push('the website caption must give the price, ₹10,000');
  if (new Set(d.scenes.map((s) => s.type)).size !== d.scenes.length && !d.scenes.every((s, i) => i === 0 || s.type !== d.scenes[i - 1].type)) out.push('the same scene is used twice in a row');
  if (['shutter', 'messages', 'thrown'].every((t) => d.scenes.some((s) => s.type === t))) out.push('shutter, messages and thrown all share one steel shutter; use at most two of them');
  if (/https?:|www\./i.test(text)) out.push('contains a link');
  const secs = totalSeconds({project, scenes: d.scenes}); if (secs < 12 || secs > 30) out.push(`is ${secs.toFixed(1)} s long; it must be 12 to 30 s`);
  return [...new Set(out)];
};
export const fullCaption = (d: Draft) => `${d.caption}\n\n${d.hashtags.join(' ')}`;
