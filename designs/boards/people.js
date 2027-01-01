/* 5. One bead, one person. Every person reached is a real bead, and the beads rearrange to answer a question. */
import {T, stage, studio, of, DAYS, NAME, KEYS, short, n0, dice, swing, calm, narrow, room} from './core.js';
const n = DAYS.length, GOLD = Math.PI * (3 - Math.sqrt(5));
export default (host, b) => {
  const o = stage(host, {fov: 20}), {S, R, cam, P} = o; let view = 'day', t0 = null, W = 15, Hh = 7, cy = 0; R.toneMappingExposure = 1.1;
  S.environment = studio(R, '#8a9cf0', [[-6, 7, 6, 6, 4, 6], [8, 3, 5, 2, 8, 2.5], [0, -8, 4, 12, 3, 1.1, '#8fa4ff']]); const sun = new T.DirectionalLight('#fff', 2.4); sun.position.set(-4, 6, 8); S.add(sun);
  const reels = of('both').filter((x) => x.reach).sort((p, q) => q.reach - p.reach), beads = reels.flatMap((x) => Array.from({length: x.reach}, () => x)), N = beads.length, r = dice(5);
  const mesh = new T.InstancedMesh(new T.SphereGeometry(1, 20, 14), new T.MeshPhysicalMaterial({roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.06}), N); mesh.frustumCulled = false; const C = {infinity: new T.Color('#f6f4ff'), orbit: new T.Color('#ffb700')}; beads.forEach((x, i) => mesh.setColorAt(i, C[x.b])); S.add(mesh);
  const from = new Float32Array(N * 4), now = new Float32Array(N * 4), to = new Float32Array(N * 4), late = Float32Array.from({length: N}, () => r()); for (let i = 0; i < N; i++) { const a = r() * 7, d = 9 + r() * 9; now.set([Math.cos(a) * d, Math.sin(a) * d, (r() - 0.5) * 8, 0.05], i * 4); }
  let spots = []; const mx = new T.Matrix4(), q0 = new T.Quaternion(), p0 = new T.Vector3(), s0 = new T.Vector3();
  const lay = () => {
    from.set(now); t0 = null; o.clear(); spots = []; const on = (x) => b === 'both' || x.b === b, tall = narrow(); 
    for (let i = 0; i < N; i++) to.set([now[i * 4] * 0.2, -9, -4, 0], i * 4);
    const put = (i, x, y, s) => to.set([x, y, 0, s], i * 4), ids = beads.map((_, i) => i).filter((i) => on(beads[i]));
    if (view === 'day') { const cw = W / n, per = DAYS.map((d) => ids.filter((i) => beads[i].day === d)), big = Math.max(...per.map((a) => a.length)); let cols = 1; while ((big / cols) * ((cw * 0.84) / cols) > Hh - 1 && cols < 30) cols++; const g = Math.min((cw * 0.84) / cols, 0.42); per.forEach((a, d) => { const x = (d - (n - 1) / 2) * cw; a.sort((p, q) => (beads[p].b < beads[q].b ? 1 : beads[p].b > beads[q].b ? -1 : 0)).forEach((i, k) => put(i, x + ((k % cols) - (cols - 1) / 2) * g, -Hh / 2 + 0.3 + (Math.floor(k / cols) + 0.5) * g, g * 0.46)); const top = -Hh / 2 + 0.3 + Math.ceil(a.length / cols) * g, v = new T.Vector3(x, top + 0.34, 0); o.label(n0(a.length), v, 'num'); o.label(short(DAYS[d]), new T.Vector3(x, -Hh / 2 - 0.16, 0), 'day'); spots.push({p: v, text: `${short(DAYS[d])}: ${n0(a.length)} people`}); }); }
    else { const sets = view === 'account' ? KEYS.filter((k) => b === 'both' || b === k).map((k) => ({name: NAME[k], ids: ids.filter((i) => beads[i].b === k)})) : reels.filter(on).slice(0, tall ? 6 : 8).map((x) => ({name: x.hook, x, ids: ids.filter((i) => beads[i] === x)})), cols = view === 'account' ? (tall ? 1 : sets.length) : tall ? 2 : 4, rows = Math.ceil(sets.length / cols), cw = W / cols, ch = Hh / rows, big = Math.max(...sets.map((s) => s.ids.length)), g = (Math.min(cw, ch - 0.9) * 0.5) / Math.sqrt(big);
      sets.forEach((s, k) => { const x = ((k % cols) - (cols - 1) / 2) * cw, y = ((rows - 1) / 2 - Math.floor(k / cols)) * ch + 0.3; s.ids.forEach((i, j) => { const d = g * Math.sqrt(j + 0.5), a = j * GOLD; put(i, x + Math.cos(a) * d, y + Math.sin(a) * d, g * 0.8); }); const v = new T.Vector3(x, y - g * Math.sqrt(s.ids.length) - 0.36, 0); o.label(view === 'account' ? `${s.name}: ${n0(s.ids.length)}` : `${s.name} ${n0(s.ids.length)}`, v, 'name'); spots.push({p: new T.Vector3(x, y, 0), text: `${s.name}: ${n0(s.ids.length)} people`}); }); }
  };
  o.fit = () => { const w = narrow() ? 8.6 : 15, q = room(o, w + 0.8, 268, 165), was = Hh; W = w; Hh = q.H; cy = q.y - Hh / 2; cam.userData.d = q.d; if (Math.abs(was - Hh) > 0.02) lay(); };
  o.points = () => spots; o.set = (w) => { b = w; lay(); }; o.views = {day: 'By day', account: 'By account', reel: 'By reel'}; o.view = (v) => { view = v; lay(); };
  o.frame = (t) => {
    t0 ??= t; const a = t - t0;
    for (let i = 0; i < N; i++) { const k = calm ? 1 : swing((a - late[i] * 0.9) / 1.4), j = i * 4, arc = Math.sin(k * Math.PI), x = from[j] + (to[j] - from[j]) * k, y = from[j + 1] + (to[j + 1] - from[j + 1]) * k, z = from[j + 2] + (to[j + 2] - from[j + 2]) * k + arc * (0.6 + late[i] * 2.2), s = from[j + 3] + (to[j + 3] - from[j + 3]) * k; now[j] = x; now[j + 1] = y; now[j + 2] = z; now[j + 3] = s; const rip = P.on && k === 1 ? Math.max(0, 1 - Math.hypot(x - P.x * (W / 2 + 0.5), y - cy - P.y * (o.h / o.w) * (W + 0.8) / 2) / 1.3) : 0; mx.compose(p0.set(x, y, z + rip * 1.1), q0, s0.setScalar(Math.max(0.0001, s * (1 + rip * 0.25)))); mesh.setMatrixAt(i, mx); }
    mesh.instanceMatrix.needsUpdate = true; cam.position.set(P.x * 1.3, cy + P.y * 0.8, cam.userData.d); cam.lookAt(0, cy, 0);
  };
  return o;
};
