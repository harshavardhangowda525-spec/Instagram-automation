/** The wall behind a shot, one per world. Joints, grain and veins are generated, with matching relief so the light catches them. */
import * as THREE from 'three';
import {noiseField, normalFrom, toTexture} from '../materials';
import {clamp, rng} from '../../system/time';
import {lookOf, type World} from '../../system/worlds';

const S = 768;
const frac = (x: number) => x - Math.floor(x), edge = (f: number, w: number) => clamp(Math.min(f, 1 - f) / w);
/** Per pixel: height (relief), shade (mix of the two wall colours), joint (how much of the joint colour). */
const field = (kind: World) => {
  const n = noiseField(S, [4, 4], 5, 31), fine = noiseField(S, [48, 48], 2, 7), grain = noiseField(S, [40, 2], 4, 12), r = rng(9), cell = Float32Array.from({length: 4096}, r);
  const h = new Float32Array(S * S), shade = new Float32Array(S * S), joint = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = y * S + x, u = x / S, v = y / S;
    if (kind === 'brick') { const row = Math.floor(v * 10), cu = u * 4 + (row % 2) * 0.5, e = Math.min(edge(frac(cu), 0.035), edge(frac(v * 10), 0.09)); h[i] = e * 0.75 + fine[i] * 0.3; shade[i] = cell[(row * 7 + (Math.floor(cu) % 4)) % 4096] * 0.8 + n[i] * 0.3; joint[i] = 1 - e; }
    else if (kind === 'tiles') { const cu = u * 6, cv = v * 6, e = Math.min(edge(frac(cu), 0.03), edge(frac(cv), 0.03)); h[i] = e + n[i] * 0.12; shade[i] = cell[(Math.floor(cv) * 6 + Math.floor(cu)) % 4096] * 0.7 + n[i] * 0.4; joint[i] = e < 0.5 ? 1 : 0; }
    else if (kind === 'wood') { const s = frac(u * 9), p = Math.sin(s * Math.PI); h[i] = p ** 0.45 + grain[i] * 0.07; shade[i] = clamp((grain[i] - 0.3) * 2.2) * 0.8 + cell[Math.floor(u * 9)] * 0.3; joint[i] = clamp(1 - p * 6); }
    else if (kind === 'marble') { const a = Math.abs(Math.sin((u * 1.6 + v * 2.3 + n[i] * 2.4) * Math.PI)), b = Math.abs(Math.sin((u * 3.1 - v * 1.7 + n[i] * 3.6 + 0.4) * Math.PI)), thick = 0.4 + 1.6 * n[(i + S * 260 + 97) % (S * S)] ** 2; h[i] = 0; shade[i] = clamp(n[i] * 1.6 - 0.3); joint[i] = Math.max(clamp(1 - a / (0.05 * thick)) * 0.9, clamp(1 - b / (0.018 * thick)) * 0.45, clamp(1 - a / 0.3) * 0.1); }
    else if (kind === 'concrete') { const e = Math.min(edge(frac(u * 2), 0.008), edge(frac(v * 2), 0.008)), d = Math.hypot(frac(u * 4) - 0.5, frac(v * 4) - 0.5); h[i] = e * 0.6 + fine[i] * 0.25 + n[i] * 0.2 + (d < 0.05 ? -0.6 : 0); shade[i] = clamp((n[i] - 0.25) * 2); joint[i] = Math.max(1 - e, d < 0.05 ? 1 : 0) * 0.8; }
    else { h[i] = fine[i] * 0.45 + n[i] * 0.6; shade[i] = clamp((n[i] - 0.3) * 2.4); joint[i] = clamp((0.4 - fine[i]) * 3) * 0.35; }
  }
  return {h, shade, joint};
};
export const makeWall = (env: THREE.Texture, world: World, scale = 1) => {
  const k = lookOf(world), g = new THREE.Group(), {h, shade, joint} = field(world), [A, B, J] = k.wall.map((c) => new THREE.Color(c).convertLinearToSRGB());
  const mix = (i: number, a: 'r' | 'g' | 'b') => { const s = clamp(shade[i]), c = A[a] + (B[a] - A[a]) * s; return c + (J[a] - c) * joint[i]; };
  const map = toTexture(S, (i) => [mix(i, 'r'), mix(i, 'g'), mix(i, 'b')], true), nm = normalFrom(h, S, 5 * k.relief), size = 16; for (const t of [map, nm]) if (world !== 'marble') t.repeat.set(2, 3);
  const mat = new THREE.MeshPhysicalMaterial({map, normalMap: nm, roughness: k.rough, clearcoat: k.coat, clearcoatRoughness: 0.12, envMap: env, envMapIntensity: k.coat > 0.5 ? 0.55 : 0.3});
  if (world === 'paper') {
    // Layers of cut paper, each with a taller arch cut out of it than the one behind.
    ['#ffb35c', '#f5803f', '#ec5a3c', '#cf3a37'].forEach((c, i) => {
      const s = new THREE.Shape(), W = 9, H = 12, w = 1.55 + i * 0.62, top = 1 + i * 0.72, hole = new THREE.Path(); s.moveTo(-W, -H); s.lineTo(W, -H); s.lineTo(W, H); s.lineTo(-W, H); s.closePath();
      hole.moveTo(-w, -H + 1); hole.lineTo(-w, top); hole.absarc(0, top, w, Math.PI, 0, true); hole.lineTo(w, -H + 1); hole.closePath(); s.holes.push(hole);
      const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, {depth: 0.05, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2, curveSegments: 48}), new THREE.MeshStandardMaterial({color: c, roughness: 0.95, normalMap: nm, normalScale: new THREE.Vector2(0.25, 0.25), envMap: env, envMapIntensity: 0.25})); m.position.z = -1.05 + i * 0.3; m.castShadow = m.receiveShadow = true; g.add(m);
    });
    const back = new THREE.Mesh(new THREE.PlaneGeometry(size * 1.4, size * 1.5), new THREE.MeshStandardMaterial({color: '#ffd98a', roughness: 1, envMap: env, envMapIntensity: 0.2})); back.position.z = -1.35; back.receiveShadow = true; g.add(back);
  } else { const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size * 1.5), mat); m.receiveShadow = true; g.add(m); }
  if (world === 'plaster') { // painted in two colours, the way many shops here are
    const low = new THREE.Mesh(new THREE.PlaneGeometry(size, 9), new THREE.MeshPhysicalMaterial({color: '#1f5f9e', normalMap: nm, roughness: 0.4, clearcoat: 0.5, clearcoatRoughness: 0.25, envMap: env, envMapIntensity: 0.45})), line = new THREE.Mesh(new THREE.PlaneGeometry(size, 0.16), new THREE.MeshStandardMaterial({color: '#f3ead2', roughness: 0.7})); low.position.set(0, -6.1, 0.004); line.position.set(0, -1.56, 0.008); low.receiveShadow = line.receiveShadow = true; g.add(low, line);
    // sunlight through a window, falling across the wall
    const sun = new THREE.MeshBasicMaterial({color: '#fff0c0', transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false});
    for (let a = 0; a < 2; a++) for (let b = 0; b < 3; b++) { const s = new THREE.Shape(), x = -2.9 + a * 2.3, y = -3.4 + b * 2.3 + a * 0.7; s.moveTo(x, y); s.lineTo(x + 2, y + 0.6); s.lineTo(x + 2.5, y + 2.6); s.lineTo(x + 0.5, y + 2); s.closePath(); const p = new THREE.Mesh(new THREE.ShapeGeometry(s), sun); p.position.z = 0.01; g.add(p); }
  }
  g.scale.setScalar(scale); return g;
};
