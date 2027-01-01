/* 4. City at dusk: every reel is a tower. Its height is how many people it reached. */
import {T, stage, studio, of, DAYS, NAME, short, n0, picture, dice, ease, calm, narrow, clamp} from './core.js';
const n = DAYS.length, S1 = 1.25, H = 5.5;
export default (host, b) => {
  const o = stage(host, {fov: 20}), {S, R, cam, P} = o, r = dice(21); let born = null; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; S.fog = new T.Fog('#3a5578', 34, 78);
  S.environment = studio(R, '#4d6c93', [[-10, 3, -6, 8, 5, 3.4, '#ffc9a3'], [6, 9, 4, 8, 6, 1.5, '#bcd6ff']]); S.environmentIntensity = 0.8;
  const sun = new T.DirectionalLight('#ffc39a', 2.2); sun.position.set(-12, 9, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, {left: -14, right: 14, top: 14, bottom: -14, far: 50}); S.add(sun, new T.HemisphereLight('#a9c8f5', '#2c3c58', 1.1));
  const ground = new T.Mesh(new T.PlaneGeometry(200, 200), new T.MeshStandardMaterial({color: '#2f4666', roughness: 0.75})); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; S.add(ground);
  const wins = (seed) => { const q = dice(seed); return picture(64, 256, (c, w, h) => { c.fillStyle = '#000'; c.fillRect(0, 0, w, h); for (let y = 4; y < h; y += 12) for (let x = 5; x < w; x += 14) if (q() > 0.42) { c.fillStyle = ['#ffe9c4', '#ffd79a', '#fff6e4'][Math.floor(q() * 3)]; c.globalAlpha = 0.4 + q() * 0.6; c.fillRect(x, y, 8, 6); } }); };
  const box = new T.BoxGeometry(1, 1, 1); box.translate(0, 0.5, 0);
  const all = of('both').filter((x) => x.reach !== null), deep = Math.max(...DAYS.map((d) => all.filter((x) => x.day === d).length)), towers = [];
  DAYS.forEach((d, i) => { const row = all.filter((x) => x.day === d).sort((p, q) => (p.b === q.b ? q.reach - p.reach : p.b < q.b ? 1 : -1)).reverse(); row.forEach((x, j) => { const wood = x.b === 'infinity' ? '#d9e3f0' : '#e98a63', w = 0.68 + r() * 0.16, map = wins(i * 40 + j + 1), side = new T.MeshPhysicalMaterial({color: wood, roughness: 0.42, metalness: 0.15, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.85, clearcoat: 0.5, clearcoatRoughness: 0.2}), roof = new T.MeshStandardMaterial({color: wood, roughness: 0.8}), m = new T.Mesh(box, [side, side, roof, roof, side, side]); m.castShadow = m.receiveShadow = true; m.position.set((i - (n - 1) / 2) * S1 * 1.12, 0, ((deep - 1) / 2 - (row.length - 1 - j)) * S1); m.scale.set(w, 0.01, w); S.add(m); towers.push({m, x, i, j, map, h: 0, top: new T.Vector3()}); }); });
  let max = 1; const words = () => { o.clear(); const s = towers.filter((q) => b === 'both' || q.x.b === b); max = Math.max(...s.map((q) => q.x.reach)); [...s].sort((p, q) => q.x.reach - p.x.reach).slice(0, narrow() ? 1 : 3).forEach((q) => o.label(n0(q.x.reach), q.top, 'num')); DAYS.forEach((d, i) => o.label(short(d), new T.Vector3((i - (n - 1) / 2) * S1 * 1.12, 0, (deep / 2 + 0.45) * S1), 'day')); }; words();
  o.fit = () => { if (innerWidth >= 900) cam.setViewOffset(o.w, o.h, -o.w * 0.11, -o.h * 0.04, o.w, o.h); else cam.clearViewOffset(); cam.userData.d = Math.max(40, (n * S1 + deep * S1) * (narrow() ? 0.41 : 0.56) / Math.tan((cam.fov * Math.PI) / 360) / (o.w / o.h)); S.fog.near = cam.userData.d; S.fog.far = cam.userData.d + 50; };
  o.points = () => towers.filter((q) => b === 'both' || q.x.b === b).map((q) => ({p: q.top, text: `“${q.x.hook}” ${NAME[q.x.b]}, ${short(q.x.day)}: ${n0(q.x.reach)} ${q.x.reach === 1 ? 'person' : 'people'}`}));
  o.set = (w) => { b = w; words(); };
  o.frame = (t) => {
    born ??= t; const up = (q) => (calm ? 1 : ease((t - born - (q.i + q.j) * 0.07) / 1.5));
    for (const q of towers) { const to = b === 'both' || q.x.b === b ? 0.08 + (q.x.reach / max) * H : 0.02; q.h += (to - q.h) * (calm ? 1 : 0.09); const h = Math.max(0.01, q.h * up(q)); q.m.scale.y = h; q.map.repeat.set(1, Math.max(0.05, h / 5)); q.top.set(q.m.position.x, h + 0.42, q.m.position.z); }
    const a = 0.62 + P.x * 0.28 + (calm ? 0 : Math.sin(t * 0.12) * 0.1), e = 0.5 + P.y * 0.12, d = cam.userData.d; cam.position.set(Math.sin(a) * Math.cos(e) * d, Math.sin(e) * d + 1.2, Math.cos(a) * Math.cos(e) * d); cam.lookAt(0, narrow() ? 1.4 : 1.1, 0);
  };
  return o;
};
