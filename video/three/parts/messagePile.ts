/** Messages as physical tiles that fall and stack up. The physics is solved once, before frame 0. */
import Matter from 'matter-js';
import * as THREE from 'three';
import {canvasTexture, slab} from '../materials';
import {lerp, rng} from '../../system/time';

export type Msg = {text: string; time: string; at: number; x: number; tone?: 'white' | 'lilac' | 'dark' | readonly string[]};
export type Tile = {mesh: THREE.Mesh; w: number; h: number; pose: (t: number) => {x: number; y: number; a: number; speed: number}; landed: number; seed: number};

const TONES = {white: ['#ece9e2', '#090812', '#5d5a70'], lilac: ['#cfc8ff', '#0e0b2b', '#48427e'], dark: ['#3b3670', '#f4f2ff', '#a8a3d2'], coral: ['#ff7a55', '#0d0200', '#3a0e02']} as const;
export const messageTile = (text: string, time: string, tone: keyof typeof TONES | readonly string[], env: THREE.Texture, scale = 1) => {
  const c = document.createElement('canvas').getContext('2d')!; c.font = '700 60px Jakarta';
  const lines: string[] = []; let line = '';
  for (const w of text.split(' ')) { const n = line ? `${line} ${w}` : w; if (c.measureText(n).width > 560 && line) { lines.push(line); line = w; } else line = n; } lines.push(line);
  const tw = Math.max(...lines.map((l) => c.measureText(l).width)), pw = Math.max(330, tw + 100), ph = lines.length * 72 + 96;
  const [bg, ink, sub] = typeof tone === 'string' ? TONES[tone] : tone, w = (pw / 230) * scale, h = (ph / 230) * scale;
  const map = canvasTexture(pw * 1.5, ph * 1.5, (k) => {
    k.scale(1.5, 1.5); k.fillStyle = bg; k.fillRect(0, 0, pw, ph); k.fillStyle = ink; k.font = '700 60px Jakarta'; k.textBaseline = 'middle';
    lines.forEach((l, i) => k.fillText(l, 50, 58 + i * 72)); k.fillStyle = sub; k.font = '600 32px Jakarta'; k.textAlign = 'right'; k.fillText(time, pw - 44, ph - 34);
  });
  const mesh = new THREE.Mesh(slab(w, h, 0.34 * scale, [0.24, 0.24, 0.24, 0.05].map((r) => r * scale) as [number, number, number, number], 0.055 * scale, 5),
    new THREE.MeshPhysicalMaterial({map, roughness: 0.42, specularIntensity: 0.35, clearcoat: 0.35, clearcoatRoughness: 0.16, envMap: env, envMapIntensity: tone === 'dark' ? 0.9 : 0.5}));
  mesh.castShadow = mesh.receiveShadow = true;
  return {mesh, w, h};
};

export const makePile = (msgs: Msg[], env: THREE.Texture, floorY: number, halfWidth: number, duration: number) => {
  const S = 100, HZ = 120, engine = Matter.Engine.create({positionIterations: 14, velocityIterations: 12}); engine.gravity.y = 2.6;
  const wall = {isStatic: true, friction: 0.2};
  Matter.Composite.add(engine.world, [
    Matter.Bodies.rectangle(0, -floorY * S + 100, 4000, 200, {isStatic: true, friction: 0.9}),
    Matter.Bodies.rectangle(-halfWidth * S - 100, 0, 200, 8000, wall), Matter.Bodies.rectangle(halfWidth * S + 100, 0, 200, 8000, wall)]);
  const r = rng(77);
  const items = msgs.map((m) => {
    const tile = messageTile(m.text, m.time, m.tone ?? 'white', env);
    const body = Matter.Bodies.rectangle(m.x * S, -9.2 * S, tile.w * S, tile.h * S, {chamfer: {radius: 20}, friction: 0.55, frictionStatic: 0.9, restitution: 0.12, density: 0.002, angle: (r() - 0.5) * 0.36});
    return {m, tile, body, track: [] as number[], seed: r(), landed: 0};
  });
  const steps = Math.ceil(duration * HZ), r2 = rng(3);
  for (let s = 0; s <= steps; s++) {
    const t = s / HZ;
    for (const it of items) {
      if (!it.body.parts || t < it.m.at) { it.track.push(it.m.x, 12, 0, 0); continue; }
      if (!Matter.Composite.get(engine.world, it.body.id, 'body')) { Matter.Composite.add(engine.world, it.body); Matter.Body.setVelocity(it.body, {x: (r2() - 0.5) * 2, y: 22}); Matter.Body.setAngularVelocity(it.body, (r2() - 0.5) * 0.05); }
    }
    // Tiles want to stay upright, so the wall can be read.
    for (const it of items) if (t >= it.m.at) Matter.Body.setAngularVelocity(it.body, it.body.angularVelocity * 0.97 - Math.sin(it.body.angle) * 0.0035);
    Matter.Engine.update(engine, 1000 / HZ);
    for (const it of items) if (t >= it.m.at) {
      const b = it.body, sp = Math.hypot(b.velocity.x, b.velocity.y);
      it.track.push(b.position.x / S, -b.position.y / S, -b.angle, sp);
      if (!it.landed && t > it.m.at + 0.12 && sp < 12) it.landed = t;
    }
  }
  const tiles: Tile[] = items.map((it) => ({
    mesh: it.tile.mesh, w: it.tile.w, h: it.tile.h, seed: it.seed, landed: it.landed,
    pose: (t) => { const f = Math.min(steps - 1.001, Math.max(0, t * HZ)), i = Math.floor(f), k = f - i, a = it.track, o = i * 4;
      return {x: lerp(a[o], a[o + 4], k), y: lerp(a[o + 1], a[o + 5], k), a: lerp(a[o + 2], a[o + 6], k), speed: lerp(a[o + 3], a[o + 7], k)}; },
  }));
  return tiles;
};
