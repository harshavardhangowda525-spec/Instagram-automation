/**
 * Reusable scenes. Each one is a ShotFactory: give it words and data, get a finished 3D shot.
 * New reels combine these and add one fresh element. Previews: compositions named "scene-*".
 */
import * as THREE from 'three';
import type {ShotFactory} from '../three/engine';
import {studioEnv} from '../three/materials';
import {makePhone} from '../three/phone';
import {type ChatScript, drawChat} from '../three/parts/chatScreen';
import {makePile, messageTile, type Msg} from '../three/parts/messagePile';
import {makePlanet, makeSpace} from '../three/parts/planet';
import {drawSite, type SiteScript} from '../three/parts/siteScreen';
import {makeInterior, makeShutter} from '../three/parts/shutter';
import {type Hero, makeBokeh, makeRain, makeStreet, makeWetRoad, signBox} from '../three/parts/street';
import {ignite} from '../three/lightsOn';
import {ease, keys, lerp, seg, shake, spring} from '../system/time';

const base = (renderer: THREE.WebGLRenderer, fov = 34) => {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(fov, 9 / 16, 0.05, 90);
  const env = studioEnv(renderer, [{pos: [-6, 7, 5], size: [5, 5], colour: '#ffb070', power: 3}, {pos: [8, 2, 4], size: [2, 10], colour: '#7f8cff', power: 2}, {pos: [0, 9, -2], size: [10, 2], colour: '#ffffff', power: 1.6}, {pos: [-9, -1, 1], size: [1, 9], colour: '#ffffff', power: 2.4}]);
  const lamp = new THREE.SpotLight('#ffa257', 330, 0, 0.75, 0.7, 1.4); lamp.castShadow = true; lamp.shadow.mapSize.set(1024, 1024); lamp.shadow.bias = -0.0006; lamp.shadow.normalBias = 0.02; lamp.shadow.camera.near = 3; lamp.shadow.camera.far = 40;
  const fill = new THREE.DirectionalLight('#6d83ff', 0.6); fill.position.set(6, 3, 6); scene.add(lamp, lamp.target, fill, new THREE.AmbientLight('#4a4a80', 0.35));
  const light = (s: {u: number; v: number}, x = -6.4, y = 7.6, z = 9) => lamp.position.set(x + (s.u - 0.5) * 0.9, y + (s.v - 0.5) * 0.9, z);
  const aim = (p: [number, number, number], at: [number, number, number]) => { camera.position.set(...p); camera.up.set(0, 1, 0); camera.lookAt(...at); };
  return {scene, camera, env, lamp, light, aim};
};

/** 1. A painted steel shutter slams shut over a lit shop. Hook for anything about being closed, late or missed. */
export const shutterSlam: ShotFactory<{word: string}> = ({renderer}, {word}) => {
  const b = base(renderer), shutter = makeShutter(b.env, word), inside = makeInterior(); b.scene.add(shutter, inside);
  return {scene: b.scene, camera: b.camera, lens: () => ({focus: 17, aperture: 0.05}), sampling: (t) => (t < 0.4 ? 1.6 : 1), update: (t, s) => { b.light(s); shutter.position.y = lerp(6.6, 1.8, ease.in(seg(t, -0.3, 0.34))) + shake(t - 0.34, 0.12, 0.8, 11); inside.visible = t < 0.44; b.aim([lerp(-1.2, 0, ease.soft(seg(t, 0, 3))), shake(t - 0.34, 0.1), lerp(15, 17.4, ease.out(seg(t, 0, 2.4)))], [0, 0, 0]); }};
};
/** 2. Messages fall and stack into a wall. For overload, demand, requests, reviews. */
export const messageWall: ShotFactory<{messages: Msg[]; seconds: number; lead?: number}> = ({renderer}, {messages, seconds, lead = 0}) => {
  const b = base(renderer), wall = makeShutter(b.env, ' '); wall.position.y = 1.8; b.scene.add(wall); const pile = makePile(messages, b.env, -3.35, 2.75, seconds + lead);
  // A steel ledge holds the pile above Instagram's own buttons.
  const ledge = new THREE.Mesh(new THREE.BoxGeometry(9, 0.22, 1.5), new THREE.MeshStandardMaterial({color: '#5d6068', metalness: 1, roughness: 0.4, envMap: b.env})); ledge.position.set(0, -3.46, 0.6); ledge.castShadow = ledge.receiveShadow = true; b.scene.add(ledge); pile.forEach((p) => b.scene.add(p.mesh));
  return {scene: b.scene, camera: b.camera, lens: () => ({focus: 16.8, aperture: 0.05}), update: (t, s) => { b.light(s); pile.forEach((p, i) => { const q = p.pose(t + lead); p.mesh.visible = t + lead > messages[i].at; p.mesh.position.set(q.x, q.y, 0.42 + p.seed * 0.12); p.mesh.rotation.set((p.seed - 0.5) * 0.05, 0, q.a); }); b.aim([lerp(-0.6, 0.5, t / seconds), pile.reduce((a, p) => a + shake(t + lead - p.landed, 0.02, p.seed * 8, 13), 0), 17.2], [0, 0, 0]); }};
};
/** 3. One message thrown at the lens. For the line that has to hurt. */
export const thrownMessage: ShotFactory<{text: string; time: string; at: number; seconds?: number; beat?: number; tone?: 'coral' | 'white' | 'lilac' | 'dark'}> = ({renderer}, {text, time, at, seconds = 3, beat = 99, tone = 'coral'}) => {
  const b = base(renderer), wall = makeShutter(b.env, ' '); wall.position.y = 1.8; const m = messageTile(text, time, tone, b.env, 1.2); b.scene.add(wall, m.mesh);
  return {scene: b.scene, camera: b.camera, lens: (t) => ({focus: lerp(12.6, 11.2, ease.soft(seg(t, 0, 3))) - 1.3 + 1.3 * ease.out(seg(t, beat, beat + 0.3)), aperture: 0.15}), sampling: (t) => (t < at + 0.1 ? 1.6 : 1), update: (t, s) => { b.lamp.color.set('#7f9bff'); b.light(s); const f = ease.in(seg(t, at - 0.3, at)), k = t - at; m.mesh.visible = f > 0; m.mesh.position.set(lerp(0.6, 0, f) + shake(k, 0.05, 1), lerp(3.4, 0.2, f), lerp(6.5, 1.15, f)); const sway = seg(t, at, at + seconds), hit = spring(t - beat, 1.7, 0.45), fall = ease.in(seg(t, seconds - 0.6, seconds)); m.mesh.position.x += 0.12 * hit; m.mesh.position.y -= 0.35 * hit + 5 * fall; m.mesh.rotation.set(lerp(-0.9, -0.03, f) + shake(k, 0.06, 2), lerp(0.5, lerp(-0.2, 0.2, sway), f), lerp(0.5, lerp(-0.07, 0.02, sway), f) - 0.2 * hit - 0.7 * fall); b.aim([lerp(-1.7, 1.7, sway) + shake(k, 0.12) + shake(t - beat, 0.08, 4), 0.2 + shake(k, 0.16, 1), lerp(12.6, 11.2, ease.soft(seg(t, 0, 3))) + 1.3 * hit], [0, 0.2, 0]); }};
};
/** 4. Orbit's planet assembles in space. Brand reveal and end card. */
export const planetReveal: ShotFactory<{y?: number}> = ({renderer}, {y = 1}) => {
  const b = base(renderer), space = makeSpace(), p = makePlanet(b.env); space.defocus(0); b.scene.add(space.group, p.group); const rim = new THREE.DirectionalLight('#ff8d63', 2.4); rim.position.set(5, -3, -8); b.scene.add(rim);
  return {scene: b.scene, camera: b.camera, look: () => ({bloom: 0.6}), lens: () => ({focus: 14.5, aperture: 0.05}), update: (t, s) => { b.lamp.color.set('#fff1e4'); b.light(s, -7, 7, 12); p.group.scale.setScalar(lerp(0.4, 1, ease.out(seg(t, 0, 1.4)))); p.group.position.y = y; p.lean.rotation.z = 0.42 - 1.1 * (1 - ease.out(seg(t, 0, 2))); p.ball.rotation.y = t * 0.22; p.ring.scale.setScalar(Math.max(0.001, spring(t - 0.5, 1.4, 0.55))); p.moon.position.set(Math.cos(t * 0.55) * p.ringR, Math.sin(t * 0.55) * p.ringR, 0); p.moon.scale.setScalar(Math.max(0.001, spring(t - 0.8, 1.6, 0.5))); b.aim([0, 0, 15 - t * 0.12], [0, 0, 0]); }};
};
const phoneScene = (draw: (c: CanvasRenderingContext2D, t: number) => void, hits: number[] = []): ShotFactory<unknown> => ({renderer}) => {
  const b = base(renderer), space = makeSpace(), phone = makePhone(draw, b.env); space.defocus(1); b.scene.add(space.group, phone.group);
  return {scene: b.scene, camera: b.camera, perFrame: phone.paint, lens: () => ({focus: 9.8, aperture: 0.1}), sampling: (t) => (t < 0.9 ? 1.5 : 1), update: (t, s) => { b.lamp.color.set('#fff1e4'); b.light(s); const p = spring(t + 0.35, 0.62, 0.72); const near = 1 + 0.045 * (hits.reduce((n, h) => n + ease.soft(seg(t, h - 0.1, h + 0.7)), 0) / Math.max(1, hits.length)) + 0.002 * Math.max(0, t - 0.9); phone.group.scale.setScalar(near); /* grows from its top edge, so it never climbs into the headline */ phone.group.position.set(0, lerp(-6.8, 1.2 - 2.42 * near, p) + Math.sin(t * 1.1) * 0.03, 0); const jolt = hits.reduce((n, h) => n + shake(t - h, 0.05, h, 8), 0); phone.group.position.z = hits.reduce((n, h) => n + 0.22 * Math.exp(-Math.max(0, t - h) * 5) * (t > h ? 1 : 0), 0); phone.group.rotation.set(lerp(-0.75, -0.03, p) + jolt, lerp(-3.5, keys(t, [[0, -0.24], [5, 0.2, ease.soft], [11, -0.16, ease.soft]]), p), lerp(0.4, 0, p)); b.aim([Math.sin(t * 0.7) * 0.25, 0, 10], [0, 0, 0]); }};
};
/** 5. A phone spins up and an Orbit conversation plays out. Only script behaviour that works in the app. */
export const phoneChat: ShotFactory<ChatScript> = (ctx, script) => phoneScene(drawChat(script), [script.at.m1, script.at.m2, script.at.m3, script.at.booked])(ctx, null);
/** 6. A phone shows a local search, then a website builds itself block by block. */
export const phoneSite: ShotFactory<SiteScript> = (ctx, script) => phoneScene(drawSite(script), [script.at.miss, ...script.at.blocks.map((b) => b + 0.2), script.at.live])(ctx, null);
/** 7. A dark shop on a wet street; its sign flickers on. The before-and-after shot for any business. */
export const streetIgnite: ShotFactory<{hero: Hero; at: number}> = ({renderer, width, height}, {hero, at}) => {
  const b = base(renderer, 40); b.lamp.visible = false; const st = makeStreet(b.env, hero), road = makeWetRoad(width, height, -0.12), rain = makeRain(); b.scene.add(st.root, road.mesh, rain.mesh);
  return {scene: b.scene, camera: b.camera, look: (t) => ({exposure: t > at ? 1.25 : 1.9, bloom: t > at ? 0.45 : 0.7}), prepass: (r, _t, s) => road.prepass(r, b.scene, b.camera, s.u, s.v), update: (t) => { const k = ignite(t - at); st.sign.mat.emissiveIntensity = k * 0.8; st.sign.mat.color.setScalar(lerp(1, 0.12, Math.min(1, k)) * 0.3); st.clinicLight.intensity = k * 30; st.spill.intensity = k * 16; st.room.emissiveIntensity = lerp(0.035, 0.6, Math.min(1.3, k)); rain.update(t); b.aim(at > 50 ? [lerp(-2.4, 0.5, ease.soft(seg(t, -0.6, 3.8))), 0.7, lerp(14.6, 11.2, ease.soft(seg(t, -0.6, 3.8)))] : [lerp(1.6, -1.6, ease.soft(seg(t, 0, at + 4.5))), 0.5, lerp(11, 14.2, ease.out(seg(t, at, at + 1.5))) - 2.6 * ease.soft(seg(t, at + 0.7, at + 4.5))], [0, 2.4, 0]); }};
};
/** 8. A glowing sign drops in over a wet road. For a price, an offer or a date. */
export const hangingSign: ShotFactory<{text: string; ink?: string}> = ({renderer, width, height}, {text, ink = '#ffae3b'}) => {
  const b = base(renderer, 40); b.lamp.visible = false; const sign = signBox(4.5, 1.45, '#08090d', ink, text), road = makeWetRoad(width, height, -0.12), rain = makeRain(), glow = new THREE.PointLight(ink, 0, 14, 1.5); b.scene.add(sign.group, road.mesh, rain.mesh, makeBokeh(), glow); road.mat.uniforms.gain.value = 1.5;
  return {scene: b.scene, camera: b.camera, look: () => ({exposure: 1.25, bloom: 0.85}), prepass: (r, _t, s) => road.prepass(r, b.scene, b.camera, s.u, s.v), update: (t) => { const k = ignite(t - 0.12); sign.group.position.set(0, lerp(5, 1.5, spring(t + 0.14, 1.05, 0.42)), 0); sign.group.rotation.set(Math.sin(t * 2.6) * 0.09 * Math.exp(-t * 0.9), 0, Math.sin(t * 2.1 + 1) * 0.035 * Math.exp(-t * 0.8)); sign.mat.emissiveIntensity = k * 2.6; glow.position.set(0, sign.group.position.y - 0.2, 1.8); glow.intensity = k * 20; rain.update(t); b.aim([0, 0.85, 13.4 - t * 0.08], [0, 0.32, 0]); }};
};
