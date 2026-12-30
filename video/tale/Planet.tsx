/** Orbit's own object: a glossy planet with a white ring and a small green moon, drawn in 3D for every frame. */
import React from 'react';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import type {Pose} from '../night/Hero';
import {BX, BY, CH, CW} from '../system/safe';
type Stage = {r: THREE.WebGLRenderer; s: THREE.Scene; c: THREE.PerspectiveCamera; out: THREE.Group; g: THREE.Group; moon: THREE.Mesh; rim: THREE.DirectionalLight};
const make = (cv: HTMLCanvasElement): Stage => {
  const r = new THREE.WebGLRenderer({canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true}); r.setPixelRatio(1); r.setSize(CW, CH, false); r.toneMapping = THREE.NoToneMapping; r.setClearColor(0, 0);
  const s = new THREE.Scene(); s.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.05).texture; s.environmentIntensity = 0.45;
  const c = new THREE.PerspectiveCamera(2 * Math.atan((9.6 + BY / 100) / 34) * (180 / Math.PI), CW / CH, 0.1, 80); c.position.set(0, 0, 34);
  const g = new THREE.Group(), out = new THREE.Group(), m = (color: number, rough = 0.28) => new THREE.MeshPhysicalMaterial({color, roughness: rough, metalness: 0.04, clearcoat: 1, clearcoatRoughness: 0.12});
  g.add(new THREE.Mesh(new THREE.SphereGeometry(1.28, 80, 56), m(0x6a3dff))); const ring = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.17, 26, 150), m(0xffffff, 0.2)); ring.rotation.x = 1.25; ring.rotation.y = 0.3; g.add(ring); const moon = new THREE.Mesh(new THREE.SphereGeometry(0.36, 40, 28), m(0x12d694)); ring.add(moon);
  out.add(g); s.add(out); const key = new THREE.DirectionalLight(0xffffff, 2); key.position.set(-4, 7, 8); s.add(key); const rim = new THREE.DirectionalLight(0xc06bff, 1.8); rim.position.set(6, -4, 2); s.add(rim); return {r, s, c, out, g, moon, rim};
};
export const Planet: React.FC<{p: Pose; t: number}> = ({p, t}) => {
  const ref = React.useRef<HTMLCanvasElement>(null), st = React.useRef<Stage | null>(null);
  React.useLayoutEffect(() => { const q = (st.current ??= make(ref.current!)), k = p.w / 418; q.out.position.set((p.x - 540) / 100, (960 - p.y) / 100, 0); q.out.scale.set(k * p.sx, k * p.sy, k); q.g.rotation.set(p.rx * 1, p.ry * 0.5 - 0.2, p.rz - 0.25); q.moon.position.set(1.9 * Math.cos(t * 3.4), 1.9 * Math.sin(t * 3.4), 0); q.r.render(q.s, q.c); });
  return <canvas ref={ref} width={CW} height={CH} style={{position: 'absolute', left: -BX, top: -BY, width: 1080 + BX * 2, height: 1920 + BY * 2}} />;
};
