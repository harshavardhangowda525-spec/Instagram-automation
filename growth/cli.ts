/** The growth steps of the daily run: node growth/cli.ts <research|plan|learn|lead|visits|report> ... It reads and writes files only. It cannot post, and has no keys. */
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {dirname, resolve} from 'node:path';
import {z} from 'zod';
import {claudeRunner} from '../agent/claude.ts';
import {judge} from './judge.ts';
import {adjust, basis, review, signals, undo} from './learn.ts';
import {DAY, dayOf, posts, type Reel} from './measure.ts';
import {bestHook, choose, faults} from './plan.ts';
import {keep, report, type Report} from './report.ts';
import {BRANDS, files, ideaSchema, type Lead, leadSchema, load, save, type Visit, visitSchema} from './types.ts';

const [cmd, ...a] = process.argv.slice(2), today = dayOf(Date.now()), root = resolve(import.meta.dirname, '..'), PRIVATE = resolve(root, 'data/growth.json');
type Private = {leads: Lead[]; visits: Visit[]; reports: Report[]};
const mine = (): Private => ({leads: [], visits: [], reports: [], ...(existsSync(PRIVATE) ? JSON.parse(readFileSync(PRIVATE, 'utf8')) : {})}), put = (p: Private) => { mkdirSync(dirname(PRIVATE), {recursive: true}); writeFileSync(PRIVATE, JSON.stringify(p, null, 1)); };
const day = (s: string | undefined) => { if (s && !/^\d{4}-\d\d-\d\d$/.test(s)) throw new Error('write the date as 2027-01-31'); return s ?? today; }, num = (s: string | undefined) => (s === undefined || s === '-' ? null : Number(s)), reels = (f: string) => (JSON.parse(readFileSync(f, 'utf8')) as {reels: Reel[]}).reels;

if (cmd === 'research') {
  const r = files.research(), due = r.watch.filter((w) => !w.last || Date.parse(today) - Date.parse(w.last) >= w.every * DAY), old = r.findings.filter((f) => f.goodUntil < today), weak = r.findings.filter((f) => f.seen === 'search' && f.goodUntil >= today);
  console.log(`Search today (the others are still fresh):\n${due.map((w) => `- ${w.id}: ${w.query}`).join('\n') || '- nothing'}\nOut of date, check again or drop:\n${old.map((f) => `- ${f.id}: ${f.url}`).join('\n') || '- nothing'}\nSeen in search only, so never a claim. Open the page if it can be opened:\n${weak.map((f) => `- ${f.id}: ${f.url}`).join('\n') || '- nothing'}`);
} else if (cmd === 'plan') {
  const date = day(a[0]), file = `briefs/${date}.json`, strategy = files.strategy(), tags = files.tags(), audiences = files.audiences(), research = files.research().findings, keywords = files.keywords(); let ideas = load(file, z.object({ideas: z.array(ideaSchema).min(1)})).ideas;
  const own = (k: string) => k.includes(`-${date.replaceAll('-', '')}-`), past = Object.entries(tags).filter(([k]) => !own(k)).map(([, t]) => t), c = {strategy, audiences, research, keywords, past: past.map((t) => t.text), words: past.flatMap((t) => t.word ?? []), today: date};
  const bad = ideas.map((i) => ({i, out: faults(i, c)})).filter((x) => x.out.length); if (bad.length) { console.log(bad.map((x) => `${x.i.id}\n  - ${x.out.join('\n  - ')}`).join('\n')); process.exit(1); }
  // Only ideas without a score are read, a few at a time and side by side. An idea that was rewritten loses its score first, and is rewritten once at most.
  if (a.includes('judge')) { const run = claudeRunner(2), todo = ideas.filter((i) => !i.marks), sets = Array.from({length: Math.ceil(todo.length / 5)}, (_, n) => todo.slice(n * 5, n * 5 + 5)), done = (await Promise.all(sets.map((x) => judge(run, x, audiences, c.past, root)))).flat(); ideas = ideas.map((i) => { const d = done.find((x) => x.id === i.id); return d ? {...d, hook: bestHook(d, strategy, c.past)} : i; }); save(file, {ideas}); }
  if (ideas.some((i) => !i.marks)) throw new Error('add "judge" so the ideas are scored first'); const r = choose(ideas, strategy, date); save(file, {ideas: ideas.map((i) => ({...i, ...(r.picked.find((p) => p.id === i.id) ?? {})})), chosen: r.picked.map((p) => p.id), left: r.left});
  const next = Object.fromEntries(Object.entries(tags).filter(([k]) => !own(k))); for (const p of r.picked) next[p.campaign!] = {category: p.category, audience: p.audience, hook: p.hooks[p.hook].type, text: p.hooks[p.hook].text, word: p.word}; save('tags.json', next);
  for (const b of BRANDS) { const m = r.picked.filter((p) => p.brand === b); console.log(`\n${b}: ${m.length} of ${strategy.limits.perBrand}`); for (const p of m) console.log(`- ${p.score} ${p.id} [${p.audience}, ${p.category}, ${p.objective}] "${p.hooks[p.hook].text}" ${p.campaign}`); } console.log(`\nLeft out:\n${r.left.map((l) => `- ${l.id}: ${l.why}`).join('\n') || '- none'}`);
} else if (cmd === 'learn') {
  const s = files.strategy(), log = files.log(), all = posts(reels(a[0]), files.tags(), s, mine().leads), checked = review(log, all, s), safe = undo(s, log, checked), found = signals(all, safe), r = adjust(safe, checked, found, today, (b) => basis(all, b, s));
  save('strategy.json', r.strategy); save('log.json', {...checked, changes: [...checked.changes, ...r.changes]}); for (const g of found.filter((x) => x.verdict !== 'few')) console.log(`${g.verdict.padEnd(5)} ${g.brand} ${g.dimension} ${g.key}: ${g.n} against ${g.others}, gap ${g.gap.toFixed(2)}, luck ${g.luck.toFixed(2)}`); console.log(r.changes.length ? r.changes.map((c) => `Changed ${c.brand} ${c.dimension} ${c.key}: ${c.before} to ${c.after}`).join('\n') : 'Nothing changed. No difference is clear enough.');
} else if (cmd === 'lead') {
  const l = leadSchema.parse({brand: a[0], stage: a[1], count: Number(a[2]), word: a[3] && a[3] !== '-' ? a[3].toUpperCase() : null, value: num(a[4]), date: day(a[5])}), p = mine(); p.leads.push(l); put(p); console.log('Written down, privately:', JSON.stringify(l));
} else if (cmd === 'visits') {
  const v = visitSchema.parse({brand: a[0], profile: num(a[1]), website: num(a[2]), whatsapp: num(a[3]), date: day(a[4])}), p = mine(); p.visits = [...p.visits.filter((x) => x.brand !== v.brand || x.date !== v.date), v]; put(p); console.log('Written down, privately:', JSON.stringify(v));
} else if (cmd === 'report') {
  const [kind, file, d, seenFile] = a; if (kind !== 'daily' && kind !== 'weekly') throw new Error('daily or weekly'); const date = day(d), s = files.strategy(), p = mine(), all = posts(reels(file), files.tags(), s, p.leads), comp = files.competitors();
  const now = BRANDS.map((b) => report(kind, b, date, {posts: all, leads: p.leads, visits: p.visits, strategy: s, log: files.log(), signals: signals(all, s), research: files.research().findings, competitors: comp.competitors, audiences: files.audiences(), seen: seenFile ? JSON.parse(readFileSync(seenFile, 'utf8')) : undefined}));
  put({...p, reports: keep(p.reports, now)}); for (const r of now) console.log(`\n${r.id}\n${r.numbers.map((x) => `  ${x.name}: ${x.value}`).join('\n')}\n${r.six.map((x) => `  ${x.q} ${x.a}`).join('\n')}`);
} else { console.log('node growth/cli.ts research | plan <date> [judge] | learn <data.json> | lead <brand> <message|enquiry|qualified|demo|customer> <count> [WORD] [rupees] [date] | visits <brand> <profile> <website> <whatsapp> [date] | report <daily|weekly> <data.json> [date] [seen.json]'); process.exit(cmd ? 1 : 0); }
