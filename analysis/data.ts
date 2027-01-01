/** Turns Buffer's list_posts answers into the page's data, keeping every earlier reading: node analysis/data.ts <old data.json or -> <today.json or -> <out.json> <answer.json>... */
import {existsSync, readFileSync, writeFileSync} from 'node:fs';
type Reading = {at: number; views: number | null; reach: number | null; likes: number | null; watched: number | null; comments?: number | null; shares?: number | null; saves?: number | null};
type Reel = {id: string; project: string; at: number; hook: string; angle: string | null; /** The word it asks people to send. */ word?: string | null; readings: Reading[]};
const [old, today, out, ...files] = process.argv.slice(2), read = (f: string) => (f !== '-' && existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : null);
const WORD = /\b(?:[Mm]essage|DM|[Ss]end)(?: us)?(?: the word)? "?([A-Z]{3,12})\b/;
const ORBIT = '6b2b930f01be4a856cc4ac29', was: {reels: Reel[]} = read(old) ?? {reels: []}, plan: {today: object[]; notes: string[]; made?: Record<string, {hook: string; angle: string}>} = read(today) ?? {today: [], notes: []}, reels = new Map(was.reels.map((r) => [r.id, r]));
for (const f of files) {
  const raw = JSON.parse(readFileSync(f, 'utf8')), d = Array.isArray(raw) ? JSON.parse(raw[0].text) : raw;
  for (const {node: n} of d.edges) {
    if (n.status !== 'sent') continue; const m = Object.fromEntries((n.metrics ?? []).map((x: {type: string; value: number}) => [x.type, x.value])), made = plan.made?.[n.id];
    const r = reels.get(n.id) ?? {id: n.id, project: n.channelId === ORBIT ? 'orbit' : 'website', at: Date.parse(n.sentAt), hook: made?.hook ?? [...n.text.split('\n')[0]].slice(0, 90).join(''), angle: made?.angle ?? null, readings: []}; r.word = WORD.exec(n.text)?.[1] ?? null;
    if (n.metricsUpdatedAt && Date.parse(n.metricsUpdatedAt) > Date.parse(n.sentAt)) { const at = Date.parse(n.metricsUpdatedAt), now: Reading = {at, views: m.views ?? null, reach: m.reach ?? null, likes: 'reactions' in m ? m.reactions + (m.comments ?? 0) : null, watched: m.averageTimeWatched ?? null, comments: m.comments ?? null, shares: m.shares ?? null, saves: m.saves ?? null}, same = r.readings.find((x) => x.at === at); if (same) Object.assign(same, now); else r.readings.push(now); r.readings.sort((a, b) => a.at - b.at); } reels.set(n.id, r);
  }
}
writeFileSync(out, JSON.stringify({now: Date.now(), target: 10_000_000, today: plan.today, notes: plan.notes, reels: [...reels.values()].sort((a, b) => a.at - b.at)}, null, 1)); console.log(reels.size, 'reels');
