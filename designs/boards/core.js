/* What all five boards share: the real numbers, small helpers, and the studio light. */
import * as T from './three.module.js';
export {T};
export const D = await (await fetch('./board.json')).json(), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
export const NAME = {both: 'Both', infinity: 'Infinity', orbit: 'Orbit'};
export const el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k.flat()); return e; };
export const n0 = (v) => (v === null ? 'Not known' : Math.round(v).toLocaleString('en-IN')), n1 = (v) => (v === null ? 'Not known' : v.toFixed(1));
export const dayName = (d, o = {day: 'numeric', month: 'short'}) => new Date(`${d}T12:00:00+05:30`).toLocaleDateString('en-IN', {timeZone: 'Asia/Kolkata', ...o});
const sum = (a) => { const k = a.filter((x) => x !== null); return k.length ? k.reduce((x, y) => x + y, 0) : null; }, mid = (a) => { const s = a.filter((x) => x !== null).sort((x, y) => x - y), m = s.length >> 1; return s.length ? (s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2) : null; };
export const DAYS = [...new Set(D.reels.map((r) => r.day))].sort();
export const of = (b) => D.reels.filter((r) => b === 'both' || r.b === b);
export const perDay = (b, k = 'reach') => DAYS.map((d) => ({day: d, v: sum(of(b).filter((r) => r.day === d).map((r) => r[k])), reels: of(b).filter((r) => r.day === d)}));
/** Everything in words, worked out from the numbers. */
export const facts = (b) => {
  const r = of(b), seen = r.filter((x) => x.reach !== null), reach = sum(seen.map((x) => x.reach)), each = reach / seen.length, avg = (k) => { const a = of(k).filter((x) => x.reach !== null); return sum(a.map((x) => x.reach)) / a.length; }, i = avg('infinity'), o = avg('orbit'), L = b === 'both' ? null : D.leads[b], leads = L ? L.messages : sum([D.leads.infinity.messages, D.leads.orbit.messages]);
  return {
    title: b === 'both' ? (i > o * 4 ? 'Infinity is being seen. Orbit is not, yet.' : 'Both accounts are being seen.') : `Each ${NAME[b]} reel reaches about ${n0(each)} ${Math.round(each) === 1 ? 'person' : 'people'}.`,
    sub: `${r.length} reels since ${dayName(DAYS[0], {day: 'numeric', month: 'long'})}. ${leads === null ? 'No message has been reported yet, so leads stay “not known”.' : `${n0(leads)} messages reported.`}`,
    reach, each, leads, acts: sum(r.map((x) => x.acts)), watched: mid(r.map((x) => x.watched)), count: r.length, i, o,
    figs: [['Messages', n0(leads)], ['People reached', n0(reach)], ['Reached by each reel', n0(each)], ['Likes, sends and saves', n0(sum(r.map((x) => x.acts)))], ['Seconds watched', n1(mid(r.map((x) => x.watched)))]],
    best: [...seen].sort((x, y) => y.reach - x.reach).slice(0, 5),
    next: b === 'both' ? [['Infinity', D.six.infinity[5].a], ['Orbit', D.six.orbit[4].a.replace(' Waiting for you.', '')]] : [[D.six[b][4].q, D.six[b][4].a.replace(' Waiting for you.', '')], [D.six[b][5].q, D.six[b][5].a]],
    six: D.six[b === 'both' ? 'infinity' : b],
  };
};
/* Pieces of page. Everything is set as text. */
export const figs = (f, skip = 0) => el('dl', {className: 'figs'}, f.figs.slice(skip).map(([k, v]) => el('div', {className: v === 'Not known' ? 'no' : ''}, el('dt', {textContent: k}), el('dd', {textContent: v}))));
export const best = (f, bars = true) => el('ol', {className: 'best'}, f.best.map((r) => { const i = el('i'); i.style.setProperty('--w', `${(r.reach / f.best[0].reach) * 100}%`); return el('li', {}, el('span', {textContent: r.hook}), el('b', {textContent: n0(r.reach)}), bars ? i : ''); }));
export const next = (f) => el('div', {className: 'next'}, f.next.map(([k, v]) => el('div', {}, el('h3', {textContent: k}), el('p', {textContent: v}))));
export const block = (title, ...k) => el('section', {}, el('h2', {textContent: title}), ...k);
export const seg = (label, items, now, set) => { const s = el('div', {className: 'seg', role: 'group', ariaLabel: label}); s.append(...Object.entries(items).map(([k, t]) => { const b = el('button', {type: 'button', textContent: t, onclick: () => { for (const x of s.children) x.setAttribute('aria-pressed', x === b); set(k); }}); b.setAttribute('aria-pressed', k === now); return b; })); return s; };
/* Movement */
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = (x) => 1 - (1 - clamp(x)) ** 4, swing = (x) => { x = clamp(x); return x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2; };
export const narrow = () => innerWidth < 640;
/** A WebGL stage inside an element, with pointer, size and labels that follow points in the scene. */
export const stage = (host, {fov = 28, tone = T.ACESFilmicToneMapping, ortho = false} = {}) => {
  const R = new T.WebGLRenderer({alpha: true, antialias: true, powerPreference: 'high-performance'}), S = new T.Scene(), cam = ortho ? new T.OrthographicCamera(0, 1, 0, 1, -10, 10) : new T.PerspectiveCamera(fov, 1, 0.1, 200), labels = el('div', {className: 'labels', ariaHidden: 'true'}), P = {x: 0, y: 0, tx: 0, ty: 0, on: false}, spots = [], v = new T.Vector3();
  R.setPixelRatio(Math.min(2, devicePixelRatio)); R.toneMapping = tone; host.prepend(R.domElement); host.append(labels);
  const o = {R, S, cam, P, w: 1, h: 1, fit: () => {}, label: (text, p, c = '') => { const s = el('span', {textContent: text, className: c}); labels.append(s); const q = {s, p}; spots.push(q); return q; }, clear: () => { spots.length = 0; labels.replaceChildren(); },
    size: () => { o.w = host.clientWidth; o.h = host.clientHeight; if (!o.w || !o.h) return; R.setSize(o.w, o.h, false); if (!ortho) cam.aspect = o.w / o.h; o.fit(); cam.updateProjectionMatrix(); },
    draw: () => { P.x += (P.tx - P.x) * 0.07; P.y += (P.ty - P.y) * 0.07; R.render(S, cam); for (const {s, p} of spots) { v.copy(p).project(cam); s.style.transform = `translate(${((v.x + 1) / 2) * o.w}px,${((1 - v.y) / 2) * o.h}px) translate(-50%,-50%)`; } },
    off: () => { ro.disconnect(); S.traverse((m) => { m.geometry?.dispose(); for (const x of [m.material].flat()) x?.dispose?.(); }); R.dispose(); R.forceContextLoss(); }};
  const ro = new ResizeObserver(o.size); ro.observe(host);
  host.addEventListener('pointermove', (e) => { const b = host.getBoundingClientRect(); P.tx = ((e.clientX - b.left) / b.width) * 2 - 1; P.ty = 1 - ((e.clientY - b.top) / b.height) * 2; P.on = true; }); host.addEventListener('pointerleave', () => { P.tx = P.ty = 0; P.on = false; });
  return o;
};
/** Soft lamps in a dark room, used only for reflections. Each lamp is [x, y, z, width, height, strength, colour]. */
export const studio = (R, room, lamps) => { const s = new T.Scene(); s.background = new T.Color(room); for (const [x, y, z, w, h, k, c = '#fff'] of lamps) { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide})); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); } const g = new T.PMREMGenerator(R), t = g.fromScene(s, 0.02).texture; g.dispose(); return t; };
export const picture = (w, h, paint) => { const c = el('canvas', {width: w, height: h}); paint(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t; };
/** Two sets of numbers, one per brand and day, that glide to their new value when the brand changes. */
export const KEYS = ['infinity', 'orbit'];
export const glide = (b) => {
  const g = {now: KEYS.map(() => DAYS.map(() => 0)), to: [], show: [1, 1], max: 1, t0: 0, from: null};
  g.set = (w) => { g.from = g.now.map((r) => [...r]); g.fm = g.max; g.to = KEYS.map((k) => (w === 'both' || w === k ? perDay(k).map((d) => d.v ?? 0) : DAYS.map(() => 0))); g.tm = Math.max(1, ...g.to.flat()); g.on = KEYS.map((k) => w === 'both' || w === k); g.t0 = null; };
  g.step = (t, gap = 0.06, long = 1.5) => { g.t0 ??= t; const a = t - g.t0; g.max = g.fm === 1 ? g.tm : g.fm + (g.tm - g.fm) * swing(a / long); g.now = g.to.map((r, i) => r.map((v, j) => g.from[i][j] + (v - g.from[i][j]) * (calm ? 1 : ease((a - j * gap) / long)))); g.show = g.on.map((o, i) => g.show[i] + ((o ? 1 : 0) - g.show[i]) * 0.1); };
  g.set(b); return g;
};
/** A smooth curve through every point that never goes past one (so it never shows a number that was not there). */
export const curve = (y) => { const n = y.length, d = y.slice(1).map((v, i) => v - y[i]), m = y.map((_, i) => (i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]))); return (x) => { const i = Math.min(n - 2, Math.max(0, Math.floor(x))), t = x - i, a = t * t, b = a * t; return y[i] * (2 * b - 3 * a + 1) + m[i] * (b - 2 * a + t) + y[i + 1] * (3 * a - 2 * b) + m[i + 1] * (b - a); }; };
/** The same random numbers every time, so a texture never changes between visits. */
export const dice = (s) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
export const short = (d) => dayName(d, narrow() ? {day: 'numeric'} : {day: 'numeric', month: 'short'});
/** Fits a chart of this width on the stage, leaving room above for the title and below for the figures. The chart stands on y = 0. */
export const room = (o, W, top, bottom) => { const a = o.w / o.h, k = Math.tan((o.cam.fov * Math.PI) / 360), d = W / 2 / k / a, v = W / a, s = v / o.h, [t, b] = innerWidth < 900 ? [44, 56] : [top, bottom]; return {d, H: Math.max(1.5, v - (t + b) * s), y: v / 2 - b * s, s}; };
