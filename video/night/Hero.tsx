/** Our own object, a soft gold infinity, drawn in real 3D for every frame so that it can tumble, land and squash. Positions are in pixels of the 1080 by 1920 picture. */
import React from 'react';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {BX, BY, CH, CW} from '../system/safe';
export type Pose = {x: number; y: number; w: number; rx: number; ry: number; rz: number; sx: number; sy: number; day: number};
type Stage = {r: THREE.WebGLRenderer; s: THREE.Scene; c: THREE.PerspectiveCamera; g: THREE.Group; out: THREE.Group; key: THREE.DirectionalLight; rim: THREE.DirectionalLight; mat: THREE.MeshPhysicalMaterial};
class Eight extends THREE.Curve<THREE.Vector3> { getPoint(u: number, o = new THREE.Vector3()) { const a = u * Math.PI * 2, d = 1 + Math.sin(a) ** 2 * 0.86; return o.set((1.62 * Math.cos(a)) / d, (2.35 * Math.sin(a) * Math.cos(a)) / d, 0.4 * Math.sin(a)); } }
const make = (cv: HTMLCanvasElement): Stage => {
  const r = new THREE.WebGLRenderer({canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true}); r.setPixelRatio(1); r.setSize(CW, CH, false); r.toneMapping = THREE.NoToneMapping; r.setClearColor(0, 0);
  const s = new THREE.Scene(); s.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.05).texture; s.environmentIntensity = 0.42;
  const c = new THREE.PerspectiveCamera(2 * Math.atan((9.6 + BY / 100) / 34) * (180 / Math.PI), CW / CH, 0.1, 80); c.position.set(0, 0, 34);
  const mat = new THREE.MeshPhysicalMaterial({color: 0xff9400, metalness: 0.08, roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.12}), g = new THREE.Group(), out = new THREE.Group(); g.add(new THREE.Mesh(new THREE.TubeGeometry(new Eight(), 260, 0.47, 30, true), mat)); out.add(g); s.add(out);
  const key = new THREE.DirectionalLight(0xfff0d0, 1.9); key.position.set(-4, 7, 8); s.add(key); const rim = new THREE.DirectionalLight(0x5c86ff, 1.6); rim.position.set(6, -4, 2); s.add(rim); return {r, s, c, g, out, key, rim, mat};
};
export const Hero: React.FC<{p: Pose}> = ({p}) => {
  const ref = React.useRef<HTMLCanvasElement>(null), st = React.useRef<Stage | null>(null);
  React.useLayoutEffect(() => { const q = (st.current ??= make(ref.current!)), k = p.w / 418; q.out.position.set((p.x - 540) / 100, (960 - p.y) / 100, 0); q.out.scale.set(k * p.sx, k * p.sy, k); q.g.rotation.set(p.rx, p.ry, p.rz); q.rim.intensity = 1.7 - p.day * 1.2; q.rim.color.set(p.day > 0.5 ? 0xffb070 : 0x5c86ff); const sun = p.day > 0.5; q.mat.color.set(sun ? 0xffc02e : 0xff9400); q.mat.emissive.set(sun ? 0xffa820 : 0); q.mat.emissiveIntensity = sun ? 0.45 : 0; q.r.render(q.s, q.c); });
  return <canvas ref={ref} width={CW} height={CH} style={{position: 'absolute', left: -BX, top: -BY, width: 1080 + BX * 2, height: 1920 + BY * 2}} />;
};
