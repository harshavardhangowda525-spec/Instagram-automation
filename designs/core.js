/* A sample day, shared by all five designs. Each design only decides how it looks, is laid out and moves. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = $('#root'), view = $('#view');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const esc = (s) => String(s).replace(/[<>&"]/g, (c) => `&#${c.charCodeAt(0)};`);
const STAGES = [['write', 'Write'], ['voice', 'Voices'], ['stills', 'Test pictures'], ['check', 'Check'], ['render', 'Render'], ['ask', 'Your OK'], ['post', 'Post']];
const NAME = Object.fromEntries(STAGES), at = (k) => STAGES.findIndex((s) => s[0] === k);
const DOING = {write: 'Writing the script', voice: 'Recording the voices', stills: 'Drawing test pictures', check: 'Checking the reel', render: 'Making the full video', ask: 'Waiting for you', post: 'Posting on Instagram'};
const REELS = {
  orbit: {id: 5, kind: 'orbit', name: 'Orbit', title: 'Your garage is shut, 10 chats get no reply', head: 'Your garage is shut,\n10 chats get no reply', frames: 752, scores: {Purpose: 8, Hook: 8, Motion: 8, Texture: 8, Clarity: 8}, caption: 'Your garage is shut, but riders still ask.\nOrbit is coming soon. Follow @infinitywebapps.\n\n#Bengaluru #BikeGarage',
    lines: [['Narrator', 'You are having dinner after a long day.'], ['Customer', 'Going to another garage.'], ['Narrator', 'One repair job gone while you ate.'], ['Aria', 'Yes, 10 AM is free for a scooter repair.']]},
  website: {id: 6, kind: 'website', name: 'Website', title: 'Garage owners: no website, one job lost', head: 'Garage owners: no\nwebsite, one job lost', frames: 642, scores: {Purpose: 9, Hook: 8, Motion: 8, Texture: 8, Clarity: 8}, caption: 'No website, no way to find you.\nWebsites at ₹10,000. DM us.\n\n#Bengaluru #BikeGarage',
    lines: [['Narrator', 'You were open, but this rider could not tell.'], ['Customer', 'Took my bike elsewhere.'], ['Narrator', 'With your own website, the next one can check and ring you.'], ['Narrator', 'We build it for you, here in Bengaluru.']]},
};
const RESULTS = [['Salon phone rings all day', 'Orbit', 4210, 9.4, 88, 41, 7], ['No page for your bakery', 'Website', 3180, 7.8, 52, 30, 0], ['Missed call at the clinic', 'Orbit', 2640, 8.9, 61, 22, 4], ['Your menu is only a photo', 'Website', 1920, 6.2, 27, 12, 0], ['Closed, but still asked', 'Orbit', 1510, 8.1, 34, 9, 2]];
const METRICS = [['Reach', 2, ''], ['Watch time', 3, ' s'], ['Saves', 4, ''], ['Shares', 5, ''], ['Waitlist', 6, '']];
const WEEK = [['Today', 'Orbit and a website reel, 17:00'], ['Wed', 'Orbit and a website reel'], ['Thu', 'Orbit and a website reel'], ['Fri', 'Orbit and a website reel'], ['Sat', 'Orbit and a website reel'], ['Sun', 'Orbit and a website reel'], ['Mon', 'Orbit and a website reel']];
const TABS = {results: 'Results', week: 'The week', launch: 'Orbit launch', learn: 'What it learned', health: 'Health'};
const S = {mode: 'running', reel: REELS.orbit, stage: 'write', done: 0, total: 0, mins: 0, text: '', typed: [], tab: 'results', metric: 0, status: {orbit: 'making', website: 'planned'}, waitlist: 48, enquiries: 6, live: 0, note: ''};
let D = null, run = 0, still = -1;

/* ---- small views, used by every design ---- */
const src = (r) => `media/${r.kind}.mp4`, strip = (r, i) => `background-image:url(media/${r.kind}-strip.jpg);background-position:${(i / 9) * 100}% 0`;
const clock = () => `${17 + Math.floor(S.mins / 60)}:${String(Math.floor(S.mins % 60)).padStart(2, '0')}`;
const V = {
  bench: () => ({
    write: () => `<ol class="script">${S.reel.lines.map(([w, t], i) => `<li data-line="${i}">${S.typed[i] === undefined ? '' : `<b>${w}</b> ${esc(S.typed[i])}`}</li>`).join('')}</ol>`,
    voice: () => `<div class="wave">${Array.from({length: 64}, (_, i) => `<i style="height:${Math.round(14 + 80 * Math.abs(Math.sin(i * 1.7) * Math.sin(i * 0.31 + S.reel.id)))}%"></i>`).join('')}</div><p data-t="say"></p>`,
    stills: () => `<div class="cells">${Array.from({length: 10}, (_, i) => `<i class="still" style="${strip(S.reel, i)}"></i>`).join('')}</div>`,
    check: () => `<div class="marks">${Object.keys(S.reel.scores).map((k) => `<div data-mark="${k}"><span>${k}</span><span><em></em></span><b></b></div>`).join('')}</div>`,
    render: () => '<div class="bar"><p data-t="frames"></p><div class="tr"><i></i><u></u></div></div>',
    ask: () => '<div class="dl"><p>The reel is finished. Nothing is posted until you say yes.</p><div class="btns"><button data-do="open">Watch it and decide</button></div></div>',
    post: () => '<div class="bar"><p data-t="upl"></p><div class="tr"><i></i><u></u></div></div>',
  })[S.stage](),
  lines: () => (S.stage === 'write' ? '' : S.reel.lines.map(([w, t]) => `<li><b>${w}</b> ${esc(t)}</li>`).join('')),
  pipe: () => STAGES.map(([k, n], i) => `<li data-stage="${k}" class="${i < at(S.stage) ? 'past' : i === at(S.stage) ? 'now' : 'next'}"><span>${n}</span></li>`).join(''),
  results: () => { const [, c, u] = METRICS[S.metric], rows = [...RESULTS].sort((a, b) => b[c] - a[c]), top = rows[0][c]; return `<div class="res"><div class="pick">${METRICS.map((m, i) => `<button data-metric="${i}" aria-pressed="${i === S.metric}">${m[0]}</button>`).join('')}</div><ul>${rows.map((r) => `<li><span>${r[0]}</span><b>${r[c].toLocaleString('en-IN')}${u}</b><i style="width:${(r[c] / top) * 100}%"></i></li>`).join('')}</ul></div>`; },
  week: () => `<ul class="days">${WEEK.map(([d, t]) => `<li><b>${d}</b><span>${t}</span></li>`).join('')}</ul>`,
  launch: () => `<div class="dl"><p><b class="big">${S.waitlist}</b>on the Orbit waitlist, 9 more than last week</p><p><b>Phase:</b> coming soon</p><p><b>Launch date:</b> not set, so there is no countdown</p><p><b>Website enquiries:</b> ${S.enquiries} this week</p></div>`,
  learn: () => '<div class="dl"><p><b>Late-evening scenes hold people longer.</b> Watch time was 9.4 seconds for the salon reel.</p><p><b>Next week:</b> it opens more reels after closing time, and keeps the first line under eight words.</p></div>',
  health: () => `<div class="dl"><p><b>Last run:</b> today, 17:00</p><p><b>Made today:</b> 2 of 4 allowed</p><p><b>Errors:</b> ${S.mode === 'error' ? 'the video tool stopped 3 times on this reel' : 'none'}</p><p><b>Instagram:</b> connected, posts only after your yes</p></div>`,
  info: () => V[S.tab](),
  tabs: () => Object.entries(TABS).map(([k, n]) => `<button data-tab="${k}" aria-pressed="${k === S.tab}">${n}</button>`).join(''),
  queue: () => ['orbit', 'website'].map((k) => { const r = REELS[k], st = S.status[k], w = {making: k === S.reel.kind ? DOING[S.stage] : 'Next', planned: 'Next', waiting: 'Needs your yes', posting: 'Posting now', live: 'Live on Instagram', skipped: 'Skipped'}[st]; return `<li data-reel="${k}" class="${st}"><div class="still thumb" style="${strip(r, k === 'orbit' ? 9 : 0)}"></div><div><b>${r.name}</b><p>${r.title}</p><p class="st">${w}</p>${st === 'waiting' ? '<div class="btns"><button data-do="open">Watch and decide</button></div>' : ''}</div></li>`; }).join(''),
};
const TITLE = () => ({loading: 'Connecting to the agent', empty: 'Nothing made yet today', error: `Reel ${S.reel.id} could not be made`, paused: 'Paused'})[S.mode] ?? (S.stage === 'ask' ? `Reel ${S.reel.id} is ready for you` : DOING[S.stage]);
const SUB = () => ({loading: 'This takes a second or two.', empty: 'It starts by itself at 17:00.', error: 'The video tool stopped 3 times. Nothing was posted.', paused: 'Nothing is made or posted until you resume.'})[S.mode] ?? S.note;
const T = {clock, title: TITLE, sub: SUB, reel: () => `Reel ${S.reel.id}, ${S.reel.name}`, reeltitle: () => S.reel.title, wait: () => S.waitlist, enq: () => S.enquiries, stage: () => NAME[S.stage], pause: () => (S.mode === 'paused' ? 'Resume' : 'Pause'), needs: () => { const n = Object.values(S.status).filter((x) => x === 'waiting').length; return n ? `${n} reel needs your yes` : 'Nothing needs you right now'; },
  say: () => '', frames: () => `${S.done} of ${S.total} pictures made`, upl: () => S.text};
/** Redraws text everywhere, and the bigger parts only when asked. */
const text = () => { for (const e of $$('[data-t]', root)) if (e.dataset.t !== 'say') { const v = String(T[e.dataset.t]()); if (e.textContent !== v) { e.textContent = v; D?.text?.(e, v); } } };
const draw = (...names) => { root.dataset.mode = S.mode; root.dataset.stage = S.stage; for (const e of $$('[data-c]', view)) if (!names.length || names.includes(e.dataset.c)) { const h = V[e.dataset.c](); if (e._h !== h) { e._h = h; e.innerHTML = h; } } text(); D?.draw?.(); };
const pct = () => (S.total ? S.done / S.total : 0);
const bar = () => { for (const b of $$('.bar .tr', view)) { b.children[0].style.width = `${pct() * 100}%`; b.children[1].style.left = `${pct() * 100}%`; } };
/** The 9:16 screen: the headline, then each test picture, then the video itself as it is made. */
const screen = () => { for (const m of $$('.vid.mon', view)) { const s = at(S.stage), k = S.reel.kind + (s < 2 ? `h${S.typed.length > 0}` : s < 4 ? `s${still}` : 'v'); if (m._k === k) continue; m._k = k; m.innerHTML = s < 2 ? `<p class="head">${S.stage === 'write' && !S.typed.length ? '' : S.reel.head}</p>` : s < 4 ? (still < 0 ? '' : `<div class="still" style="${strip(S.reel, still)}"></div>`) : `<video muted playsinline preload="auto" src="${src(S.reel)}"></video>`; } };

/* ---- the Jarvis cursor ---- */
const J = {x: 200, y: 200, vx: 0, vy: 0, goal: null, ghost: null, el: $('#cur'),
  point(g) { if (!g) return null; if (typeof g === 'function') return g(); const e = typeof g === 'string' ? $(g, root) : g; if (!e?.isConnected) return null; const r = e.getBoundingClientRect(), o = root.getBoundingClientRect(); return {x: r.left - o.left + Math.min(r.width * 0.5, 90), y: r.top - o.top + r.height * 0.55}; },
  frame() { const p = J.point(J.goal); if (p) { const w = root.clientWidth, h = root.clientHeight, tx = clamp(p.x, 6, w - 86), ty = clamp(p.y, 6, h - 58); if (calm) { J.x = tx; J.y = ty; } else { J.vx = (J.vx + (tx - J.x) * 0.045) * 0.76; J.vy = (J.vy + (ty - J.y) * 0.045) * 0.76; J.x += J.vx; J.y += J.vy; } J.el.style.transform = `translate(${J.x}px,${J.y}px)`; if (J.ghost) J.ghost.style.transform = `translate(${J.x - 30}px,${J.y - 40}px) rotate(${clamp(J.vx, -14, 14)}deg)`; } },
  async to(g, wait = 620) { J.goal = g; await nap(calm ? 60 : wait); }, tap() { J.el.classList.remove('tap'); void J.el.offsetWidth; J.el.classList.add('tap'); setTimeout(() => J.el.classList.remove('tap'), 460); }, show(v) { J.el.style.opacity = v ? 1 : 0; }};
let last = 0; const tick = (t) => { requestAnimationFrame(tick); if (document.hidden) return; J.frame(); D?.frame?.(t / 1000, Math.min(0.05, (t - last) / 1000)); last = t; };

/* ---- the sample day ---- */
const STOP = Symbol('stop'); const nap = async (ms) => { const mine = run; let left = ms; while (left > 0 || S.mode === 'paused') { await new Promise((r) => setTimeout(r, Math.min(80, Math.max(left, 16)))); if (mine !== run) throw STOP; if (S.mode !== 'paused') left -= 80; } if (mine !== run) throw STOP; };
/** Waits for an animation, but stops if the day was restarted meanwhile. */
const moment = async (f) => { const mine = run; await f?.call(D); if (mine !== run) throw STOP; };
const MINS = {write: [0, 4], voice: [4, 6], stills: [6, 11], check: [11, 13], render: [13, 34], ask: [34, 34], post: [35, 37]};
const go = async (k, note) => { const early = S.reel.kind === 'website' ? 38 : 0; S.stage = k; S.note = note; S.done = S.total = 0; S.mins = MINS[k][0] + early; if (k === 'post') S.text = ''; draw(); screen(); await J.to(`[data-stage=${k}]`, 560); J.tap(); await nap(260); return (f) => { S.mins = MINS[k][0] + early + (MINS[k][1] - MINS[k][0]) * f; text(); }; };
async function build(r) {
  S.reel = r; S.status[r.kind] = 'making'; S.typed = []; still = -1;
  let t = await go('write', 'Every line follows your honesty rules.');
  for (let i = 0; i < r.lines.length; i++) { const full = r.lines[i][1]; J.goal = `[data-line="${i}"]`; await nap(300); for (let n = 2; n < full.length + 2; n += 2) { S.typed[i] = full.slice(0, n); const li = $(`[data-line="${i}"]`, view); if (li) { li.innerHTML = `<b>${r.lines[i][0]}</b> <span class="caret">${esc(S.typed[i])}</span>`; const c = li.lastChild; J.goal = () => { const b = [...c.getClientRects()].at(-1), o = root.getBoundingClientRect(); return b ? {x: b.right - o.left + 4, y: b.top - o.top + 10} : null; }; if (n + 2 >= full.length + 2) c.classList.remove('caret'); } if (i === 0 && n === 2) screen(); await nap(26); } t((i + 1) / r.lines.length); }
  t = await go('voice', 'Narrator, customer and Aria each have their own voice.');
  for (let i = 0; i < 64; i++) { const b = $$('.wave i', view)[i]; b?.classList.add('on'); J.goal = b; const q = $('[data-t=say]', view), l = r.lines[Math.floor((i / 64) * r.lines.length)]; if (q) q.textContent = `${l[0]}: ${l[1]}`; if (i % 8 === 0) t(i / 64); await nap(48); }
  t = await go('stills', 'Quick pictures first, so a weak reel never costs a full render.');
  for (let i = 0; i < 10; i++) { const c = $$('.cells i', view)[i]; await J.to(c, 230); J.tap(); c?.classList.add('on'); still = i; screen(); t((i + 1) / 10); await nap(110); }
  t = await go('check', 'A separate reviewer scores it. Below 8, it is fixed or dropped.');
  for (const [i, [k, v]] of Object.entries(r.scores).entries()) { const m = $(`[data-mark="${k}"]`, view); await J.to(m?.lastElementChild ?? m, 330); J.tap(); if (m) { $('em', m).style.width = `${v * 10}%`; m.lastElementChild.textContent = v; } t((i + 1) / 5); await nap(160); }
  t = await go('render', 'Every picture of the video is being made.'); S.total = r.frames; J.goal = '.bar u';
  for (let i = 0; i <= 90; i++) { S.done = Math.round((i / 90) * r.frames); bar(); t(i / 90); const v = $('.vid.mon video', view); if (v?.duration && i % 3 === 0) v.currentTime = (i / 90) * (v.duration - 0.2); D?.progress?.(i / 90); await nap(50); }
  await decide(r);
}
let answer = null;
async function decide(r) {
  S.status[r.kind] = 'waiting'; await go('ask', 'Watch it, then say yes, change it or skip it.'); draw(); await nap(300); open(r); J.goal = '#pop .yes'; await nap(600); J.goal = () => ({x: root.clientWidth - 110, y: root.clientWidth < 760 ? 70 : root.clientHeight - 150});
  const a = await new Promise((ok) => { answer = ok; }); answer = null; close();
  if (a === 'yes') { S.status[r.kind] = 'posting'; draw(); await moment(D.approve); await post(r); } else if (a === 'remake') await build(r); else { S.status[r.kind] = 'skipped'; draw(); }
}
async function post(r) {
  let t = await go('post', 'Sent through the official Instagram connection.'); S.text = 'Picking up the video'; text(); await J.to('.vid.mon', 520); J.tap();
  const g = Object.assign(document.createElement('div'), {id: 'ghost', className: 'vid', innerHTML: `<div class="still" style="${strip(r, r.kind === 'orbit' ? 9 : 0)}"></div>`}); root.append(g); J.ghost = g; try { await nap(200); await J.to('[data-ig]', 900); J.tap(); $('[data-ig]', view)?.classList.add('got'); } finally { g.remove(); J.ghost = null; }
  S.total = 100; J.goal = '.bar u'; for (let i = 0; i <= 50; i++) { S.done = i * 2; S.text = i < 50 ? `Uploading, ${i * 2}%` : 'Instagram is preparing it'; bar(); t(i / 60); await nap(36); }
  await nap(700); S.text = 'Checked: it is live'; S.status[r.kind] = 'live'; S.live++; t(1); draw('queue'); await J.to('[data-ig]', 500); J.tap(); await moment(D.live); $('[data-ig]', view)?.classList.remove('got'); await nap(900);
}
async function day(from) {
  ++run; const guard = async (f) => { try { await f(); } catch (e) { if (e !== STOP) console.error(e); } }; close(); $('#ghost')?.remove(); J.ghost = null; J.show(true);
  await guard(async () => { S.status = {orbit: 'making', website: 'planned'}; S.live = 0;
    if (from) { S.reel = REELS.orbit; S.typed = S.reel.lines.map((l) => l[1]); still = 9; if (from === 'ask') await decide(S.reel); else { S.status.orbit = 'posting'; S.stage = 'ask'; draw(); screen(); if (from === 'approve') { await nap(300); await moment(D.approve); } await post(S.reel); } } else await build(REELS.orbit);
    await build(REELS.website); S.note = 'Both reels are done. The next start is tomorrow at 17:00.'; S.mode = 'running'; text(); J.show(false); });
}
/* ---- the question ---- */
const open = (r) => { const p = $('#pop'); p.innerHTML = `<div role="dialog" aria-modal="true" aria-labelledby="ph"><div class="vid"><video playsinline loop muted autoplay src="${src(r)}"></video><button class="sound">Turn sound on</button></div><section><h2 id="ph" tabindex="-1">Your reel is ready. Shall I post it?</h2><p>Reel ${r.id}, ${r.name}. Scores: ${Object.entries(r.scores).map(([k, v]) => `${k.toLowerCase()} ${v}`).join(', ')}.</p><p class="cap">${esc(r.caption)}</p><textarea hidden aria-label="Caption"></textarea><div class="btns"><button class="yes" data-say="yes">Approve and post</button><button data-do="edit">Edit caption</button><button data-say="remake">Remake</button><button data-say="skip">Skip</button></div></section></div>`; p.hidden = false; $('#ph').focus({preventScroll: true}); D.pop?.(p);
  $('.sound', p).onclick = (e) => { const v = $('video', p); v.muted = !v.muted; if (!v.muted) v.currentTime = 0; v.play(); e.target.textContent = v.muted ? 'Turn sound on' : 'Mute'; }; };
const close = () => { $('#pop').hidden = true; $('#pop').innerHTML = ''; };
const setMode = (m) => { S.mode = m; $('#state').value = m; if (m === 'running' || m === 'paused') { draw(); J.show(true); } else { run++; close(); J.show(false); draw(); } };
document.addEventListener('click', (e) => {
  const b = e.target.closest('button,[data-stage]'); if (!b) return; const d = b.dataset;
  if (d.say && answer) return answer(d.say); if (d.tab) { S.tab = d.tab; draw('info', 'tabs'); D.tab?.(d.tab); } if (d.metric) { S.metric = Number(d.metric); draw('info', 'results'); }
  if (d.do === 'pause') setMode(S.mode === 'paused' ? 'running' : 'paused'); if (d.do === 'retry') { setMode('running'); day(); } if (d.do === 'open' && answer) open(S.reel);
  if (d.do === 'edit') { const c = $('#pop .cap'), a = $('#pop textarea'); if (a.hidden) { a.value = S.reel.caption; a.hidden = false; c.hidden = true; b.textContent = 'Save caption'; a.focus(); } else { S.reel.caption = a.value; c.textContent = a.value; a.hidden = true; c.hidden = false; b.textContent = 'Edit caption'; } }
  if (d.design) location.hash = d.design; if (d.replay) { setMode('running'); day(d.replay === 'day' ? undefined : d.replay); } if (d.do === 'note') $('#note').hidden = !$('#note').hidden;
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { $('#note').hidden = true; if (!$('#pop').hidden) close(); } });
$('#state').onchange = (e) => { const m = e.target.value, was = S.mode; setMode(m); if (m === 'running' && was !== 'paused') day(); };

/* ---- shaders and materials ---- */
const shader = (canvas, frag, set) => { const g = canvas.getContext('webgl', {antialias: false, alpha: false}); if (!g) return () => undefined; const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(o)); return o; }, p = g.createProgram(); g.attachShader(p, sh(g.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')); g.attachShader(p, sh(g.FRAGMENT_SHADER, `precision highp float;uniform vec2 R;uniform float t;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
${frag}`)); g.linkProgram(p); g.useProgram(p); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(p, 0, 'a'); g.vertexAttribPointer(g.getAttribLocation(p, 'a'), 2, g.FLOAT, false, 0, 0); const u = {}, loc = (k) => (u[k] ??= g.getUniformLocation(p, k));
  return (t) => { const s = Math.min(1, 1100 / canvas.clientWidth), w = Math.round(canvas.clientWidth * s), hh = Math.round(canvas.clientHeight * s); if (canvas.width !== w || canvas.height !== hh) { canvas.width = w; canvas.height = hh; g.viewport(0, 0, w, hh); } g.uniform2f(loc('R'), w, hh); g.uniform1f(loc('t'), calm ? 8 : t); for (const [k, v] of Object.entries(set(t))) Array.isArray(v) ? g[`uniform${v.length}f`](loc(k), ...v) : g.uniform1f(loc(k), v); g.drawArrays(g.TRIANGLES, 0, 3); }; };
/** A tile of real noise, drawn once: grain for paper, streaks for brushed metal. */
const grain = (w, h, f) => { const c = Object.assign(document.createElement('canvas'), {width: w, height: h}), x = c.getContext('2d'), d = x.createImageData(w, h); for (let i = 0; i < w * h; i++) { const [v, a] = f(i % w, Math.floor(i / w)); d.data.set([v, v, v, a], i * 4); } x.putImageData(d, 0, 0); return `url(${c.toDataURL()})`; };
const anim = (e, k, o) => { if (!e) return Promise.resolve(); const a = e.animate(k, {fill: 'both', easing: 'cubic-bezier(.2,.8,.2,1)', ...o, duration: calm ? 1 : o.duration}); return a.finished.catch(() => undefined); };
/** Adds a piece for one signature moment, then takes it away. */
const flash = async (html, f) => { const e = document.createElement('div'); e.style.cssText = 'position:absolute;inset:0;z-index:25;pointer-events:none;overflow:hidden'; e.innerHTML = html; root.append(e); try { await f(e); } finally { e.remove(); } };
const DESIGNS = {};
const pick = (k) => { D = null; D = DESIGNS[k]; root.className = k; root.style.cssText = ''; view.innerHTML = D.html; view.scrollTop = 0; D.start?.(); $('#note').innerHTML = `<b>${D.name}</b><p><b>The idea:</b> ${D.idea}</p><p><b>Strongest at:</b> ${D.best}</p><p><b>Gives up:</b> ${D.cost}</p>`; for (const b of $$('[data-design]')) b.setAttribute('aria-pressed', b.dataset.design === k); setMode('running'); draw(); day(); };
