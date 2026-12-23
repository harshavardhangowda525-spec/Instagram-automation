/** The daily loop: write → check → stills → review → render → ask you → publish → confirm → learn. */
import {existsSync} from 'node:fs';
import {allLines, type Project, type Reel} from '../video/daily/spec.ts';
import {type Draft, fullCaption} from './rules.ts';
import {MARKS, type Past, passes, reviewFrames, type Runner, writeDraft} from './claude.ts';
import {type Config, redact} from './config.ts';
import {keep} from './cohorts.ts';
import type {Db, Post} from './db.ts';
import {briefFor, DAY, lengthOf, lessonsOf, measure, type Plan, planFor, report, study} from './growth.ts';
import {type Poster, Refused} from './instagram.ts';
import type {Button, Incoming, Telegram} from './telegram.ts';

type Deps = {cfg: Config; db: Db; tg: Pick<Telegram, 'say' | 'video' | 'answer' | 'clearButtons'>; ig: Poster | null; claude: Runner; render: (id: number, r: Reel, samples: number, on?: Progress) => Promise<string>; frames: (id: number, r: Reel, on?: Progress) => Promise<{dir: string; spoken: string}>; work: string; notify?: (kind: 'started' | 'ready' | 'live' | 'problem', p: Post) => void; now?: () => Date; wait?: (ms: number) => Promise<void>};
export type Progress = (done: number, total: number) => void;
/** What the agent is doing this second. Every value is measured, never guessed: a step with no count has done 0 of 0. */
export type Live = {id: number; project: Project; stage: 'write' | 'stills' | 'check' | 'render' | 'post'; text: string; done: number; total: number; round: number; since: number};
/** The reviewer's last answer, for the page. */
export type Marks = {id: number; scores: Record<string, number>; fixes: string[]; passed: boolean};
const pad = (n: number) => String(n).padStart(2, '0');
export const dayOf = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const timeOf = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
const LATE = 3 * 3_600_000;
/** Buffer's help pages say Instagram allows 25 posts in 24 hours. */
export const MOST = 25;
export const HELP = `I make reels every day and send them here. Nothing is posted unless you approve it.

/make orbit or /make website: make one now
/status: what is happening
/pause and /resume: stop or restart everything
To change a reel, press Remake, or reply to it and say what to change.`;

export class Agent {
  d: Deps; busy = false; rest = 0; publishing = false; live: Live | null = null; marks: Marks | null = null;
  constructor(d: Deps) { this.d = d; }
  now = () => this.d.now?.() ?? new Date();
  paused = () => this.d.db.kv('paused') === 'yes';
  private say = (t: string, rows?: Button[][]) => this.d.tg.say(t, rows).catch((e) => { console.error(redact((e as Error).message)); return null; });

  private step(p: Post, stage: Live['stage'], text: string, round = 0): Progress { const l: Live = {id: p.id, project: p.project, stage, text, done: 0, total: 0, round, since: Date.now()}; this.live = l; return (done, total) => { l.done = done; l.total = total; }; }
  /** The daily start time. Set on the page; until then, MAKE_AT. */
  makeAt = () => this.d.db.kv('makeAt') ?? this.d.cfg.makeAt;
  setMakeAt(t: string) { if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(t)) return 'That is not a time.'; this.d.db.setKv('makeAt', t); return `New reels will start at ${t} every day.${this.d.db.kv('planned') === dayOf(this.now()) ? ' Today\'s have already started, so this begins tomorrow.' : ''}`; }

  /** How many reels to make each day. Set on the page; until then, REELS_PER_DAY. */
  perDay = () => Number(this.d.db.kv('perDay') ?? this.d.cfg.perDay);
  max = () => Math.max(this.d.cfg.maxPerDay, this.perDay());
  setPerDay(n: number) { if (!Number.isInteger(n) || n < 1 || n > MOST) return `Choose a number from 1 to ${MOST}.`; this.d.db.setKv('perDay', String(n)); return `I will make ${n} reel${n === 1 ? '' : 's'} a day.${this.d.db.kv('planned') === dayOf(this.now()) ? ' Today\'s have already started, so this begins tomorrow.' : ''}`; }
  /** Trial reels: Instagram shows the reel to people who don't follow you, and to your followers only if it does well. */
  trial = () => !!this.d.ig?.trials && this.d.cfg.publishing && this.d.db.kv('trial') !== 'off';
  setTrial(on: boolean) { this.d.db.setKv('trial', on ? 'on' : 'off'); return on ? 'New reels will go out as trials first.' : 'New reels will go straight to everyone.'; }
  /** Posting without asking. The owner asked for this on 23 December 2026, so it is on with Buffer. One press on the page turns it off. */
  auto = (project: Project) => this.d.cfg.publishing && !!this.d.ig && (this.d.ig.schedule ? this.d.db.kv('auto') !== 'off' : this.d.cfg.autoPublish[project]);
  async setAuto(on: boolean) {
    this.d.db.setKv('auto', on ? 'on' : 'off'); this.d.db.setKv('fails', '0'); if (on) return `New reels will be posted by themselves, ${this.perDay()} a day.`;
    const left = await this.takeBack(); for (const p of this.d.db.by('approved')) this.d.db.set(p.id, {status: 'waiting', post_at: null}); return left ? `New reels will ask you first. I could not take back ${left} from Buffer, so remove ${left === 1 ? 'it' : 'them'} there.` : 'Every reel will ask you first again.';
  }
  /** Takes scheduled reels back from Buffer, so that nothing goes out. Returns how many it could not take back. */
  async takeBack(ids = this.d.db.by('scheduled').map((p) => p.id)) {
    let left = 0; for (const id of ids) { const p = this.d.db.get(id)!; if (p.post_at! < this.now().getTime() + 60_000) { left++; continue; } try { await this.d.ig!.cancel!(p.media_id!); this.d.db.move(id, ['scheduled'], 'approved'); this.d.db.set(id, {media_id: null, container_id: null}); } catch (e) { left++; console.error(redact((e as Error).message)); } } return left;
  }
  private cached: {at: number; key: string; r: ReturnType<typeof report>} | null = null;
  growth() { const key = `${this.perDay()} ${this.d.db.kv('metrics')} ${this.d.db.kv('lessons')?.length}`, t = Date.now(); if (!this.cached || this.cached.key !== key || t - this.cached.at > 20_000) this.cached = {at: t, key, r: report(this.d.db, this.d.cfg.goal, this.perDay(), this.now().getTime())}; return this.cached.r; }
  /** Starts or stops posting. Reels approved for later wait for a new yes if posting stops. */
  connect(ig: Poster | null, on = !!ig) { this.d.ig = ig; this.d.db.setKv('fails', '0'); this.d.cfg.publishing = on; if (!on) for (const p of this.d.db.by('approved')) this.d.db.set(p.id, {status: 'waiting', post_at: null}); }

  /** After a crash or a restart: redo unfinished work, and find out what happened to a half-done post. */
  async recover() {
    for (const p of this.d.db.by('making')) this.d.db.set(p.id, {status: 'queued'});
    for (const p of this.d.db.by('publishing')) await this.settle(p, 'The agent stopped while posting.');
  }
  /** Adds today's posts once, at or after the start time. If the computer was off at that time, it catches up. */
  plan() {
    const {db, cfg} = this.d, now = this.now(), day = dayOf(now); if (this.paused() || timeOf(now) < this.makeAt() || db.kv('planned') === day) return;
    db.setKv('planned', day); const n = Math.min(this.perDay() - db.by('queued').length, this.max() - db.onDay(day).length); // Unmade reels from yesterday count, so a slow computer never builds up a pile.
    for (let i = 0; i < n; i++) { const p = db.add({project: cfg.daily[i % cfg.daily.length], source: 'schedule', day}); if (!i) this.d.notify?.('started', p); }
  }
  request(project: Project, note?: string): string {
    const day = dayOf(this.now()); if (this.d.db.onDay(day).length >= this.max()) return `That would be more than ${this.max()} reels today, which is the limit.`;
    const p = this.d.db.add({project, source: 'you', day, note}); return `Making reel ${p.id} for ${project}. I'll send it here when it's ready.`;
  }

  /** Makes the next queued reel. One at a time, because rendering uses the whole computer. */
  async makeNext() {
    const {db, cfg} = this.d, p = db.by('queued')[0]; if (!p || this.busy || this.paused() || Date.now() < this.rest) return; this.busy = true; const began = Date.now();
    try {
      if (p.tries >= 3) throw new Error(p.error ?? 'it stopped 3 times without finishing');
      this.marks = null; db.set(p.id, {status: 'making', tries: p.tries + 1}); const plan = (p.plan ? JSON.parse(p.plan) : planFor(p.project, db)) as Plan; db.set(p.id, {plan: JSON.stringify(plan)}); let note = p.note, best: {draft: Draft; scores: string} | null = null, why = '';
      for (let round = 0; round <= cfg.maxRemakes; round++) {
        this.step(p, 'write', round ? 'Rewriting it to fix what the review found' : p.tries && p.error ? `Writing the script again. Last time: ${p.error.slice(0, 200)}` : 'Writing the script and the caption', round); const draft = await writeDraft(this.d.claude, p.project, this.past(p.id), note, this.d.work, {opening: plan.opening, second: plan.second, paper: plan.paper, brief: briefFor(p.project, plan, db)}, (t) => { if (this.live) this.live.text = t; }); db.set(p.id, {idea: draft.idea, draft: JSON.stringify(draft)});
        const f = await this.d.frames(p.id, {project: p.project, scenes: draft.scenes, world: plan.world, paper: plan.paper}, this.step(p, 'stills', 'Recording the voices and drawing test pictures', round)); this.step(p, 'check', 'Scoring the test pictures', round); const s = await reviewFrames(this.d.claude, f.dir, JSON.stringify(draft.scenes), f.spoken, p.project);
        this.marks = {id: p.id, scores: Object.fromEntries(MARKS.map((k) => [k, s[k]])), fixes: s.fixes, passed: passes(s)}; const scores = MARKS.map((k) => `${k} ${s[k]}`).join(', ');
        if (passes(s)) { best = {draft, scores}; break; }
        why = `${scores}. ${s.fixes.join(' ')}`; note = `${p.note ? `${p.note}\n` : ''}Your last version, as JSON: ${JSON.stringify(draft)}\nThe reviewer scored it ${scores}. Fix: ${s.fixes.join(' ')}`;
      }
      if (!best) { db.set(p.id, {status: 'rejected', error: why.slice(0, 1500)}); await this.say(`Reel ${p.id} (${p.project}) was dropped. It didn't reach 8 out of 10 after ${cfg.maxRemakes} remakes.\n\nLast scores: ${why}`); return; }
      const video = await this.d.render(p.id, {project: p.project, scenes: best.draft.scenes, world: plan.world, paper: plan.paper}, cfg.samples, this.step(p, 'render', 'Making the full video')), auto = this.auto(p.project);
      const q = db.set(p.id, {status: auto ? 'approved' : 'waiting', draft: JSON.stringify(best.draft), idea: best.draft.idea, caption: fullCaption(best.draft), video, seconds: lengthOf(video), trial: auto && this.trial() ? 1 : 0, scores: best.scores, post_at: auto ? this.slot() : null, error: null});
      db.setKv('took', String(Date.now() - began)); await this.show(q, best.draft, auto); this.d.notify?.('ready', q);
    } catch (e) {
      const m = redact((e as Error).message);
      // Your Claude plan is used up for now. That is not the reel's fault, so wait half an hour and carry on.
      if (/usage limit|rate limit|limit reached|hit your .*limit|overloaded|\b(429|529)\b/i.test(m)) { this.rest = Date.now() + 1_800_000; db.set(p.id, {status: 'queued', tries: p.tries, error: `Waiting for your Claude plan: ${m.slice(0, 300)}`}); return; }
      const again = p.tries + 1 < 3; db.set(p.id, {status: again ? 'queued' : 'failed', error: m.slice(0, 1500)});
      if (!again) this.d.notify?.('problem', p); if (!again) await this.say(`Reel ${p.id} (${p.project}) failed 3 times, so I stopped.\n\n${m.slice(0, 800)}`); else console.error(`reel ${p.id}: ${m}`);
    } finally { this.busy = false; if (this.live?.stage !== 'post') this.live = null; }
  }
  private past = (skip: number): Past[] => this.d.db.recent(60).filter((x) => x.id !== skip).map((x) => { const m = this.d.db.metrics(x.id), r = m && Object.entries(m).filter(([, v]) => v !== null).map(([k, v]) => `${k} ${v}`).join(', '); return {idea: x.idea!, project: x.project, result: r || undefined}; });
  private async show(p: Post, d: Draft, auto: boolean) {
    const b = (text: string, a: string) => ({text, data: `${a}:${p.id}:${p.remakes}`}), direct = this.d.cfg.publishing && !!this.d.ig;
    const sent = await this.d.tg.video(p.video!, `Reel ${p.id} for ${p.project}\nScores: ${p.scores}`, auto ? [[b('Stop this post', 'drop')]] : [direct ? (this.trial() ? [b('Approve as a trial', 'trial'), b(`Trial at ${this.slotText()}`, 'tslot'), b('Post to everyone', 'now')] : [b('Approve and post', 'now'), b(`Post at ${this.slotText()}`, 'slot')]) : [b('Approve', 'now')], [b('Remake', 'remake'), b('Drop', 'drop')]]);
    this.d.db.setKv(`msg:${sent.message_id}`, String(p.id));
    await this.say(`Reel ${p.id}\n\nFor: ${d.brief.who}\nMessage: ${d.brief.takeaway}\nAction: ${d.brief.action}\nProof: ${d.brief.proof}\nIdea: ${d.brief.visual}\n\nVoice:\n${allLines({project: p.project, scenes: d.scenes}).flat().map((l) => `${l.who}: ${l.text}`).join('\n')}\n\nCaption:\n${p.caption}${auto ? `\n\nAuto-publish is on for ${p.project}. This goes out at ${timeOf(new Date(p.post_at!))} unless you stop it.` : ''}`);
  }
  /** The day's posting times: spread evenly from 9 in the morning to 9 at night, or POST_AT for one reel a day. */
  times(): number[] { const n = this.perDay(), [h, m] = this.d.cfg.postAt.split(':').map(Number); return n < 2 ? [h * 60 + m] : Array.from({length: n}, (_, i) => Math.round((540 + (720 * i) / (n - 1)) / 5) * 5); }
  /** The next free time, at least 10 minutes away. */
  slot() {
    const taken = new Set(this.d.db.by('approved', 'scheduled', 'publishing').map((p) => p.post_at)), soon = this.now().getTime() + 600_000; let at = 0;
    for (let day = 0; day < 60; day++) for (const t of this.times()) { const d = new Date(this.now()); d.setDate(d.getDate() + day); d.setHours(0, t, 0, 0); at = d.getTime(); if (at >= soon && !taken.has(at)) return at; } return at;
  }
  slotText = () => { const d = new Date(this.slot()); return `${timeOf(d)}${dayOf(d) === dayOf(this.now()) ? '' : ` on ${d.toLocaleDateString('en-IN', {weekday: 'long'})}`}`; };

  async handle(i: Incoming) {
    const {db, tg, cfg} = this.d;
    if (i.kind === 'button') {
      const [a, id, version] = i.data.split(':'), p = db.get(Number(id)); if (!p) return void (await tg.answer(i.id, 'I no longer have that reel.'));
      if (Number(version) !== p.remakes) return void (await tg.answer(i.id, 'That is an older version of this reel.'));
      if (a === 'posted') { const ok = db.move(p.id, ['handed'], 'posted'); await tg.answer(i.id, ok ? 'Noted.' : 'Already noted.'); if (ok) await tg.clearButtons(i.message); return; }
      if (a === 'drop' && p.status === 'scheduled' && await this.takeBack([p.id])) return void (await tg.answer(i.id, 'I could not take it back from Buffer. Remove it there.'));
      if (a === 'drop') { const ok = db.move(p.id, ['waiting', 'approved'], 'rejected'); await tg.answer(i.id, ok ? 'Dropped.' : `Too late: it is ${p.status}.`); if (ok) await tg.clearButtons(i.message); return; }
      if (a === 'remake') { await tg.answer(i.id); await this.remake(p, 'Make a clearly different version: new hook, new trade, new angle.', i.message); return; }
      if (a === 'now' || a === 'slot' || a === 'trial' || a === 'tslot') {
        const direct = cfg.publishing && !!this.d.ig;
        if (!direct) { const ok = db.move(p.id, ['waiting'], 'handed'); await tg.answer(i.id, ok ? 'Approved.' : `It is already ${p.status}.`); if (ok) { await tg.clearButtons(i.message); await this.say(`Reel ${p.id} is approved. Save the video above and post it, then press Posted. The next message is the caption, ready to copy.`, [[{text: 'Posted', data: `posted:${p.id}:${p.remakes}`}]]); await this.say(p.caption!); } return; }
        const soon = a === 'now' || a === 'trial', trial = a[0] === 't'; if (trial && !this.d.ig!.trials) return void (await tg.answer(i.id, 'Trial reels need Buffer.')); const at = soon ? this.now().getTime() : this.slot(); if (!db.move(p.id, ['waiting'], 'approved')) return void (await tg.answer(i.id, `It is already ${p.status}.`));
        db.set(p.id, {post_at: at, trial: trial ? 1 : 0}); await tg.answer(i.id, 'Approved.'); await tg.clearButtons(i.message); await this.say(soon ? `Posting reel ${p.id} now${trial ? ' as a trial' : ''}.` : `Reel ${p.id} will be posted on ${dayOf(new Date(at))} at ${timeOf(new Date(at))}.`);
      } return;
    }
    const [cmd, arg] = i.text.toLowerCase().split(/\s+/);
    if (i.replyTo) { const p = db.get(Number(db.kv(`msg:${i.replyTo}`) ?? 0)); if (p) return void (await this.remake(p, `The owner asked for this change: ${i.text}`, i.replyTo)); }
    if (cmd === '/make') return void (await this.say(arg === 'orbit' || arg === 'website' ? this.request(arg) : 'Send /make orbit or /make website.'));
    if (cmd === '/pause') { db.setKv('paused', 'yes'); const left = await this.takeBack(); return void (await this.say(left ? `Paused. But ${left} scheduled reel${left === 1 ? ' is' : 's are'} still in Buffer. Remove ${left === 1 ? 'it' : 'them'} there to stop ${left === 1 ? 'it' : 'them'}.` : 'Paused. Nothing will be made or posted until you resume.')); }
    if (cmd === '/resume') { db.setKv('paused', 'no'); return void (await this.say('Running again.')); }
    if (cmd === '/status') return void (await this.say(this.status()));
    await this.say(HELP);
  }
  /** The owner's own caption. Only while the reel still waits for a yes, and only for the version on screen. */
  editCaption(id: number, version: number, text: string) {
    const p = this.d.db.get(id), t = text.trim(); if (!p || p.status !== 'waiting' || p.remakes !== version) return 'This reel has moved on, so the caption was not changed.';
    if (!t) return 'The caption is empty, so it was not changed.'; if (t.length > 2200) return `Instagram allows 2,200 characters. This has ${t.length}.`; if ((t.match(/#[\p{L}\p{N}_]+/gu) ?? []).length > 30) return 'Instagram allows 30 hashtags.';
    this.d.db.set(id, {caption: t}); return 'Caption saved.';
  }
  /** A change typed on the page. */
  async change(id: number, text: string) { const p = this.d.db.get(id); if (p) await this.remake(p, `The owner asked for this change: ${text}`, 0); }
  private async remake(p: Post, note: string, message: number) {
    if (p.remakes >= this.d.cfg.maxRemakes) return void (await this.say(`Reel ${p.id} has already been remade ${p.remakes} times, which is the limit. Drop it or send /make ${p.project}.`));
    if (!this.d.db.move(p.id, ['waiting'], 'queued')) return void (await this.say(`Reel ${p.id} is ${p.status}, so it can't be remade.`));
    this.d.db.set(p.id, {remakes: p.remakes + 1, tries: 0, note: `${note}\nThe version to change, as JSON: ${p.draft}`}); await this.d.tg.clearButtons(message); await this.say(`Remaking reel ${p.id}. I'll send the new version here.`);
  }
  status() {
    const {db, cfg} = this.d, today = db.onDay(dayOf(this.now())), open = db.by('queued', 'making', 'waiting', 'approved', 'scheduled', 'publishing', 'handed', 'check');
    return [this.paused() ? 'Paused.' : `Running. New reels at ${this.makeAt()}: ${this.perDay()} a day.`, `Posting: ${!cfg.publishing || !this.d.ig ? 'by hand' : this.auto('orbit') ? 'by itself' : 'by me, after you approve'}.`, `Made or asked for today: ${today.length} of ${this.max()}.`, '', ...(open.length ? open.map((p) => `Reel ${p.id}, ${p.project}: ${p.status}${p.status === 'approved' && p.post_at ? ` for ${dayOf(new Date(p.post_at))} ${timeOf(new Date(p.post_at))}` : ''}`) : ['Nothing in progress.'])].join('\n');
  }

  /** Overdue reels get new times when posting by itself, so they never go out together. */
  async publishDue() {
    const {db, cfg, ig} = this.d; if (!ig || !cfg.publishing || this.publishing || this.paused()) return; this.publishing = true;
    try {
      const now = this.now().getTime();
      await this.confirm();
      // Buffer's free plan holds 10 at a time. The rest wait here for a free place.
      const next = ig.schedule && db.by('scheduled').length < 10 ? db.by('approved').filter((p) => p.post_at && p.post_at > now + 180_000 && p.post_at < now + DAY).sort((a, b) => a.post_at! - b.post_at!)[0] : null;
      if (next && db.move(next.id, ['approved'], 'publishing')) await this.publish(db.get(next.id)!, next.post_at!);
      for (const p of db.by('approved')) {
        if (!p.post_at || p.post_at > now) continue;
        if (now - p.post_at > 1_200_000 && this.auto(p.project)) { db.set(p.id, {post_at: this.slot()}); continue; }
        if (now - p.post_at > LATE) { db.set(p.id, {status: 'waiting', post_at: null}); await this.say(`Reel ${p.id} missed its time because the agent was off. I haven't posted it.`, [[{text: `Post at ${this.slotText()}`, data: `${p.trial ? 'tslot' : 'slot'}:${p.id}:${p.remakes}`}, {text: 'Post now', data: `${p.trial ? 'trial' : 'now'}:${p.id}:${p.remakes}`}], [{text: 'Drop', data: `drop:${p.id}:${p.remakes}`}]]); continue; }
        if (db.move(p.id, ['approved'], 'publishing')) await this.publish(db.get(p.id)!);
      }
    } finally { this.publishing = false; if (this.live?.stage === 'post') this.live = null; }
  }
  /** Nothing is live until the last call. Any doubt about that call goes to settle(), which looks before it speaks. */
  private async publish(p: Post, later?: number) {
    const {db, cfg} = this.d, ig = this.d.ig!, wait = this.d.wait ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)));
    try {
      this.step(p, 'post', later ? `Giving it to Buffer for ${timeOf(new Date(later))}` : 'Uploading the video to Instagram'); if (!p.video || !existsSync(p.video)) throw new Error('the video file is missing');
      if ((await ig.room()) < 1) throw new Error('Instagram says the daily posting limit is reached');
      const c = await ig.container(p.caption!, cfg.aiLabel, 1200, !!p.trial); db.set(p.id, {container_id: c}); await ig.upload(c, p.video); this.step(p, 'post', 'Uploaded. Instagram is preparing it');
      let s = await ig.state(c); for (let i = 0; i < 60 && (s.state === 'IN_PROGRESS' || s.state === 'unknown'); i++) { await wait(10_000); s = await ig.state(c); }
      if (s.state !== 'FINISHED') throw new Error(`Instagram did not accept the video: ${s.detail}`);
    } catch (e) { return this.notPosted(p, e as Error); }
    if (later) {
      try { this.held(p.id, await ig.schedule!(db.get(p.id)!.container_id!, later)); } catch (e) { if (e instanceof Refused) return this.notPosted(p, e); await this.settle(db.get(p.id)!, (e as Error).message); } return;
    }
    this.step(p, 'post', 'Publishing it and checking that it is live'); try { await this.wentLive(p.id, await ig.publish(db.get(p.id)!.container_id!)); } catch (e) { if (e instanceof Refused) return this.notPosted(p, e); await this.settle(db.get(p.id)!, (e as Error).message); }
  }
  private held(id: number, post: string) { this.d.db.set(id, {status: 'scheduled', media_id: post, error: null}); this.d.db.setKv('fails', '0'); if (this.paused() || !this.d.ig) void this.takeBack([id]); }
  /** Asks Buffer how the reels whose time has passed went. A few times a day, because requests are limited. */
  private async confirm() {
    const {db, ig} = this.d, now = this.now().getTime(), due = db.by('scheduled').filter((p) => p.post_at! < now - 240_000); if (!due.length || !ig?.check || now - Number(db.kv('checked') ?? 0) < (this.perDay() > 4 ? 3 * 3_600_000 : 1_800_000)) return; db.setKv('checked', String(now));
    const got = await ig.check(due.map((p) => p.media_id!), Math.min(...due.map((p) => p.updated_at)) - 3_600_000);
    for (const p of due) { const g = got.get(p.media_id!); if (g?.status === 'sent') await this.wentLive(p.id, p.media_id!, p.post_at!); else if (g?.status === 'error') await this.notPosted(p, new Refused(`Instagram did not accept it: ${g.error ?? 'Buffer gave no reason'}`)); else if (now - p.post_at! > 6 * 3_600_000) { db.set(p.id, {status: 'check', error: 'Buffer has not said whether it went out.'}); this.d.notify?.('problem', p); await this.say(`Please check Instagram for reel ${p.id}. Buffer has not said whether it went out. I won't try again, because that could post it twice.`); } }
  }
  /** Hands-free posting must not stop for one bad answer, and must not go on after three in a row. */
  private async notPosted(p: Post, e: Error) {
    const {db} = this.d; if (this.auto(p.project)) {
      if (p.trial && /trial/i.test(e.message)) { db.setKv('trial', 'off'); db.set(p.id, {status: 'approved', trial: 0, post_at: this.slot(), container_id: null, media_id: null}); for (const q of db.by('approved')) db.set(q.id, {trial: 0}); return void (await this.say(`Instagram does not let this account use trial reels yet, so reels now go to everyone. ${redact(e.message)}`)); }
      const n = Number(db.kv('fails') ?? 0) + 1; db.setKv('fails', String(n)); if (n < 3) { db.set(p.id, {status: 'approved', post_at: this.slot(), container_id: null, media_id: null, error: redact(e.message)}); return; }
      db.setKv('auto', 'off'); for (const q of db.by('approved')) db.set(q.id, {status: 'waiting', post_at: null}); await this.say('Posting failed 3 times in a row, so I stopped posting by myself. Fix the reason below, then turn it on again under Instagram.');
    }
    const m = redact(e.message) + (p.trial && e instanceof Refused ? ' If your account can\'t use trial reels yet, press Post to everyone.' : ''); this.d.db.set(p.id, {status: 'waiting', post_at: null, container_id: null, media_id: null, error: m}); this.d.notify?.('problem', p); await this.say(`Reel ${p.id} was not posted: ${m}\n\nNothing went live. Try again when you're ready.`, [[{text: 'Try again now', data: `${p.trial ? 'trial' : 'now'}:${p.id}:${p.remakes}`}, {text: 'Drop', data: `drop:${p.id}:${p.remakes}`}]]);
  }
  private async wentLive(id: number, media: string, at = this.now().getTime()) {
    this.d.db.set(id, {status: 'published', media_id: media, error: null, live_at: at}); const link = await this.d.ig!.permalink(media).catch(() => null); if (link) this.d.db.set(id, {permalink: link}); this.d.db.setKv('fails', '0'); const now = this.d.db.get(id)!; if (!this.auto(now.project)) this.d.notify?.('live', now);
    await this.say(link ? `Reel ${id} is live: ${link}` : `Reel ${id} is posted. Instagram hasn't given me its link yet.`);
  }
  /** Finds out whether a post went live. Never publishes, so it can never post twice. */
  private async settle(p: Post, why: string) {
    const {db, ig} = this.d; let found: {id: string; scheduled?: boolean} | null = null, state = 'unknown';
    if (ig) { found = await ig.find(p.caption ?? '', p.updated_at - 3_600_000).catch(() => null); if (p.container_id) state = (await ig.state(p.container_id)).state; }
    if (found?.scheduled) return this.held(p.id, found.id);
    if (found) return this.wentLive(p.id, found.id);
    const q = db.set(p.id, {status: 'check', error: redact(why).slice(0, 1000)}); this.d.notify?.('problem', q);
    await this.say(`Please check Instagram for reel ${p.id}. ${redact(why)}\n\n${state === 'PUBLISHED' ? 'Instagram says it was published, but I can\'t find the post.' : 'I can\'t confirm whether it went live.'} I won't try again, because that could post it twice.`);
  }
  /** Once a day, saves the numbers Instagram reports for posts from the last 30 days. The writer sees them. */
  async learn() {
    const {db, ig} = this.d, day = dayOf(this.now()); if (!ig || db.kv('metrics') === day) return; db.setKv('metrics', day);
    const live = db.by('published').filter((p) => p.media_id && this.now().getTime() - (p.live_at ?? p.updated_at) < 30 * 86_400_000), got = await ig.numbers(live.map((p) => p.media_id!));
    for (const p of live) { const m = got.get(p.media_id!); if (m) db.saveMetrics(p.id, day, {at: this.now().getTime(), ...m}); }
    // New lessons only when new reels are old enough to judge.
    const all = measure(db), last = lessonsOf(db); if (all.length >= 3 && all.length !== last?.count) { const l = await study(this.d.claude, all, this.d.cfg.goal, last, this.d.work, this.now().getTime()); if (last && !db.kv('changes')) keep(db, last); db.setKv('lessons', JSON.stringify(l)); keep(db, l); }
  }
}
