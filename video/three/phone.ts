/** A titanium phone whose screen is a live 2D canvas. */
import * as THREE from 'three';
import {slab} from './materials';

export const SCREEN = {w: 860, h: 1840};
export const makePhone = (draw: (c: CanvasRenderingContext2D, t: number) => void, env: THREE.Texture) => {
  const H = 4.3, W = H * (SCREEN.w / SCREEN.h) , group = new THREE.Group();
  const frame = new THREE.Mesh(slab(W + 0.13, H + 0.13, 0.26, 0.32, 0.06, 8),
    new THREE.MeshPhysicalMaterial({color: '#8e8a96', metalness: 1, roughness: 0.32, envMap: env, envMapIntensity: 1.5}));
  const glass = new THREE.Mesh(slab(W + 0.04, H + 0.04, 0.05, 0.3, 0.012, 3),
    new THREE.MeshPhysicalMaterial({color: '#020205', roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.03, envMap: env, envMapIntensity: 0.7}));
  glass.position.z = 0.118;
  const el = document.createElement('canvas'); el.width = SCREEN.w; el.height = SCREEN.h;
  const ctx = el.getContext('2d')!, map = new THREE.CanvasTexture(el); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  const screenGeo = new THREE.ShapeGeometry((() => { const s = new THREE.Shape(), x = W / 2 - 0.05, y = H / 2 - 0.05, r = 0.24;
    s.moveTo(-x + r, y); s.lineTo(x - r, y); s.absarc(x - r, y - r, r, Math.PI / 2, 0, true); s.lineTo(x, -y + r); s.absarc(x - r, -y + r, r, 0, -Math.PI / 2, true);
    s.lineTo(-x + r, -y); s.absarc(-x + r, -y + r, r, -Math.PI / 2, -Math.PI, true); s.lineTo(-x, y - r); s.absarc(-x + r, y - r, r, Math.PI, Math.PI / 2, true); return s; })(), 12);
  const p = screenGeo.attributes.position, uv = screenGeo.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / (W - 0.1) + 0.5, p.getY(i) / (H - 0.1) + 0.5);
  // The screen emits its picture; a clear glossy coat on top still catches the room.
  const mat = new THREE.MeshPhysicalMaterial({color: '#000', roughness: 1, specularIntensity: 0, clearcoat: 0.22, clearcoatRoughness: 0.03, envMap: env, envMapIntensity: 0.5, emissive: '#fff', emissiveMap: map, emissiveIntensity: 1});
  const screen = new THREE.Mesh(screenGeo, mat); screen.position.z = 0.146;
  const lens = new THREE.Group();
  for (const [x, y] of [[0.52, 1.72], [0.52, 1.24], [0.08, 1.48]]) {
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.21, 0.09, 40), frame.material); ring.rotation.x = Math.PI / 2; ring.position.set(x, y, -0.16); lens.add(ring);
    const g = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.1, 40), glass.material); g.rotation.x = Math.PI / 2; g.position.set(x, y, -0.165); lens.add(g);
  }
  group.add(frame, glass, screen, lens);
  group.traverse((o) => { o.castShadow = o.receiveShadow = true; });
  return {group, material: mat, paint: (t: number) => { ctx.save(); draw(ctx, t); ctx.restore(); map.needsUpdate = true; }};
};
export const rr = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number | number[]) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
/** Word-wraps and returns the lines. Set ctx.font first. */
export const wrap = (c: CanvasRenderingContext2D, text: string, max: number) => {
  const lines: string[] = []; let line = '';
  for (const w of text.split(' ')) { const n = line ? `${line} ${w}` : w; if (c.measureText(n).width > max && line) { lines.push(line); line = w; } else line = n; }
  lines.push(line); return lines;
};
