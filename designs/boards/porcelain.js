/* 2. Porcelain: glazed vessels on a white table. Taller means more people reached that day. */
import {T, stage, studio, glide, KEYS, DAYS, NAME, short, n0, picture, dice, narrow} from './core.js';
const n = DAYS.length, STEP = 1.5, H = 7.4, X = (i) => (i - (n - 1) / 2) * STEP;
export default (host, b) => {
  const o = stage(host, {fov: 22}), {S, R, cam, P} = o, g = glide(b); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.NeutralToneMapping;
  S.environment = studio(R, '#9aa0ac', [[-7, 4, 5, 2.2, 11, 14], [8, 3, 3, 1, 11, 9], [0, 10, 2, 12, 5, 3]]); S.environmentIntensity = 0.9;
  const sun = new T.DirectionalLight('#fff6ea', 2.1); sun.position.set(-7, 12, 8); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 7; sun.shadow.blurSamples = 20; Object.assign(sun.shadow.camera, {left: -11, right: 11, top: 9, bottom: -6, far: 40}); S.add(sun);
  const floor = new T.Mesh(new T.PlaneGeometry(80, 50), new T.ShadowMaterial({opacity: 0.2, color: '#1b2550'})); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; S.add(floor);
  const r = dice(7), crackle = picture(512, 512, (c, w, h) => { c.fillStyle = '#808080'; c.fillRect(0, 0, w, h); for (let i = 0; i < 1400; i++) { c.fillStyle = `rgba(${r() > 0.5 ? 255 : 0},${r() > 0.5 ? 255 : 0},0,.03)`; c.beginPath(); c.arc(r() * w, r() * h, 4 + r() * 26, 0, 7); c.fill(); } });
  const glaze = (c) => new T.MeshPhysicalMaterial({color: c, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.03, bumpMap: crackle, bumpScale: 0.06});
  const mats = [glaze('#1d3fb5'), glaze('#f4f1ea')], rim = new T.MeshPhysicalMaterial({color: '#fbfaf6', roughness: 0.35, clearcoat: 0.6}), pots = [];
  /* A vessel keeps its rounded foot and lip at any height: only the straight wall stretches. */
  const wall = new T.LatheGeometry([[0.52, 0], [0.52, 1]].map(([x, y]) => new T.Vector2(x, y)), 64), foot = new T.LatheGeometry([[0, 0], [0.34, 0], [0.45, 0.04], [0.5, 0.1], [0.52, 0.18]].map(([x, y]) => new T.Vector2(x, y)), 64), lip = new T.LatheGeometry([[0.52, 0], [0.518, 0.04], [0.505, 0.08], [0.48, 0.1], [0.45, 0.095], [0.42, 0.06], [0.4, 0], [0.38, -0.02], [0, -0.02]].map(([x, y]) => new T.Vector2(x, y)), 64);
  KEYS.forEach((_, k) => DAYS.forEach((__, i) => { const G = new T.Group(), a = new T.Mesh(foot, mats[k]), w = new T.Mesh(wall, mats[k]), l = new T.Mesh(lip, rim); w.position.y = 0.18; for (const m of [a, w, l]) { m.castShadow = m !== l; m.receiveShadow = false; G.add(m); } S.add(G); pots.push({G, w, l, k, i, top: new T.Vector3()}); }));
  const words = () => { o.clear(); for (const q of pots) if (g.on[q.k]) q.tag = o.label(n0(g.to[q.k][q.i]), q.top, q.k && b === 'both' ? 'num soft' : 'num'); DAYS.forEach((d, i) => o.label(short(d), new T.Vector3(X(i), 0, narrow() ? 3.4 : 2.1), 'day')); }; words();
  o.fit = () => { cam.userData.d = Math.max(25, (n * STEP + 0.8) / 2 / Math.tan((cam.fov * Math.PI) / 360) / (o.w / o.h)); };
  o.points = () => pots.filter((q) => g.on[q.k]).map((q) => ({p: q.top, text: `${NAME[KEYS[q.k]]}, ${short(DAYS[q.i])}: ${n0(g.to[q.k][q.i])} people`}));
  o.set = (w) => { b = w; g.set(w); words(); };
  o.frame = (t) => {
    g.step(t, 0.07, 1.4); const two = g.show[0] * g.show[1];
    for (const q of pots) { const s = g.show[q.k], h = Math.max(0.02, (g.now[q.k][q.i] / g.max) * H - 0.28), x = X(q.i) + two * (q.k ? 0.44 : -0.2), size = 0.78 + (1 - two) * 0.2, thin = q.k ? 1 - 0.36 * two : 1; q.G.visible = s > 0.03; q.G.scale.set(s * size * thin, 1, s * size * thin); q.w.scale.y = h; q.l.position.y = 0.18 + h; q.G.position.set(x, 0, 0); q.top.set(x, h + 0.28 + (narrow() ? 0.5 : 0.34), 0); }
    cam.position.set(P.x * 2.4, cam.userData.d * 0.24 + P.y, cam.userData.d); cam.lookAt(0, 3.3, 0);
  };
  return o;
};
