/* 1. Silk: two lengths of satin. Their height on each day is the number of people reached. */
import {T, stage, studio, glide, curve, KEYS, DAYS, NAME, short, n0, clamp, narrow, room} from './core.js';
const W = 15, NX = 260, NZ = 34, n = DAYS.length, X = (i) => (i / (n - 1) - 0.5) * W;
export default (host, b) => {
  const o = stage(host, {fov: 24}), {S, R, cam, P} = o, g = glide(b); let H = 4, cy = 2, px = 0.01; R.toneMappingExposure = 1.05;
  S.environment = studio(R, '#1c1020', [[0, 9, 3, 18, 1.6, 11, '#fff2f4'], [-8, 4, 6, 1.4, 9, 9, '#ffd3da'], [4, 3, 8, 1, 9, 7, '#ffffff'], [9, 2, 4, 2, 8, 6, '#c9b8ff'], [0, -7, 3, 12, 2, 1.5, '#ff8fa3']]);
  const sun = new T.DirectionalLight('#fff', 1.4); sun.position.set(-4, 8, 6); S.add(sun);
  const cloth = [['#e0436a', '#ffb3c2', 0], ['#7a62cf', '#cdbfff', -2.3]].map(([c, s, z], k) => { const geo = new T.PlaneGeometry(1, 1, NX, NZ), m = new T.Mesh(geo, new T.MeshPhysicalMaterial({color: c, roughness: 0.3, metalness: 0.42, sheen: 0.7, sheenRoughness: 0.3, sheenColor: s, anisotropy: 0.75, anisotropyRotation: Math.PI / 2, side: T.DoubleSide, transparent: true})); m.position.z = z + 1; m.renderOrder = k ? 0 : 1; S.add(m); return m; });
  const tops = KEYS.map((_, k) => DAYS.map((__, i) => new T.Vector3(X(i), 0, k ? -0.2 : 2.0))), tags = [], foot = DAYS.map((_, i) => new T.Vector3(X(i), -0.75, 2.6));
  const words = () => { o.clear(); tags.length = 0; KEYS.forEach((k, j) => { if (!g.on[j]) return; DAYS.forEach((d, i) => { if (b === 'both' && j === 1 && i !== n - 1) return; tags.push([o.label(b === 'both' && j ? `Orbit ${n0(g.to[j][i])}` : n0(g.to[j][i]), tops[j][i], j ? 'num soft' : 'num'), j, i]); }); }); DAYS.forEach((d, i) => o.label(short(d), foot[i], 'day')); };
  words();
  o.fit = () => { const q = room(o, W + 1.9, 250, 205); H = q.H; cy = q.y; px = q.s; cam.userData.d = q.d; foot.forEach((p) => p.set(p.x, (innerWidth < 900 ? -36 : -62) * q.s, 0)); };
  o.points = () => tags.map(([q, j, i]) => ({p: q.p, text: `${NAME[KEYS[j]]}, ${short(DAYS[i])}: ${n0(g.to[j][i])} people`}));
  o.set = (w) => { b = w; g.set(w); words(); };
  o.frame = (t) => {
    g.step(t, 0.09, 1.9);
    cloth.forEach((m, k) => {
      const f = curve(g.now[k]), p = m.geometry.attributes.position, s = g.show[k]; m.visible = s > 0.02; if (!m.visible) return; m.material.opacity = clamp(s * 1.2);
      for (let a = 0, q = 0; a <= NZ; a++) { const v = a / NZ - 0.5; for (let i = 0; i <= NX; i++, q++) { const u = i / NX, x = u * (n - 1), y = (f(x) / g.max) * H, fold = Math.sin(u * 21 + v * 5 + t * 0.7 + k) * 0.16 + Math.sin(u * 9 - v * 8 - t * 0.5) * 0.18 + Math.sin(u * 47 + v * 9 - t * 0.9) * 0.035; p.setXYZ(q, (u - 0.5) * W * 1.04, y + fold * v * 2 - v * v * 2.2, v * 3.4 + Math.sin(u * 13 + t * 0.4) * 0.14 * v); } }
      p.needsUpdate = true; m.geometry.computeVertexNormals(); DAYS.forEach((_, i) => { tops[k][i].y = (g.now[k][i] / g.max) * H + 24 * px + 0.2; tops[k][i].z = m.position.z; });
    });
    const d = cam.userData.d; cam.position.set(P.x * 1.6, cy + d * 0.1 + P.y * 0.8, d); cam.lookAt(0, cy, 0);
  };
  return o;
};
