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
import {makeWall} from '../three/parts/wall';
import {DOOR_TURN, makeBill, makeBoard, makeClock, makeDiary, makeDoor} from '../three/parts/props';
import {lookOf, type World} from '../system/worlds';
import {clockStops} from '../daily/spec';
import {ease, keys, lerp, seg, shake, spring} from '../system/time';

/** turn: every second scene is lit from the other side in the world's second colour, so a reel is never one unchanging set. */
type W = {world?: World; turn?: number};
const base = (renderer: THREE.WebGLRenderer, fov = 34, world?: World, turn = 0) => {
  const day = lookOf(world), k = world && world !== 'steel' && turn % 2 ? {...day, lamp: `#${new THREE.Color(day.lamp).lerp(new THREE.Color(day.env[1]), 0.7).getHexString()}`, power: day.power * 0.85, fill: day.lamp, fillPower: 0.35, from: [-day.from[0], day.from[1] - 2, day.from[2]] as [number, number, number], flip: (day.flip * -1) as 1 | -1} : day;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(fov, 9 / 16, 0.05, 90);
  const env = studioEnv(renderer, [{pos: [-6, 7, 5], size: [5, 5], colour: k.env[0], power: 3}, {pos: [8, 2, 4], size: [2, 10], colour: k.env[1], power: 2}, {pos: [0, 9, -2], size: [10, 2], colour: '#ffffff', power: 1.6}, {pos: [-9, -1, 1], size: [1, 9], colour: '#ffffff', power: 2.4}]);
  const lamp = new THREE.SpotLight(k.lamp, k.power, 0, 0.75, 0.7, 1.4); lamp.castShadow = true; lamp.shadow.mapSize.set(1024, 1024); lamp.shadow.bias = -0.0006; lamp.shadow.normalBias = 0.02; lamp.shadow.camera.near = 3; lamp.shadow.camera.far = 40;
  const fill = new THREE.DirectionalLight(k.fill, k.fillPower); fill.position.set(-Math.sign(k.from[0]) * 6, 3, 6); scene.add(lamp, lamp.target, fill, new THREE.AmbientLight(k.ambient, world && world !== 'steel' ? 1.1 : 0.35));
  const light = (s: {u: number; v: number}, x = k.from[0], y = k.from[1], z = k.from[2]) => lamp.position.set(x + (s.u - 0.5) * 0.9, y + (s.v - 0.5) * 0.9, z);
  const aim = (p: [number, number, number], at: [number, number, number]) => { camera.position.set(p[0] * k.flip, p[1], p[2]); camera.up.set(0, 1, 0); camera.lookAt(...at); };
  const look = () => ({tint: k.tint});
  /** Steel keeps its blank shutter; every other world has its own wall. */
  const wall = () => { const w = world && world !== 'steel' ? makeWall(env, world) : makeShutter(env, ' '); if (!world || world === 'steel') w.position.y = 1.8; scene.add(w); return w; };
  return {scene, camera, env, lamp, light, aim, k, look, wall, plain: !world || world === 'steel'};
};

const mood = (c: string): [number, number, number] => { const k = new THREE.Color(c); return [0.72 + 0.4 * k.r, 0.72 + 0.4 * k.g, 0.72 + 0.4 * k.b]; };
/** 1. A painted steel shutter slams shut over a lit shop. Hook for anything about being closed, late or missed. */
export const shutterSlam: ShotFactory<{word: string} & W> = ({renderer}, {word, world, turn}) => {
  const b = base(renderer, 34, world, turn), shutter = makeShutter(b.env, word, b.k.shutter), inside = makeInterior(); b.scene.add(shutter, inside);
  return {scene: b.scene, camera: b.camera, lens: () => ({focus: 17, aperture: 0.05}), sampling: (t) => (t < 0.4 ? 1.6 : 1), update: (t, s) => { b.light(s); shutter.position.y = lerp(6.6, 1.8, ease.in(seg(t, -0.3, 0.34))) + shake(t - 0.34, 0.12, 0.8, 11); inside.visible = t < 0.44; b.aim([lerp(-1.2, 0, ease.soft(seg(t, 0, 3))), shake(t - 0.34, 0.1), lerp(15, 17.4, ease.out(seg(t, 0, 2.4)))], [0, 0, 0]); }};
};
/** 2. Messages fall and stack into a wall. For overload, demand, requests, reviews. */
export const messageWall: ShotFactory<{messages: Msg[]; seconds: number; lead?: number} & W> = ({renderer}, {messages, seconds, lead = 0, world, turn}) => {
  const b = base(renderer, 34, world, turn); b.wall(); const pile = makePile(messages, b.env, -3.35, 2.75, seconds + lead);
  // A steel ledge holds the pile above Instagram's own buttons.
  const ledge = new THREE.Mesh(new THREE.BoxGeometry(9, 0.22, 1.5), new THREE.MeshStandardMaterial({color: '#5d6068', metalness: 1, roughness: 0.4, envMap: b.env})); ledge.position.set(0, -3.46, 0.6); ledge.castShadow = ledge.receiveShadow = true; b.scene.add(ledge); pile.forEach((p) => b.scene.add(p.mesh));
  return {scene: b.scene, camera: b.camera, lens: () => ({focus: 16.8, aperture: 0.05}), update: (t, s) => { b.light(s); pile.forEach((p, i) => { const q = p.pose(t + lead); p.mesh.visible = t + lead > messages[i].at; p.mesh.position.set(q.x, q.y, 0.42 + p.seed * 0.12); p.mesh.rotation.set((p.seed - 0.5) * 0.05, 0, q.a); }); b.aim([lerp(-0.6, 0.5, t / seconds), pile.reduce((a, p) => a + shake(t + lead - p.landed, 0.02, p.seed * 8, 13), 0), 17.2], [0, 0, 0]); }};
};
/** 3. One message thrown at the lens. For the line that has to hurt. */
export const thrownMessage: ShotFactory<{text: string; time: string; at: number; seconds?: number; beat?: number; tone?: 'coral' | 'white' | 'lilac' | 'dark'} & W> = ({renderer}, {text, time, at, seconds = 3, beat = 99, tone, world, turn}) => {
  const b = base(renderer, 34, world, turn); b.wall(); const m = messageTile(text, time, tone ?? b.k.hurt, b.env, 1.2); b.scene.add(m.mesh);
  return {scene: b.scene, camera: b.camera, lens: (t) => ({focus: lerp(12.6, 11.2, ease.soft(seg(t, 0, 3))) - 1.3 + 1.3 * ease.out(seg(t, beat, beat + 0.3)), aperture: 0.15}), sampling: (t) => (t < at + 0.1 ? 1.6 : 1), update: (t, s) => { if (b.plain) b.lamp.color.set('#7f9bff'); b.light(s); const f = ease.in(seg(t, at - 0.3, at)), k = t - at; m.mesh.visible = f > 0; m.mesh.position.set(lerp(0.6, 0, f) + shake(k, 0.05, 1), lerp(3.4, 0.2, f), lerp(6.5, 1.15, f)); const sway = seg(t, at, at + seconds), hit = spring(t - beat, 1.7, 0.45), fall = ease.in(seg(t, seconds - 0.6, seconds)); m.mesh.position.x += 0.12 * hit; m.mesh.position.y -= 0.35 * hit + 5 * fall; m.mesh.rotation.set(lerp(-0.9, -0.03, f) + shake(k, 0.06, 2), lerp(0.5, lerp(-0.2, 0.2, sway), f), lerp(0.5, lerp(-0.07, 0.02, sway), f) - 0.2 * hit - 0.7 * fall); b.aim([lerp(-1.7, 1.7, sway) + shake(k, 0.12) + shake(t - beat, 0.08, 4), 0.2 + shake(k, 0.16, 1), lerp(12.6, 11.2, ease.soft(seg(t, 0, 3))) + 1.3 * hit], [0, 0.2, 0]); }};
};
/** 4. Orbit's planet assembles in space. Brand reveal and end card. */
export const planetReveal: ShotFactory<{y?: number} & W> = ({renderer}, {y = 1, world, turn}) => {
  const b = base(renderer, 34, world, turn), space = makeSpace(), p = makePlanet(b.env); space.defocus(0); b.scene.add(p.group); if (b.plain) b.scene.add(space.group); else { const w = b.wall(); w.position.z = -2.6; w.scale.setScalar(1.25); b.lamp.intensity *= 0.55; } const rim = new THREE.DirectionalLight('#ff8d63', 2.4); rim.position.set(5, -3, -8); b.scene.add(rim);
  return {scene: b.scene, camera: b.camera, look: () => ({bloom: 0.6}), lens: () => ({focus: 14.5, aperture: 0.05}), update: (t, s) => { if (b.plain) b.lamp.color.set('#fff1e4'); b.light(s, 7 * Math.sign(b.k.from[0]), 7, 12); p.group.scale.setScalar(lerp(0.4, 1, ease.out(seg(t, 0, 1.4)))); p.group.position.y = y; p.lean.rotation.z = 0.42 - 1.1 * (1 - ease.out(seg(t, 0, 2))); p.ball.rotation.y = t * 0.22; p.ring.scale.setScalar(Math.max(0.001, spring(t - 0.5, 1.4, 0.55))); p.moon.position.set(Math.cos(t * 0.55) * p.ringR, Math.sin(t * 0.55) * p.ringR, 0); p.moon.scale.setScalar(Math.max(0.001, spring(t - 0.8, 1.6, 0.5))); b.aim([0, 0, 15 - t * 0.12], [0, 0, 0]); }};
};
const phoneScene = (draw: (c: CanvasRenderingContext2D, t: number) => void, hits: number[] = [], world?: World, turn?: number): ShotFactory<unknown> => ({renderer}) => {
  const b = base(renderer, 34, world, turn), space = makeSpace(), phone = makePhone(draw, b.env); space.defocus(1); b.scene.add(phone.group); if (b.plain) b.scene.add(space.group); else { const w = b.wall(); w.position.z = -3; w.scale.setScalar(1.1); }
  return {scene: b.scene, camera: b.camera, perFrame: phone.paint, lens: () => ({focus: 9.8, aperture: 0.1}), sampling: (t) => (t < 0.9 ? 1.5 : 1), update: (t, s) => { if (b.plain) b.lamp.color.set('#fff1e4'); b.light(s); const p = spring(t + 0.35, 0.62, 0.72); const near = 1 + 0.045 * (hits.reduce((n, h) => n + ease.soft(seg(t, h - 0.1, h + 0.7)), 0) / Math.max(1, hits.length)) + 0.002 * Math.max(0, t - 0.9); phone.group.scale.setScalar(near); /* grows from its top edge, so it never climbs into the headline */ phone.group.position.set(0, lerp(-6.8, 1.2 - 2.42 * near, p) + Math.sin(t * 1.1) * 0.03, 0); const jolt = hits.reduce((n, h) => n + shake(t - h, 0.05, h, 8), 0); phone.group.position.z = hits.reduce((n, h) => n + 0.22 * Math.exp(-Math.max(0, t - h) * 5) * (t > h ? 1 : 0), 0); phone.group.rotation.set(lerp(-0.75, -0.03, p) + jolt, b.k.flip * lerp(-3.5, keys(t, [[0, -0.24], [5, 0.2, ease.soft], [11, -0.16, ease.soft]]), p), b.k.flip * lerp(0.4, 0, p)); b.aim([Math.sin(t * 0.7) * 0.25, 0, 10], [0, 0, 0]); }};
};
/** 5. A phone spins up and an Orbit conversation plays out. Only script behaviour that works in the app. */
export const phoneChat: ShotFactory<ChatScript & W> = (ctx, script) => phoneScene(drawChat(script), [script.at.m1, script.at.m2, script.at.m3, script.at.booked], script.world, script.turn)(ctx, null);
/** 6. A phone shows a local search, then a website builds itself block by block. */
export const phoneSite: ShotFactory<SiteScript & W> = (ctx, script) => phoneScene(drawSite(script), [script.at.miss, ...script.at.blocks.map((b) => b + 0.2), script.at.live], script.world, script.turn)(ctx, null);
/** 7. A dark shop on a wet street; its sign flickers on. The before-and-after shot for any business. */
export const streetIgnite: ShotFactory<{hero: Hero; at: number} & W> = ({renderer, width, height}, {hero, at, world, turn}) => {
  const b = base(renderer, 40, world, turn); b.lamp.visible = false; const st = makeStreet(b.env, hero), road = makeWetRoad(width, height, -0.12), rain = makeRain(); b.scene.add(st.root, road.mesh, rain.mesh);
  return {scene: b.scene, camera: b.camera, look: (t) => ({exposure: t > at ? 1.25 : 1.9, bloom: t > at ? 0.45 : 0.7, tint: b.plain ? [1, 1, 1] : mood(b.k.env[1])}), prepass: (r, _t, s) => road.prepass(r, b.scene, b.camera, s.u, s.v), update: (t) => { const k = ignite(t - at); st.sign.mat.emissiveIntensity = k * 0.8; st.sign.mat.color.setScalar(lerp(1, 0.12, Math.min(1, k)) * 0.3); st.clinicLight.intensity = k * 30; st.spill.intensity = k * 16; st.room.emissiveIntensity = lerp(0.035, 0.6, Math.min(1.3, k)); rain.update(t); b.aim(at > 50 ? [lerp(-2.4, 0.5, ease.soft(seg(t, -0.6, 3.8))), 0.7, lerp(14.6, 11.2, ease.soft(seg(t, -0.6, 3.8)))] : [lerp(1.6, -1.6, ease.soft(seg(t, 0, at + 4.5))), 0.5, lerp(11, 14.2, ease.out(seg(t, at, at + 1.5))) - 2.6 * ease.soft(seg(t, at + 0.7, at + 4.5))], [0, 2.4, 0]); }};
};
/** 8. A glowing sign drops in over a wet road. For a price, an offer or a date. */
export const hangingSign: ShotFactory<{text: string; ink?: string} & W> = (ctx, props) => { if (props.world && props.world !== 'steel') return wallSign(ctx, props); const {renderer, width, height} = ctx, {text, ink = '#ffae3b'} = props;
  const b = base(renderer, 40); b.lamp.visible = false; const sign = signBox(4.5, 1.45, '#08090d', ink, text), road = makeWetRoad(width, height, -0.12), rain = makeRain(), glow = new THREE.PointLight(ink, 0, 14, 1.5); b.scene.add(sign.group, road.mesh, rain.mesh, makeBokeh(), glow); road.mat.uniforms.gain.value = 1.5;
  return {scene: b.scene, camera: b.camera, look: () => ({exposure: 1.25, bloom: 0.85}), prepass: (r, _t, s) => road.prepass(r, b.scene, b.camera, s.u, s.v), update: (t) => { const k = ignite(t - 0.12); sign.group.position.set(0, lerp(5, 1.5, spring(t + 0.14, 1.05, 0.42)), 0); sign.group.rotation.set(Math.sin(t * 2.6) * 0.09 * Math.exp(-t * 0.9), 0, Math.sin(t * 2.1 + 1) * 0.035 * Math.exp(-t * 0.8)); sign.mat.emissiveIntensity = k * 2.6; glow.position.set(0, sign.group.position.y - 0.2, 1.8); glow.intensity = k * 20; rain.update(t); b.aim([0, 0.85, 13.4 - t * 0.08], [0, 0.32, 0]); }};
};
/** 8b. The same sign, hung on the wall of the reel's own world. */
const wallSign: ShotFactory<{text: string; ink?: string} & W> = ({renderer}, {text, world, turn}) => {
  const b = base(renderer, 34, world, turn), sign = signBox(4.5, 1.6, '#0b0c10', b.k.accent, text), glow = new THREE.PointLight(b.k.accent, 0, 12, 1.4); b.wall(); b.scene.add(sign.group, glow); b.lamp.intensity *= 0.3;
  return {scene: b.scene, camera: b.camera, look: () => ({bloom: 0.7}), lens: () => ({focus: 14, aperture: 0.05}), update: (t, s) => { b.light(s); const k = ignite(t - 0.12), q = spring(t + 0.14, 1.05, 0.42); sign.group.position.set(0, lerp(7, 1.05, q), 1); sign.group.scale.setScalar(0.84); sign.group.rotation.set(Math.sin(t * 2.6) * 0.09 * Math.exp(-t * 0.9), 0.12 * b.k.flip, Math.sin(t * 2.1 + 1) * 0.035 * Math.exp(-t * 0.8)); sign.mat.emissiveIntensity = k * 3; glow.position.set(0, sign.group.position.y, 1.8); glow.intensity = k * 14; b.aim([0.5, 0.4, 14.6 - t * 0.12], [0, 0, 0]); }};
};
/** A prop in front of the reel's wall, with a slow camera move. */
const onWall = (make: (b: ReturnType<typeof base>) => {group: THREE.Group; update: (t: number) => void}, move: (t: number, b: ReturnType<typeof base>) => {from: [number, number, number]; at: [number, number, number]; turn?: number}, world?: World, turn?: number): ShotFactory<unknown> => ({renderer}) => {
  const b = base(renderer, 34, world, turn), p = make(b); b.wall(); b.scene.add(p.group);
  return {scene: b.scene, camera: b.camera, look: b.look, lens: (t) => ({focus: move(t, b).from[2] - 1, aperture: 0.06}), update: (t, s) => { b.light(s); p.update(t); const m = move(t, b); p.group.rotation.y = (m.turn ?? 0) * b.k.flip; b.aim(m.from, m.at); }};
};
/** 9. A station flip board spells out the evening, one row at a time. The last row is lit. */
export const flipBoard: ShotFactory<{rows: string[]; seconds: number} & W> = (ctx, {rows, seconds, world, turn}) => onWall((b) => { const p = makeBoard(b.env, rows, b.k); p.group.position.set(0, 0.1, 0.7); p.group.scale.setScalar(0.87); return p; }, (t) => ({from: [lerp(-2.2, 1.2, ease.soft(seg(t, -0.4, seconds))), lerp(-0.9, 0.2, ease.soft(seg(t, 0, seconds))), lerp(15.2, 17, ease.out(seg(t, 0, 1.4)))], at: [0, 0, 0.6]}), world, turn)(ctx, null);
/** 10. A bill printer lists what the evening cost. */
export const billPrint: ShotFactory<{title: string; lines: [string, string][]; total: string; seconds: number} & W> = (ctx, {title, lines, total, seconds, world, turn}) => onWall((b) => makeBill(b.env, title, lines, total, b.k), (t) => ({from: [lerp(1.6, -0.9, ease.soft(seg(t, 0, seconds))), lerp(-0.9, 0.3, ease.soft(seg(t, 0, seconds))), lerp(15.4, 17, ease.soft(seg(t, 0, seconds)))], at: [0, 0, 0.8]}), world, turn)(ctx, null);
/** 11. A diary page turns and notes land on it. An empty slot is red. */
export const diaryPage: ShotFactory<{day: string; slots: [string, string][]; seconds: number} & W> = (ctx, {day, slots, seconds, world, turn}) => onWall((b) => { const p = makeDiary(b.env, day, slots, b.k), g = new THREE.Group(); p.group.position.set(0, -0.12, 0.5); p.group.scale.setScalar(0.84); g.add(p.group); return {group: g, update: p.update}; }, (t) => ({from: [lerp(-1.6, 0.9, ease.soft(seg(t, 0, seconds))), -0.6, 17], at: [0, -0.1, 0], turn: lerp(0.14, -0.08, ease.soft(seg(t, 0, seconds)))}), world, turn)(ctx, null);
/** 12. The sign on a shop door swings round. */
export const doorSign: ShotFactory<{from: string; to: string; note: string; seconds: number} & W> = (ctx, {from, to, note, seconds, world, turn}) => onWall((b) => { const p = makeDoor(b.env, from, to, note, b.k), g = new THREE.Group(); p.group.position.z = 0.2; g.add(p.group); return {group: g, update: p.update}; }, (t) => ({from: [lerp(2.4, -0.4, ease.soft(seg(t, 0, seconds))) + shake(t - DOOR_TURN, 0.04), 0, lerp(16.6, 14.4, ease.soft(seg(t, 0, seconds)))], at: [0, 0.1, 0.6]}), world, turn)(ctx, null);
/** 13. A wall clock races from one time to another. */
export const clockRace: ShotFactory<{from: string; to: string; seconds: number} & W> = (ctx, {from, to, seconds, world, turn}) => onWall((b) => { const p = makeClock(b.env, from, to, clockStops(seconds), b.k), g = new THREE.Group(); p.group.position.set(0, 0.35, 0.2); p.group.scale.setScalar(0.8); g.add(p.group); return {group: g, update: p.update}; }, (t) => ({from: [lerp(-2.6, 1, ease.soft(seg(t, 0, seconds))), lerp(1.2, -0.2, ease.soft(seg(t, 0, seconds))), lerp(17.4, 15.8, ease.soft(seg(t, 0, seconds))) + shake(t - clockStops(seconds), 0.12)], at: [0, -0.1, 0]}), world, turn)(ctx, null);
