import assert from 'node:assert/strict';
import {test} from 'node:test';
import {judge} from './judge.ts';
import {adjust, luck, review, signals, undo} from './learn.ts';
import {compare, credit, DAY, funnel, posts, rate, ratesOf, type Reel} from './measure.ts';
import {alike, bestHook, campaignId, choose, faults, hookScore, score, trackedLink} from './plan.ts';
import {keep, report} from './report.ts';
import {COMPONENTS, files, findingSchema, HOOK_MARKS, type Idea, type Log, type Strategy, strategySchema, type Tag} from './types.ts';

const S = files.strategy(), even: Strategy = structuredClone(S); for (const b of ['infinity', 'orbit'] as const) for (const d of ['category', 'audience', 'hook'] as const) for (const k of Object.keys(even.prefs[b][d])) even.prefs[b][d][k] = 1;
const audiences = files.audiences(), research = files.research().findings, keywords = files.keywords(), today = '2027-01-02', ctx = {strategy: even, audiences, research, keywords, past: ['No flour this morning. Nobody sent the order.'], words: ['FRESH'], today};
const all = <K extends readonly string[]>(k: K, v: number) => Object.fromEntries(k.map((x) => [x, v])) as Record<K[number], number>;
const idea = (o: Partial<Idea> = {}): Idea => ({id: 'chair', brand: 'infinity', audience: 'dental', objective: 'custom', topic: 'Missed visits', category: 'problem', service: 'Appointment management', format: 'reel', hook: 0,
  hooks: [{type: 'problem', text: 'The chair is ready. The patient is not coming.'}, {type: 'direct', text: 'Dentists, who sat in your four o’clock today?'}, {type: 'curiosity', text: 'The quietest hour in your clinic has a name'}, {type: 'contrarian', text: 'Stop phoning patients one by one'}, {type: 'demonstration', text: 'Watch one message fill an empty hour'}],
  message: 'A reminder asks, so the chair can be given away in time.', script: ['a', 'b', 'c', 'd', 'e'], visual: 'A chair', caption: 'An appointment booking system can ask before the visit. The clinic here is an example. Message us the word CHAIR and we will show you.', cta: 'Message CHAIR', word: 'CHAIR', keywords: ['appointment booking system'], hashtags: ['#dentist'], funnel: 'consideration', expected: 'Saves', research: ['dental-missed'], ...o});
const marked = (id: string, v: number, o: Partial<Idea> = {}) => idea({id, word: id.toUpperCase(), marks: all(COMPONENTS, v), hooks: idea().hooks.map((h) => ({...h, text: `${h.text} ${id}`})), ...o});
const reel = (n: number, o: Partial<Reel> = {}, r: Partial<Reel['readings'][number]> = {}): Reel => { const at = Date.parse('2026-12-20T10:00:00+05:30') + n * DAY / 6; return {id: `r${n}`, project: 'website', at, hook: `hook ${n}`, word: `W${n}`, readings: [{at: at + DAY, views: 1, reach: 1, likes: 0, watched: 1, comments: 0, shares: 0, saves: 0}, {at: at + 4 * DAY, views: 100, reach: 80, likes: 6, watched: 4, comments: 2, shares: 1, saves: 1, ...r}], ...o}; };
const tag = (category: string): Tag => ({category, audience: 'dental', hook: 'problem', text: 't'}), noLog: Log = {changes: [], proposals: [], decisions: []};

test('1. every finding names its source, and only a page that was opened may count as read', () => {
  for (const f of research) { assert.match(f.url, /^https:/); assert.ok(f.source && f.hypothesis && f.hypothesis !== f.says); } assert.ok(research.some((f) => f.seen === 'search'));
  assert.equal(findingSchema.safeParse({...research[0], url: ''}).success, false); assert.match(faults(idea({research: ['madeUp']}), ctx).join(), /no finding called/); assert.match(faults(idea(), {...ctx, today: '2030-01-01'}).join(), /out of date/);
});
test('2. each idea has one audience, and only one its brand serves', () => {
  assert.deepEqual(faults(idea(), ctx), []); assert.match(faults(idea({audience: 'everyone'}), ctx).join(), /unknown audience/); assert.match(faults(idea({audience: 'support'}), ctx).join(), /not an audience of infinity/);
  const own = (t: string) => ({hooks: idea().hooks.map((h, n) => (n ? h : {...h, text: t}))}), r = choose([marked('a', 90), marked('b', 88, {...own('Who rang at nine?'), category: 'demo', objective: 'app'}), marked('c', 86, {...own('Paper files everywhere'), category: 'insight'}), marked('d', 70, {...own('Members left in March'), audience: 'gyms', category: 'comparison'})], even, today);
  assert.deepEqual(r.picked.map((p) => p.id), ['a', 'b', 'd']); assert.equal(r.left[0].why, 'enough for dental today');
});
test('3. competitors give gaps of our own, kept apart for each brand', () => {
  const c = files.competitors(); for (const b of ['infinity', 'orbit'] as const) { assert.ok(c.competitors.filter((x) => x.brand === b).length >= 3); assert.ok(c.report[b].underserved.length && c.report[b].different.length); } for (const x of c.competitors) { assert.ok(x.gap); assert.equal(x.engagement, null); }
});
test('4. an idea needs a known objective, proof stays locked, and the best mix is chosen', () => {
  assert.match(faults(idea({objective: 'likes'}), ctx).join(), /unknown objective/); assert.match(faults(idea({category: 'testimonial'}), ctx).join(), /real customer/); assert.equal(score(marked('a', 80), even), 80); assert.equal(strategySchema.safeParse({...S, weights: {...S.weights, intent: 0.9}}).success, false);
  const r = choose([marked('weak', 50), marked('old', 90, {marks: {...all(COMPONENTS, 90), originality: 20}})], even, today); assert.equal(r.picked.length, 0); assert.deepEqual(r.left.map((l) => l.why), ['not new enough', 'scored 50.0, under 65']);
});
test('5. hooks must differ, and a clear honest one beats a clever unclear one', () => {
  const h = idea().hooks; assert.match(faults(idea({hooks: [...h, {type: 'problem', text: 'The chair is ready. The patient is not coming.'}]}), ctx).join(), /two hooks say the same/); assert.match(faults(idea({hooks: h.map((x) => ({...x, type: 'problem'}))}), ctx).join(), /four kinds/);
  const good = {...h[0], marks: all(HOOK_MARKS, 7)}, trick = {...h[1], marks: {...all(HOOK_MARKS, 10), honest: 3}}; assert.ok(hookScore(good) > hookScore(trick)); assert.equal(bestHook(idea({hooks: [trick, good, ...h.slice(2)]}), even), 1); assert.equal(bestHook(idea({hooks: [good, {...good, text: 'Who sat here at four?'}, ...h.slice(2)]}), even, [good.text]), 1);
});
test('6. the ask fits: one word, never used before, and traced by its own campaign', () => {
  assert.match(faults(idea({word: 'FRESH'}), ctx).join(), /used before/); assert.match(faults(idea({word: 'SMILE'}), ctx).join(), /does not ask for the word/); assert.equal(campaignId('orbit', '2027-01-02', 'CHAIR'), 'ORB-20270102-CHAIR'); assert.equal(new URL(trackedLink('https://example.com/?a=1', 'IWA-20270102-CHAIR')).searchParams.get('utm_campaign'), 'iwa-20270102-chair');
  assert.match(faults(idea({caption: `${idea().caption} Free website for you.`}), ctx).join(), /discount/); assert.deepEqual(faults(idea({caption: `${idea().caption} Ask for a free website audit.`}), ctx), []);
});
test('7. search words are known, used once or twice, and a place is never forced in', () => {
  assert.match(faults(idea({keywords: ['cheap crm']}), ctx).join(), /not in the keyword list/); assert.match(faults(idea({caption: `${idea().caption} ${'appointment booking system '.repeat(3)}`}), ctx).join(), /repeated too often/); assert.match(faults(idea({brand: 'orbit', objective: 'demo', keywords: ['appointment reminders'], caption: 'Appointment reminders for Bengaluru. Coming soon. An example. Message CHAIR to us and hear first from us.'}), ctx).join(), /not tied to one city/); assert.ok(keywords.every((k) => k.volume === null));
});
test('8. the rates use reach, and likes do not count comments twice', () => {
  assert.equal(rate(5, 200), 2.5); assert.deepEqual(ratesOf({at: 0, views: 300, reach: 200, likes: 12, comments: 2, shares: 4, saves: 2, watched: 3}), {engagement: 9, like: 5, share: 2, save: 1}); const f = funnel([{date: today, brand: 'orbit', word: null, stage: 'qualified', count: 2, value: null}], [{date: today, brand: 'orbit', profile: 90, website: 30, whatsapp: 10, nonFollowerReach: null}]); assert.equal(f.conversion, 5);
});
test('9. history stays: old readings, old reports and the log are never dropped', () => {
  const r = report('daily', 'infinity', today, {posts: [], leads: [], visits: [], strategy: S, log: noLog, signals: [], research, competitors: [], audiences}), old = {...r, id: '2026-12-31-daily-infinity', date: '2026-12-31'}; assert.deepEqual(keep([old, r], [r]).map((x) => x.id), [old.id, r.id]);
  const p = posts([reel(0)], {}, even)[0]; assert.equal(p.judged!.views, 100); assert.equal(p.now!.views, 100);
});
const many = (good: string) => { const reels = Array.from({length: 24}, (_, n) => reel(n, {}, n % 2 ? {shares: 5 + n % 3, comments: 6, saves: 4} : {shares: 0, comments: 0, saves: 0})), tags = Object.fromEntries(reels.map((r, n) => [r.id, {...tag(n % 2 ? good : 'educational'), audience: `a${n % 3}`}])); return posts(reels, tags, even); };
test('10. a steady difference moves a preference by one small step, rests, is checked later, and goes back if wrong', () => {
  const a = many('demo'), found = signals(a, even), r = adjust(even, noLog, found, '2027-01-02', 'response'); assert.equal(found.find((f) => f.key === 'demo')!.verdict, 'up'); assert.equal(r.strategy.prefs.infinity.category.demo, 1.1); assert.equal(r.strategy.prefs.orbit.category.demo, 1); assert.deepEqual(r.strategy.weights, even.weights); assert.deepEqual(r.strategy.limits, even.limits);
  const log = {...noLog, changes: r.changes}; assert.equal(adjust(r.strategy, log, found, '2027-01-04', 'response').changes.length, 0); assert.ok(r.changes.every((c) => c.reason && c.expected && c.next));
  const later = many('educationalX').map((p, n) => ({...p, at: p.at + 30 * DAY, tag: tag(n % 2 ? 'educational' : 'demo')})), seen = review(log, later, even), c = seen.changes.find((x) => x.key === 'demo')!; assert.equal(c.outcome, 'worse'); assert.equal(undo(r.strategy, log, seen).prefs.infinity.category.demo, 1);
  let s = even, l = noLog; for (let w = 0; w < 9; w++) { const x = adjust(s, l, found, `2027-0${w + 1}-10`, 'response'); s = x.strategy; l = {...l, changes: [...l.changes, ...x.changes]}; } assert.equal(s.prefs.infinity.category.demo, 1.3);
});
test('10b. one lucky post, a small group or plain noise changes nothing', () => {
  const reels = Array.from({length: 24}, (_, n) => reel(n, {}, n === 3 ? {shares: 900, comments: 400, reach: 90_000} : {shares: n * 7 % 5, comments: n * 5 % 4})), tags = Object.fromEntries(reels.map((r, n) => [r.id, tag(n % 2 ? 'demo' : 'problem')])); assert.equal(adjust(even, noLog, signals(posts(reels, tags, even), even), today, 'response').changes.length, 0);
  assert.ok(luck([0.5, 0.6, 0.4, 0.5, 0.5], [0.5, 0.4, 0.6, 0.5, 0.5]) > 0.5); const few = signals(posts(reels.slice(0, 8), tags, even), even); assert.ok(few.every((f) => f.verdict === 'few')); assert.ok(signals(many('demo').map((p) => ({...p, judged: {...p.judged!, reach: 3}})), even).every((f) => f.verdict === 'few'));
});
test('11. the two brands never share a number', () => {
  const a = posts([reel(0), reel(1, {project: 'orbit'}, {reach: 999})], {}, even), d = {posts: a, leads: [{date: '2026-12-20', brand: 'orbit' as const, word: 'W1', stage: 'qualified' as const, count: 3, value: null}], visits: [], strategy: even, log: noLog, signals: [], research, competitors: files.competitors().competitors, audiences};
  const i = report('weekly', 'infinity', '2026-12-26', d), o = report('weekly', 'orbit', '2026-12-26', d), get = (r: typeof i, k: string) => r.numbers.find((x) => x.name === k)!.value; assert.equal(get(i, 'People reached'), '80'); assert.equal(get(o, 'People reached'), '999'); assert.equal(get(i, 'Qualified leads'), 'Not known'); assert.equal(get(o, 'Qualified leads'), '3'); assert.ok(!JSON.stringify(i).includes('CallMissed')); for (const r of [i, o]) assert.equal(r.six.length, 6);
});
test('12. a missing number stays missing, and an unproven lead is given to no reel', () => {
  assert.equal(rate(3, 0), null); assert.equal(rate(null, 9), null); assert.deepEqual(ratesOf(null), {engagement: null, like: null, share: null, save: null}); assert.equal(ratesOf({at: 0, views: 1, reach: 10, likes: 2, watched: null}).engagement, null); assert.equal(funnel([], []).qualified, null); assert.equal(funnel([], []).conversion, null);
  const a = posts([reel(0, {word: 'OPEN'}), reel(1, {word: 'OPEN'}), reel(2, {word: 'ONE'}), reel(3, {readings: []})], {}, even), lead = (word: string | null) => ({date: today, brand: 'infinity' as const, word, stage: 'message' as const, count: 1, value: null}); assert.equal(credit(lead('OPEN'), a), null); assert.equal(credit(lead(null), a), null); assert.equal(credit(lead('ONE'), a)!.id, 'r2'); assert.equal(a[3].now, null); assert.equal(compare(a, () => 'x')[0].counted, 3);
});
test('the judge gets no scores of ours, and a half answer is refused', async () => {
  let asked = ''; const full = {ideas: [{id: 'chair', marks: all(COMPONENTS, 70), hooks: idea().hooks.map(() => all(HOOK_MARKS, 7)), why: 'Clear.'}]}, got = await judge(async (p) => { asked = p; return JSON.stringify(full); }, [idea({expected: 'SECRET HOPE'})], audiences, [], '.'); assert.equal(got[0].marks!.intent, 70); assert.ok(!asked.includes('SECRET HOPE')); await assert.rejects(judge(async () => '{"ideas":[]}', [idea()], audiences, [], '.'), /no full score/); assert.ok(alike('No flour this morning', 'This morning there is no flour') > 0.9);
});
