/* 3. Marble and brass: the lines are brass set into a polished slab. Light follows the pointer. */
import {T, stage, studio, glide, curve, KEYS, DAYS, NAME, short, n0, picture, dice, ease, calm, narrow, room} from './core.js';
const n = DAYS.length, W = 14, N = 240, X = (i) => (i / (n - 1) - 0.5) * W;
const stone = (rough) => { const r = dice(11); return picture(2048, 2048, (c, w, h) => {
  c.fillStyle = rough ? '#3a3a3a' : '#17594b'; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) { const x = r() * w, y = r() * h, s = 60 + r() * 260, g = c.createRadialGradient(x, y, 0, x, y, s); g.addColorStop(0, rough ? 'rgba(80,80,80,.06)' : r() > 0.5 ? 'rgba(66,142,118,.2)' : 'rgba(5,40,34,.24)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }
  const vein = (x, y, a, len, wide, al) => { for (let i = 0; i < len; i++) { a += (r() - 0.5) * 0.22; a += (-0.55 - a) * 0.05; const nx = x + Math.cos(a) * 7, ny = y + Math.sin(a) * 7; c.strokeStyle = rough ? `rgba(130,130,130,${al})` : `rgba(${205 + r() * 40},${226 + r() * 20},${214 + r() * 20},${al * (0.5 + r() * 0.6)})`; c.lineWidth = wide * (0.5 + r()); c.beginPath(); c.moveTo(x, y); c.lineTo(nx, ny); c.stroke(); x = nx; y = ny; if (r() < 0.028 && wide > 0.5) vein(x, y, a + (r() - 0.5) * 1.8, len * 0.45, wide * 0.55, al * 0.75); } };
  c.lineCap = 'round'; for (let i = 0; i < 34; i++) vein(r() * w - 200, r() * h * 1.3, -0.55 + (r() - 0.5) * 0.5, 260, 0.5 + r() * (i % 6 ? 1.3 : 5), i % 6 ? 0.34 : 0.3);
}); };
export default (host, b) => {
  const o = stage(host, {fov: 24}), {S, R, cam, P} = o, g = glide(b); let born = null, H = 4, cy = 2, px = 0.01; R.toneMappingExposure = 1.15;
  S.environment = studio(R, '#14211e', [[-5, 8, 7, 9, 2, 5, '#fff4dc'], [7, 6, 5, 2, 9, 3, '#dff3ec'], [0, -8, 6, 14, 2, 1.2, '#ffdba0']]);
  const skin = stone(false); skin.colorSpace = T.SRGBColorSpace; const slab = new T.Mesh(new T.PlaneGeometry(40, 40), new T.MeshPhysicalMaterial({map: skin, roughnessMap: stone(true), roughness: 1, specularIntensity: 0.015, envMapIntensity: 0.8})); S.add(slab);
  const lamp = new T.PointLight('#ffe3b0', 190, 60, 1.5); lamp.position.set(-5, 4, 5); S.add(lamp, new T.AmbientLight('#cfe8df', 1.5));
  const grain = picture(1024, 64, (c, w, h) => { const r = dice(3); for (let y = 0; y < h; y++) { const v = 105 + r() * 90; c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(0, y, w, 1); } });
  const brass = new T.MeshPhysicalMaterial({color: '#d9a441', metalness: 1, roughness: 0.34, roughnessMap: grain, clearcoat: 0.3}), pearl = new T.MeshPhysicalMaterial({color: '#efe9df', metalness: 0.25, roughness: 0.25, clearcoat: 1, iridescence: 1, iridescenceIOR: 1.5, iridescenceThicknessRange: [180, 420]}), mats = [brass, pearl];
  const strips = mats.map((m, k) => { const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(new Float32Array((N + 1) * 15), 3)); const uv = new Float32Array((N + 1) * 10), ix = []; for (let i = 0; i <= N; i++) for (let j = 0; j < 5; j++) { uv.set([i / 24, j / 4], (i * 5 + j) * 2); if (i < N && j < 4) { const a = i * 5 + j; ix.push(a, a + 5, a + 1, a + 1, a + 5, a + 6); } } geo.setAttribute('uv', new T.BufferAttribute(uv, 2)); geo.setIndex(ix); const q = new T.Mesh(geo, m); q.position.z = 0.02 + k * 0.012; q.frustumCulled = false; S.add(q); return q; });
  const discs = KEYS.map((_, k) => DAYS.map(() => { const q = new T.Mesh(new T.CylinderGeometry(0.15, 0.17, 0.1, 48), mats[k]); q.rotation.x = Math.PI / 2; S.add(q); return q; }));
  const base = new T.Mesh(new T.BoxGeometry(W + 1.4, 0.035, 0.04), brass), ticks = DAYS.map((_, i) => { const q = new T.Mesh(new T.BoxGeometry(0.03, 0.24, 0.04), brass); q.position.set(X(i), -0.12, 0.02); S.add(q); return q; }); base.position.set(0, 0, 0.02); S.add(base);
  const tops = KEYS.map(() => DAYS.map(() => new T.Vector3())), tags = [];
  const words = () => { o.clear(); tags.length = 0; KEYS.forEach((k, j) => g.on[j] && DAYS.forEach((d, i) => (b !== 'both' || !j || i === n - 1) && tags.push([o.label(b === 'both' && j ? `Orbit ${n0(g.to[j][i])}` : n0(g.to[j][i]), tops[j][i], j && b === 'both' ? 'num soft' : 'num'), j, i]))); DAYS.forEach((d, i) => o.label(short(d), new T.Vector3(X(i), narrow() ? -1 : -0.6, 0), 'day')); }; words();
  o.fit = () => { const q = room(o, W + 1.9, 275, 185); H = q.H; cy = q.y; px = q.s; cam.userData.d = q.d; slab.position.y = cy; };
  o.points = () => tags.map(([q, j, i]) => ({p: q.p, text: `${NAME[KEYS[j]]}, ${short(DAYS[i])}: ${n0(g.to[j][i])} people`}));
  o.set = (w) => { b = w; g.set(w); words(); };
  o.frame = (t) => {
    born ??= t; g.step(t, 0.03, 1.5); const drawn = calm ? 1 : ease((t - born) / 2.6), y = (v) => (v / g.max) * H, wide = narrow() ? 0.1 : 0.065;
    strips.forEach((m, k) => { const s = g.show[k], f = curve(g.now[k]), p = m.geometry.attributes.position, e = 0.01; m.visible = s > 0.03; if (!m.visible) return;
      for (let i = 0; i <= N; i++) { const u = (i / N) * (n - 1), yy = y(f(u)), dy = (y(f(Math.min(n - 1, u + e))) - y(f(Math.max(0, u - e)))) / ((W / (n - 1)) * e * 2), l = Math.hypot(1, dy), r = wide * s; for (let j = 0; j < 5; j++) { const c = (j - 2) / 2; p.setXYZ(i * 5 + j, (i / N - 0.5) * W - (dy / l) * r * c, yy + (r * c) / l, 0.05 * (1 - c * c)); } }
      p.needsUpdate = true; m.geometry.computeVertexNormals(); m.geometry.setDrawRange(0, Math.floor(N * drawn) * 24);
      discs[k].forEach((d, i) => { const q = ease(drawn * (n + 2) - i); d.position.set(X(i), y(g.now[k][i]), 0.05); d.scale.setScalar(Math.max(0.001, q * s)); tops[k][i].set(X(i), y(g.now[k][i]) + 26 * px, 0.1); }); });
    discs.forEach((r, k) => r.forEach((d) => { d.visible = g.show[k] > 0.03; }));
    lamp.position.set(P.on ? P.x * 8 : Math.sin(t * 0.35) * 8, P.on ? cy + P.y * 4 : cy + 2.6, 8); cam.position.set(P.x * 1.1, cy + P.y * 0.7, cam.userData.d); cam.lookAt(0, cy, 0);
  };
  return o;
};
