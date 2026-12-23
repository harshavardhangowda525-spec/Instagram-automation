/** The things a shop runs on: a flip board, a bill printer, an appointment diary, a door sign and a clock. Every pose is a pure function of time. */
import * as THREE from 'three';
import {canvasTexture, slab} from '../materials';
import {clamp, ease, lerp, rng, seg, spring} from '../../system/time';
import type {WorldLook} from '../../system/worlds';

type C = CanvasRenderingContext2D;
const fit = (c: C, text: string, size: number, max: number, weight = 800, family = 'Jakarta') => { c.font = `${weight} ${size}px ${family}`; const w = c.measureText(text).width; if (w > max) c.font = `${weight} ${(size * max) / w}px ${family}`; };
const solid = (o: THREE.Object3D) => { o.traverse((m) => { m.castShadow = m.receiveShadow = true; }); return o; };
const plastic = (env: THREE.Texture, o: THREE.MeshPhysicalMaterialParameters) => new THREE.MeshPhysicalMaterial({roughness: 0.45, clearcoat: 0.4, clearcoatRoughness: 0.2, envMap: env, envMapIntensity: 0.6, ...o});

const SET = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:.?-₹';
export const BOARD = {cols: 9, flip: 0.075};
/** When letter c of row r stops flipping. The first row is already there, so the first second can be read. Sound uses it too. */
export const boardAt = (r: number, c: number) => r ? 0.35 + r * 0.42 + c * 0.045 : -0.1;
export const makeBoard = (env: THREE.Texture, rows: string[], k: WorldLook) => {
  const g = new THREE.Group(), w = 0.56, h = 0.86, gap = 0.06, rand = rng(5), n = BOARD.cols, W = n * (w + gap) + 0.4, H = rows.length * (h + 0.2) + 0.4;
  g.add(new THREE.Mesh(slab(W, H, 0.5, 0.22, 0.06), plastic(env, {color: '#15161b', roughness: 0.5, metalness: 0.4})));
  const cache = new Map<string, THREE.BufferGeometry>(), mats = new Map<string, THREE.Material>();
  const face = (ch: string, last: boolean) => { const id = `${ch}${last}`; let m = mats.get(id); if (!m) { m = plastic(env, {roughness: 0.55, clearcoat: 0.15, side: THREE.DoubleSide, map: canvasTexture(168, 258, (c, a, b) => { c.fillStyle = last ? k.accent : '#25272f'; c.fillRect(0, 0, a, b); c.fillStyle = last ? k.accentInk : '#f6f3ea'; c.textAlign = 'center'; c.textBaseline = 'middle'; fit(c, ch, 205, a * 0.86, 400, 'Anton'); c.fillText(ch, a / 2, b * 0.53); const s = c.createLinearGradient(0, 0, 0, b); s.addColorStop(0.36, 'rgba(0,0,0,0)'); s.addColorStop(0.5, 'rgba(0,0,0,.28)'); s.addColorStop(0.51, 'rgba(255,255,255,.07)'); s.addColorStop(0.7, 'rgba(0,0,0,0)'); c.fillStyle = s; c.fillRect(0, 0, a, b); })}); mats.set(id, m); } return m; };
  const half = (top: boolean) => { const id = String(top); let q = cache.get(id); if (!q) { q = new THREE.PlaneGeometry(w, h / 2 - 0.008); q.translate(0, top ? h / 4 : -h / 4, 0); const uv = q.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) / 2 + (top ? 0.5 : 0)); cache.set(id, q); } return q; };
  const cells = rows.flatMap((row, r) => [...row.toUpperCase().padEnd(n).slice(0, n)].map((ch, c) => {
    const o = new THREE.Group(), last = r === rows.length - 1, steps = 5 + Math.floor(rand() * 5), seq = Array.from({length: steps}, () => SET[Math.floor(rand() * 37)]).concat(ch), up = new THREE.Mesh(half(true)), down = new THREE.Mesh(half(false)), flap = new THREE.Mesh(half(true));
    o.position.set((c - (n - 1) / 2) * (w + gap), ((rows.length - 1) / 2 - r) * (h + 0.2), 0.27); up.position.z = down.position.z = 0; flap.position.z = 0.012; o.add(up, down, flap); [up, down, flap].forEach((m) => { m.receiveShadow = true; }); g.add(o); return {up, down, flap, seq, at: boardAt(r, c), last};
  }));
  const update = (t: number) => { for (const q of cells) { const x = clamp((t - (q.at - (q.seq.length - 1) * BOARD.flip)) / BOARD.flip, 0, q.seq.length - 1), i = Math.min(q.seq.length - 2, Math.floor(x)), p = x - i, a = face(q.seq[i], q.last && i >= q.seq.length - 1), b = face(q.seq[i + 1], q.last && i + 1 === q.seq.length - 1);
    q.up.material = p > 0 ? b : a; q.down.material = p >= 1 ? b : a; q.flap.visible = p > 0 && p < 1; q.flap.geometry = half(p < 0.5); q.flap.material = p < 0.5 ? a : b; q.flap.rotation.x = p < 0.5 ? p * Math.PI : (p - 1) * Math.PI; } };
  return {group: g, update};
};

/** When line i of a bill is printed. */
export const billAt = (i: number) => 0.15 + i * 0.4;
export const makeBill = (env: THREE.Texture, title: string, lines: [string, string][], total: string, k: WorldLook) => {
  const g = new THREE.Group(), W = 3.7, H = 5.1, n = lines.length + 2, px = 200;
  const map = canvasTexture(W * px, H * px, (c, w, h) => { c.fillStyle = '#dcd8cb'; c.fillRect(0, 0, w, h); c.fillStyle = '#08080b'; c.textBaseline = 'middle'; c.textAlign = 'center'; fit(c, title, 74, w - 90); c.fillText(title, w / 2, 92); c.fillStyle = '#08080b'; for (let x = 40; x < w - 40; x += 26) c.fillRect(x, 160, 14, 4);
    const step = (h - 200 - 250) / lines.length; lines.forEach(([a, b], i) => { const y = 200 + step * (i + 0.5); c.textAlign = 'left'; c.fillStyle = '#08080b'; fit(c, a, 58, w * 0.56, 700); c.fillText(a, 44, y); c.textAlign = 'right'; c.fillStyle = '#9c1109'; fit(c, b, 52, w * 0.32, 800); c.fillText(b, w - 44, y); });
    c.fillStyle = '#08080b'; for (let x = 40; x < w - 40; x += 26) c.fillRect(x, h - 236, 14, 4); c.fillStyle = k.hurt[0]; c.beginPath(); c.roundRect(30, h - 205, w - 60, 130, 18); c.fill(); c.fillStyle = k.hurt[1]; c.textAlign = 'center'; fit(c, total, 74, w - 110); c.fillText(total, w / 2, h - 138); });
  const geo = new THREE.PlaneGeometry(W, H, 1, 60), pos = geo.attributes.position, rest = Float32Array.from({length: pos.count}, (_, i) => pos.getY(i)), paper = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({map, roughness: 0.85, sheen: 0.2, side: THREE.DoubleSide, envMap: env, envMapIntensity: 0.35})); solid(paper);
  const body = new THREE.Mesh(slab(5, 3.6, 1.9, 0.4, 0.14, 8), plastic(env, {color: k.shutter[0], roughness: 0.35, clearcoat: 0.8})); body.position.set(0, -4.55, 0.95); const lip = new THREE.Mesh(slab(4.2, 0.2, 0.3, 0.09, 0.03), plastic(env, {color: '#101114', roughness: 0.3, metalness: 0.6})); lip.position.set(0, -2.8, 1.75); const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.09, 20, 14), new THREE.MeshBasicMaterial({color: k.accent})); lamp.position.set(1.95, -3.25, 1.95); solid(body); solid(lip); g.add(paper, body, lip, lamp);
  const update = (t: number) => { let out = 0; for (let i = 0; i < n; i++) out += ease.out(seg(t, billAt(i), billAt(i) + 0.24)) / n; const up = lerp(0.5, H - 0.1, out), base = -2.75 + up - H / 2; for (let i = 0; i < pos.count; i++) { const y = rest[i] + base, a = Math.max(0, y + 2.75); pos.setY(i, y); pos.setZ(i, 0.95 + 0.05 * a * a * (0.7 + 0.3 * Math.sin(t * 1.4)) - a * 0.13); } pos.needsUpdate = true; geo.computeVertexNormals(); body.position.y = -4.55 + 0.012 * Math.sin(t * 120) * (out < 1 && out > 0 ? 1 : 0); };
  return {group: g, update};
};

/** When note i lands on the diary. */
export const noteAt = (i: number) => 0.6 + i * 0.38;
export const makeDiary = (env: THREE.Texture, day: string, slots: [string, string][], k: WorldLook) => {
  const g = new THREE.Group(), W = 4.9, H = 5.5, px = 190, top = 1.15, row = (H - top - 0.2) / slots.length, paper = (draw: (c: C, w: number, h: number) => void) => new THREE.MeshPhysicalMaterial({map: canvasTexture(W * px, H * px, (c, w, h) => { c.fillStyle = '#ddd8c9'; c.fillRect(0, 0, w, h); draw(c, w, h); }), roughness: 0.9, side: THREE.DoubleSide, envMap: env, envMapIntensity: 0.3});
  const head = (c: C, w: number, text: string) => { c.fillStyle = k.shutter[0]; c.fillRect(0, 0, w, (top - 0.15) * px); c.fillStyle = k.shutter[1]; c.textAlign = 'center'; c.textBaseline = 'middle'; fit(c, text, 112, w - 120); c.fillText(text, w / 2, (top - 0.1) * px * 0.56); };
  const page = new THREE.Mesh(new THREE.PlaneGeometry(W, H), paper((c, w) => { head(c, w, day); slots.forEach(([time], i) => { const y = (top + row * (i + 0.5)) * px; c.fillStyle = '#15151b'; c.textAlign = 'left'; c.textBaseline = 'middle'; fit(c, time, 58, 220, 800); c.fillText(time, 34, y); c.fillStyle = '#d8d2c2'; c.fillRect(24, (top + row * (i + 1)) * px, w - 48, 3); }); }));
  const old = new THREE.Mesh(new THREE.PlaneGeometry(W, H, 1, 30), paper((c, w, h) => { head(c, w, ' '); c.fillStyle = '#d8d2c2'; for (let y = 260; y < h; y += 130) c.fillRect(24, y, w - 48, 3); })), p = old.geometry.attributes.position, rest = Float32Array.from({length: p.count}, (_, i) => H / 2 - p.getY(i));
  const cover = new THREE.Mesh(slab(W + 0.35, H + 0.35, 0.3, 0.16, 0.05), plastic(env, {color: k.shutter[0], roughness: 0.6})); cover.position.z = -0.2; page.position.z = 0.01; solid(cover); solid(page); solid(old); g.add(cover, page, old);
  for (let i = 0; i < 11; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.035, 10, 28), new THREE.MeshStandardMaterial({color: '#d8dade', metalness: 1, roughness: 0.25, envMap: env})); r.position.set((i - 5) * 0.42, H / 2 + 0.05, 0.05); r.rotation.y = Math.PI / 2; g.add(solid(r)); }
  const notes = slots.map(([, text], i) => { const gone = !text, w = W - 1.55, h = row * 0.78, tone = gone ? k.hurt : k.tones[i % 2 ? 1 : 3]; const m = new THREE.Mesh(slab(w, h, 0.05, 0.06, 0.012, 2), plastic(env, {roughness: 0.8, clearcoat: 0, map: canvasTexture(w * px, h * px, (c, a, b) => { c.fillStyle = tone[0]; c.fillRect(0, 0, a, b); c.fillStyle = tone[1]; c.textAlign = 'center'; c.textBaseline = 'middle'; fit(c, gone ? 'EMPTY' : text, 70, a - 50); c.fillText(gone ? 'EMPTY' : text, a / 2, b * 0.53); })})); const o = {m, x: 0.62, y: H / 2 - top - row * (i + 0.5), a: ((i * 37) % 7 - 3) * 0.009}; g.add(solid(m)); return o; });
  const update = (t: number) => { const f = ease.inOut(seg(t, 0, 0.62)); old.visible = f < 1; for (let i = 0; i < p.count; i++) { const s = rest[i], a = f * Math.PI * 0.98 * (0.55 + 0.45 * (s / H)) ; p.setY(i, H / 2 - s * Math.cos(a)); p.setZ(i, 0.04 + s * Math.sin(a)); } p.needsUpdate = true; old.geometry.computeVertexNormals();
    notes.forEach((n, i) => { const q = ease.in(seg(t, noteAt(i) - 0.22, noteAt(i))), z = spring(t - noteAt(i), 3, 0.5); n.m.visible = q > 0; n.m.position.set(n.x + (1 - q) * 1.6, n.y + (1 - q) * 1.2, lerp(5, 0.09, q) + 0.03 * (1 - z) * (q >= 1 ? 1 : 0)); n.m.rotation.set((1 - q) * -0.7, (1 - q) * 0.5, n.a + (1 - q) * 0.4); }); };
  return {group: g, update};
};

export const DOOR_TURN = 0.7;
/** A glass shop door. The sign on it swings round from one word to the other. */
export const makeDoor = (env: THREE.Texture, a: string, b: string, note: string, k: WorldLook) => {
  const g = new THREE.Group(), wood = plastic(env, {color: k.shutter[0], roughness: 0.42, clearcoat: 0.6}), bar = (w: number, h: number, x: number, y: number, d = 0.5) => { const m = new THREE.Mesh(slab(w, h, d, 0.06, 0.04), wood); m.position.set(x, y, 0.3); g.add(solid(m)); };
  bar(0.62, 12, -2.75, 0); bar(0.62, 12, 2.75, 0); bar(5.2, 0.7, 0, 4.7); bar(5.2, 1.6, 0, -4.4);
  const r = rng(17), room = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 9), new THREE.MeshBasicMaterial({map: canvasTexture(540, 900, (c, w, h) => { const l = c.createLinearGradient(0, 0, 0, h); l.addColorStop(0, k.wall[2]); l.addColorStop(0.6, k.wall[0]); l.addColorStop(1, '#0a0a0c'); c.fillStyle = l; c.fillRect(0, 0, w, h); c.filter = 'blur(16px)'; for (let i = 0; i < 26; i++) { c.fillStyle = [k.accent, k.lamp, k.wall[1], '#fff4dc'][i % 4]; c.globalAlpha = 0.25 + r() * 0.5; c.beginPath(); c.arc(r() * w, h * (0.15 + r() * 0.6), 8 + r() * 34, 0, 7); c.fill(); } })})); room.material.color.setScalar(0.55); room.position.z = 0.05; g.add(room);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(5, 8.4), new THREE.MeshPhysicalMaterial({color: '#0a0c10', transparent: true, opacity: 0.22, roughness: 0.04, clearcoat: 1, envMap: env, envMapIntensity: 1.6})); glass.position.z = 0.22; g.add(glass);
  const knob = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 1.3, 8, 20), new THREE.MeshStandardMaterial({color: '#d9b25c', metalness: 1, roughness: 0.22, envMap: env})); knob.position.set(2.2, -1.9, 0.75); g.add(solid(knob));
  const W = 4.1, H = 2.15, side = (word: string, tone: readonly string[], note: string) => canvasTexture(W * 220, H * 220, (c, w, h) => { c.fillStyle = tone[0]; c.fillRect(0, 0, w, h); c.strokeStyle = tone[1]; c.lineWidth = 9; c.beginPath(); c.roundRect(28, 28, w - 56, h - 56, 34); c.stroke(); c.fillStyle = tone[1]; c.textAlign = 'center'; c.textBaseline = 'middle'; fit(c, word, 235, w - 170, 400, 'Anton'); c.fillText(word, w / 2, h * (note ? 0.44 : 0.53)); if (note) { fit(c, note, 58, w - 150, 700); c.fillText(note, w / 2, h * 0.8); } });
  const swing = new THREE.Group(), sign = new THREE.Group(); swing.position.set(0, 2.3, 0.95); sign.position.y = -2.1; swing.add(sign); g.add(swing);
  for (const [word, tone, y, small] of [[a, k.tones[0], 0, ''], [b, b === 'OPEN' ? [k.accent, k.accentInk] : k.hurt, Math.PI, note]] as const) { const m = new THREE.Mesh(slab(W, H, 0.08, 0.2, 0.02), plastic(env, {map: side(word, tone, small)})); m.rotation.y = y; m.position.z = y ? -0.045 : 0.045; sign.add(solid(m)); }
  for (const x of [-1, 1]) { const len = Math.hypot(1.5, 1.05), c = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, len, 8), new THREE.MeshStandardMaterial({color: '#e8dfc8', roughness: 0.8})); c.position.set(x * 0.75, -0.53, 0); c.rotation.z = x * Math.atan2(1.5, 1.05); swing.add(solid(c)); }
  const update = (t: number) => { const q = spring(t - DOOR_TURN, 0.85, 0.36), k2 = Math.exp(-Math.max(0, t - DOOR_TURN) * 0.9); sign.rotation.y = q * Math.PI; swing.rotation.z = 0.05 * Math.sin(t * 3.1) * (t < DOOR_TURN ? 0.6 : 0.4 + k2) ; swing.rotation.x = t > DOOR_TURN ? 0.12 * Math.sin((t - DOOR_TURN) * 5) * k2 : 0; };
  return {group: g, update};
};

export const minutes = (s: string) => { const m = /^(\d{1,2}):(\d\d) ([AP])M$/.exec(s); return m ? (Number(m[1]) % 12) * 60 + Number(m[2]) + (m[3] === 'P' ? 720 : 0) : 0; };
export const makeClock = (env: THREE.Texture, from: string, to: string, stop: number, k: WorldLook) => {
  const g = new THREE.Group(), R = 2.35, a = minutes(from), b = minutes(to) + (minutes(to) <= a ? 1440 : 0), metal = new THREE.MeshStandardMaterial({color: k.shutter[0], metalness: 0.75, roughness: 0.28, envMap: env, envMapIntensity: 1.1});
  const rim = new THREE.Mesh(new THREE.TorusGeometry(R, 0.2, 28, 120), metal); rim.position.z = 0.28; const back = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.3, 96), metal); back.rotation.x = Math.PI / 2; back.position.z = 0.1;
  const dial = new THREE.Mesh(new THREE.CircleGeometry(R - 0.05, 96), new THREE.MeshPhysicalMaterial({roughness: 0.6, envMap: env, envMapIntensity: 0.3, map: canvasTexture(1000, 1000, (c) => { c.fillStyle = '#d8d5ca'; c.fillRect(0, 0, 1000, 1000); c.translate(500, 500); c.fillStyle = k.tones[0][1]; for (let i = 0; i < 60; i++) { c.save(); c.rotate((i * Math.PI) / 30); c.fillRect(i % 5 ? -2.5 : -6, -470, i % 5 ? 5 : 12, i % 5 ? 20 : 38); c.restore(); } c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 104px Jakarta'; for (let i = 1; i <= 12; i++) c.fillText(String(i), Math.sin((i * Math.PI) / 6) * 362, -Math.cos((i * Math.PI) / 6) * 362 + 6); })})); dial.position.z = 0.27;
  const hand = (w: number, l: number, z: number, colour: string) => { const o = new THREE.Group(), m = new THREE.Mesh(slab(w, l, 0.07, w * 0.45, 0.015), plastic(env, {color: colour, roughness: 0.3})); m.position.y = l / 2 - 0.3; o.add(m); o.position.z = z; g.add(solid(o)); return o; };
  solid(rim); solid(back); dial.receiveShadow = true; g.add(back, dial, rim); const hour = hand(0.2, 1.55, 0.36, k.tones[0][1]), minute = hand(0.13, 2.15, 0.45, k.tones[0][1]), cap = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.16, 32), plastic(env, {color: k.hurt[0]})); cap.rotation.x = Math.PI / 2; cap.position.z = 0.52; g.add(solid(cap)); const second = hand(0.045, 2.35, 0.55, k.hurt[0]);
  const plate = new THREE.Group(), P = 3.2, H = 1.05; const m = new THREE.Mesh(slab(P, H, 0.16, 0.24, 0.04), plastic(env, {map: canvasTexture(P * 220, H * 220, (c, w, h) => { c.fillStyle = k.hurt[0]; c.fillRect(0, 0, w, h); c.fillStyle = k.hurt[1]; c.textAlign = 'center'; c.textBaseline = 'middle'; fit(c, to, 150, w - 80); c.fillText(to, w / 2, h * 0.54); })})); plate.add(solid(m)); plate.position.set(0, -3.05, 0.6); g.add(plate);
  const update = (t: number) => { const now = lerp(a, b, ease.soft(seg(t, 0.1, stop))) ; hour.rotation.z = -(now / 720) * Math.PI * 2; minute.rotation.z = -(now / 60) * Math.PI * 2; const s = Math.floor(t * 2) / 2 + 0.5 * spring((t * 2 - Math.floor(t * 2)) / 2, 6, 0.5); second.rotation.z = -(s / 30) * Math.PI * 2 - 2; plate.scale.setScalar(Math.max(0.001, spring(t - stop + 0.1, 1.9, 0.5))); };
  return {group: g, update};
};
