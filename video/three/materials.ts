/** Procedural materials. Every texture is generated here, so there is nothing to license. */
import * as THREE from 'three';
import {clamp, lerp, rng} from '../system/time';

/** Tileable value noise, several octaves, 0..1. */
export const noiseField = (size: number, cells: [number, number], octaves: number, seed: number) => {
  const out = new Float32Array(size * size); let amp = 1, total = 0;
  for (let o = 0; o < octaves; o++) {
    const cx = cells[0] << o, cy = cells[1] << o, r = rng(seed + o * 101);
    const g = Float32Array.from({length: cx * cy}, r);
    for (let y = 0; y < size; y++) {
      const fy = (y / size) * cy, y0 = Math.floor(fy), ty = fy - y0, sy = ty * ty * (3 - 2 * ty);
      const a0 = (y0 % cy) * cx, a1 = ((y0 + 1) % cy) * cx;
      for (let x = 0; x < size; x++) {
        const fx = (x / size) * cx, x0 = Math.floor(fx), tx = fx - x0, sx = tx * tx * (3 - 2 * tx), x1 = (x0 + 1) % cx;
        out[y * size + x] += amp * lerp(lerp(g[a0 + x0], g[a0 + x1], sx), lerp(g[a1 + x0], g[a1 + x1], sx), sy);
      }
    }
    total += amp; amp *= 0.5;
  }
  for (let i = 0; i < out.length; i++) out[i] /= total;
  return out;
};
export const toTexture = (size: number, px: (i: number, x: number, y: number) => [number, number, number], srgb = false) => {
  const d = new Uint8Array(size * size * 4);
  for (let y = 0, i = 0; y < size; y++) for (let x = 0; x < size; x++, i++) {
    const c = px(i, x, y); d[i * 4] = clamp(c[0]) * 255; d[i * 4 + 1] = clamp(c[1]) * 255; d[i * 4 + 2] = clamp(c[2]) * 255; d[i * 4 + 3] = 255;
  }
  const t = new THREE.DataTexture(d, size, size); t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t;
};
export const normalFrom = (h: Float32Array, size: number, strength: number) =>
  toTexture(size, (_, x, y) => {
    const at = (a: number, b: number) => h[((b + size) % size) * size + ((a + size) % size)];
    const dx = (at(x - 1, y) - at(x + 1, y)) * strength, dy = (at(x, y - 1) - at(x, y + 1)) * strength, l = Math.hypot(dx, dy, 1);
    return [dx / l * .5 + .5, dy / l * .5 + .5, 1 / l * .5 + .5];
  });
/** Roughness lives in G, metalness in B, as Three.js expects. */
export const roughMetal = (h: Float32Array, size: number, rough: [number, number], metal: [number, number] = [1, 1]) =>
  toTexture(size, (i) => [1, lerp(rough[0], rough[1], h[i]), lerp(metal[0], metal[1], h[i])]);
export const colourFrom = (h: Float32Array, size: number, a: string, b: string) => {
  const A = new THREE.Color(a).convertLinearToSRGB(), B = new THREE.Color(b).convertLinearToSRGB();
  return toTexture(size, (i) => [lerp(A.r, B.r, h[i]), lerp(A.g, B.g, h[i]), lerp(A.b, B.b, h[i])], true);
};

export const canvasTexture = (w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void) => {
  const el = document.createElement('canvas'); el.width = w; el.height = h;
  draw(el.getContext('2d')!, w, h);
  const t = new THREE.CanvasTexture(el); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};

/** Studio lighting made of softboxes, baked to an environment map. */
export type Softbox = {pos: [number, number, number]; size: [number, number]; colour: string; power: number};
export const studioEnv = (r: THREE.WebGLRenderer, boxes: Softbox[], ambient = '#05060c') => {
  const s = new THREE.Scene(); s.background = new THREE.Color(ambient);
  for (const b of boxes) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(...b.size), new THREE.MeshBasicMaterial({color: new THREE.Color(b.colour).multiplyScalar(b.power), side: THREE.DoubleSide}));
    m.position.set(...b.pos); m.lookAt(0, 0, 0); s.add(m);
  }
  const g = new THREE.PMREMGenerator(r); const e = g.fromScene(s, 0.015, 0.1, 100).texture; g.dispose(); return e;
};

/** Rounded slab with bevelled edges. UVs run 0..1 across the face, so one texture covers it. */
export const slab = (w: number, h: number, d: number, radii: number | [number, number, number, number], bevel = 0.04, seg = 5) => {
  const [tl, tr, br, bl] = typeof radii === 'number' ? [radii, radii, radii, radii] : radii;
  const x = w / 2 - bevel, y = h / 2 - bevel, s = new THREE.Shape();
  s.moveTo(-x + tl, y); s.lineTo(x - tr, y); s.absarc(x - tr, y - tr, tr, Math.PI / 2, 0, true);
  s.lineTo(x, -y + br); s.absarc(x - br, -y + br, br, 0, -Math.PI / 2, true);
  s.lineTo(-x + bl, -y); s.absarc(-x + bl, -y + bl, bl, -Math.PI / 2, -Math.PI, true);
  s.lineTo(-x, y - tl); s.absarc(-x + tl, y - tl, tl, Math.PI, Math.PI / 2, true);
  const g = new THREE.ExtrudeGeometry(s, {depth: d - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: seg, curveSegments: 10});
  g.translate(0, 0, -(d - bevel * 2) / 2);
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  return g;
};
