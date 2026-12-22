/** Shot: a closed shop, a wall of unanswered messages, and the moment Orbit opens it. */
import * as THREE from 'three';
import type {ShotFactory} from './engine';
import {canvasTexture, studioEnv} from './materials';
import {makePhone} from './phone';
import {drawChat} from './parts/chatScreen';
import {makePile, messageTile} from './parts/messagePile';
import {makePlanet, makeSpace} from './parts/planet';
import {makeInterior, makeShutter} from './parts/shutter';
import {clamp, ease, keys, lerp, seg, shake, spring} from '../system/time';
import {chat, lastMessage, messages, T} from '../reels/after-hours.data';

export const afterHours: ShotFactory<Record<string, never>> = ({renderer}) => {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(34, 9 / 16, 0.1, 80);
  const env = studioEnv(renderer, [
    {pos: [-6, 7, 5], size: [5, 5], colour: '#ffb070', power: 3}, {pos: [8, 2, 4], size: [2, 10], colour: '#7f8cff', power: 2},
    {pos: [0, 9, -2], size: [10, 2], colour: '#ffffff', power: 1.6}, {pos: [0, -8, 6], size: [10, 3], colour: '#40306a', power: 1.2}, {pos: [-9, -1, 1], size: [1, 9], colour: '#ffffff', power: 2.4}]);
  // Street: a sodium lamp raking the steel, cool moonlight filling from the right.
  const lamp = new THREE.SpotLight('#ffa257', 1, 0, 0.75, 0.7, 1.4); lamp.castShadow = true; lamp.shadow.mapSize.set(1536, 1536); lamp.shadow.bias = -0.0006; lamp.shadow.normalBias = 0.02; lamp.shadow.camera.near = 3; lamp.shadow.camera.far = 40;
  const fill = new THREE.DirectionalLight('#6d83ff', 1), rim = new THREE.DirectionalLight('#ff8d63', 0), amb = new THREE.AmbientLight('#4a4a80', 0.25);
  scene.add(lamp, lamp.target, fill, rim, rim.target, amb);

  const shutter = makeShutter(env, 'CLOSED'); scene.add(shutter);
  // Light spilling under the rising shutter.
  const spillMap = canvasTexture(8, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#fff'); g.addColorStop(0.12, '#c9c0ff'); g.addColorStop(0.45, '#3a2f8a'); g.addColorStop(1, '#000'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  const spill = new THREE.Mesh(new THREE.PlaneGeometry(9, 3.2), new THREE.MeshBasicMaterial({map: spillMap, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false})); spill.position.set(0, -6.5 - 1.75, -0.1); shutter.add(spill);
  const FLOOR = -4.55;
  const pile = makePile(messages, env, FLOOR, 2.75, 7.2); pile.forEach((p) => scene.add(p.mesh));
  const last = messageTile(lastMessage.text, lastMessage.time, 'coral', env, 1.16); scene.add(last.mesh);

  const inside = makeInterior(); scene.add(inside);
  const space = makeSpace(), planet = makePlanet(env); planet.group.position.set(0, 0.5, -7); scene.add(space.group, planet.group);
  const phone = makePhone(drawChat({...chat, shop: 'Orbit, for Glow Studio (example)', at: {m1: T.msg1, typing: T.typing, m2: T.msg2, m3: T.msg3, booked: T.booked}}), env); scene.add(phone.group);

  // Where every tile lives once it is a moon in the ring.
  const all = [...pile.map((p, i) => ({mesh: p.mesh, seed: p.seed, i, last: false})), {mesh: last.mesh, seed: 0.5, i: pile.length, last: true}];
  const q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), eu = new THREE.Euler(), v0 = new THREE.Vector3(), v1 = new THREE.Vector3(), m4 = new THREE.Matrix4();
  const wallPose = (i: number, t: number) => {
    if (i === pile.length) { // the message that hurts: thrown straight at the lens, stops dead
      const k = t - T.last, f = ease.in(seg(t, T.last - 0.3, T.last)); v0.set(lerp(0.6, 0, f), lerp(3.4, 0.35, f), lerp(6.5, 1.15, f));
      v0.x += shake(k, 0.05, 1); eu.set(lerp(-0.9, -0.03, f) + shake(k, 0.06, 2), lerp(0.5, 0, f), lerp(0.5, -0.045, f) + shake(k, 0.03, 0.4)); q0.setFromEuler(eu); return t > T.last - 0.3;
    }
    const p = pile[i], s = p.pose(t), loose = clamp(s.speed / 14);
    const jolt = shake(t - T.last, 0.05, p.seed * 9, 8);
    v0.set(s.x, s.y + jolt, 0.42 + p.seed * 0.12 + loose * 0.3); eu.set(loose * (p.seed - 0.5) * 0.9 + (p.seed - 0.5) * 0.05, loose * (p.seed - 0.3) * 0.8, s.a); q0.setFromEuler(eu); return t > messages[i].at;
  };
  const camPos = new THREE.Vector3(), look = new THREE.Vector3();
  const update = (t: number, s: {u: number; v: number}) => {
    // --- camera
    const kick = shake(t - T.slam, 0.16, 0) + shake(t - T.last, 0.2, 1) + pile.reduce((a, p) => a + shake(t - p.landed, 0.022, p.seed * 8, 13), 0);
    camPos.set(keys(t, [[0, -1.25], [2.6, -0.25, ease.soft], [6.2, 0.35, ease.soft], [8.7, 0.1, ease.soft], [T.gathered, 0, ease.inOut], [T.phoneOut, 0.25, ease.soft], [T.end + 0.5, 0, ease.inOut], [T.total, 0.12, ease.soft]]),
      keys(t, [[0, -1.2], [2.6, 0, ease.soft], [8.7, 0.3, ease.soft], [T.gathered, 0.2, ease.inOut], [T.phoneOut, 0.15, ease.soft], [T.end + 0.6, -0.35, ease.inOut]]) + kick * 0.6,
      keys(t, [[0, 14.8], [2.4, 17.6, ease.out], [6.2, 16.9, ease.soft], [6.75, 12.2, ease.out], [8.7, 11.3, ease.soft], [T.gathered, 9.7, ease.inOut], [T.phoneOut, 9.2, ease.soft], [T.end + 0.7, 7.4, ease.inOut], [T.total, 6.7, ease.soft]]));
    look.set(keys(t, [[0, 0.15], [2.6, 0, ease.soft]]), keys(t, [[0, 0.1], [2.6, 0, ease.soft], [6.2, 0, ease.soft], [6.75, 0.35, ease.out], [T.gathered, 0.2, ease.inOut], [T.end + 0.6, -0.55, ease.inOut]]), t < T.open ? 0 : lerp(0, -7, ease.inOut(seg(t, T.open, T.gathered))));
    camera.position.copy(camPos); camera.up.set(kick * 0.05 + keys(t, [[T.open, 0], [10, 0.16, ease.inOut], [T.gathered + 0.4, 0, ease.inOut]]), 1, 0); camera.lookAt(look);
    // --- shutter: slams shut at the start, flies open for Orbit
    const drop = ease.in(seg(t, -1.8, T.slam)), up = ease.inOut(seg(t, T.open + 0.2, T.open + 1.55));
    shutter.position.y = lerp(6.6, 1.8, drop) + shake(t - T.slam, 0.12, 0.8, 11) + up * 17 + shake(t - T.last, 0.03, 2); shutter.visible = up < 1; spill.visible = up > 0; inside.visible = t < T.slam + 0.1;
    // --- tiles
    const open = t >= T.open - 0.05;
    planet.group.visible = space.group.visible = open; space.defocus(keys(t, [[T.gathered, 0], [T.gathered + 0.6, 1], [T.phoneOut, 1], [T.phoneOut + 0.5, 0]]));
    const settle = ease.out(seg(t, T.end - 0.2, T.end + 1));
    planet.group.scale.setScalar(lerp(0.4, 1, ease.out(seg(t, T.open, T.gathered))) * lerp(1, 0.94, settle) * keys(t, [[T.phoneIn + 0.2, 1], [T.phoneIn + 1, 0.5, ease.inOut], [T.phoneOut, 0.5], [T.end + 0.4, 1, ease.out]])); planet.group.position.y = lerp(0.5, 1.75, settle);
    planet.lean.rotation.z = 0.42 + (1 - ease.out(seg(t, T.open, T.gathered + 0.6))) * -1.1; planet.ball.rotation.y = t * 0.22;
    planet.ring.scale.setScalar(Math.max(0.001, spring(t - T.gathered + 0.25, 1.4, 0.55))); planet.ring.visible = t > T.gathered - 0.25;
    planet.moon.position.set(Math.cos(t * 0.55 - 0.9) * planet.ringR, Math.sin(t * 0.55 - 0.9) * planet.ringR, 0); planet.moon.scale.setScalar(Math.max(0.001, spring(t - T.gathered, 1.6, 0.5)));
    planet.group.updateMatrixWorld(true);
    for (const o of all) {
      const start = T.sweep + (o.last ? 0 : 0.08 + o.seed * 0.5), pull = ease.inOut(seg(t, start, start + 1.65));
      let vis = wallPose(o.i, Math.min(t, start + 0.4));
      const absorbed = ease.in(seg(t, T.gathered - 0.55 + o.seed * 0.35, T.gathered + 0.1 + o.seed * 0.35));
      if (pull > 0) {
        const th = (o.i / all.length) * 6.283 + t * lerp(2.4, 0.55, seg(t, T.open, T.gathered + 0.5)) - (1 - pull) * 3.4, r = planet.ringR * lerp(2.7, 1.0, ease.inOut(seg(t, start + 0.3, T.gathered + 0.2)));
        v1.set(Math.cos(th) * r, Math.sin(th) * r, Math.sin(th * 3 + o.seed * 9) * 0.12).applyMatrix4(planet.tilt.matrixWorld);
        const bow = Math.sin(pull * Math.PI); v0.lerp(v1, pull); v0.x += Math.cos(th) * bow * 1.5; v0.y += Math.sin(th * 1.3 + o.seed * 5) * bow * 1.3; v0.z += bow * 1.2;
        eu.set(t * 2.2 + o.seed * 6, th + 1.57, o.seed * 3 + t); q1.setFromEuler(eu); q0.slerp(q1, clamp(pull * 1.25));
      }
      const sc = lerp(1, 0.17, ease.inOut(seg(t, start + 0.1, T.gathered - 0.15))) * (1 - absorbed); if (sc < 0.004) vis = false;
      o.mesh.visible = vis; o.mesh.position.copy(v0); o.mesh.quaternion.copy(q0); o.mesh.scale.setScalar(Math.max(sc, 0.001));
    }
    // --- phone
    const pin = spring(t - T.phoneIn, 0.62, 0.72), pout = ease.in(seg(t, T.phoneOut, T.phoneOut + 0.5));
    phone.group.visible = t > T.phoneIn && pout < 1;
    phone.group.position.set(0, lerp(-6.8, -0.62, pin) - pout * 7 + Math.sin(t * 1.1) * 0.03, 0.4); phone.group.rotation.set(lerp(-0.75, -0.03, pin) - pout * 0.9, lerp(-0.95, keys(t, [[T.phoneIn, -0.2], [T.phoneOut, 0.13, ease.soft]]), pin), lerp(0.4, 0, pin));
    // --- light
    const night = 1 - ease.inOut(seg(t, T.open + 0.3, T.open + 1.4)), hush = keys(t, [[T.last, 1], [T.last + 0.25, 0.42, ease.out], [T.open, 0.42]]);
    const flick = t < T.slam + 0.3 ? 0.82 + 0.18 * Math.sin(t * 61) : 1;
    lamp.position.set(-6.4 + (s.u - 0.5) * 0.9, 7.6 + (s.v - 0.5) * 0.9, 9); lamp.target.position.set(0, -0.6, 0); lamp.intensity = lerp(210, 290 * (t < T.last ? 1 : lerp(hush, 1, 0.35)) * flick, night);
    lamp.color.set('#ffa257').lerp(new THREE.Color('#fff1e4'), 1 - night); if (night < 1) { lamp.position.lerp(v1.set(-7 + (s.u - 0.5) * 1.4, 7 + (s.v - 0.5) * 1.4, 5), 1 - night); lamp.target.position.lerp(v1.set(0, 0.6, -7), 1 - night); lamp.intensity = lerp(400, lamp.intensity, night); }
    lamp.target.updateMatrixWorld();
    fill.position.set(6, 3, 6); fill.intensity = lerp(0.12, 0.7 * hush, night); rim.position.set(5, -3, -14); rim.target.position.set(0, 0.5, -7); rim.target.updateMatrixWorld(); rim.intensity = lerp(2.4, 0, night);
    amb.intensity = lerp(0.12, 0.5 * hush, night);
  };
  return {
    scene, camera, update, perFrame: (t) => { if (t > T.phoneIn - 0.1 && t < T.end + 0.2) phone.paint(t); },
    lens: (t) => ({focus: keys(t, [[6.2, 16.7], [6.75, 11], [8.7, 10.1], [T.gathered - 0.3, 15.2, ease.inOut], [T.gathered + 0.6, 9.2, ease.inOut], [T.phoneOut, 8.7], [T.phoneOut + 0.5, 14.8, ease.inOut]]), aperture: keys(t, [[6.2, 0.05], [6.8, 0.17], [8.7, 0.17], [9.4, 0.05], [T.gathered, 0.06], [T.gathered + 0.7, 0.12], [T.phoneOut, 0.12], [T.end, 0.05]])}),
    look: (t) => ({exposure: 1.05, bloom: keys(t, [[T.open, 0.45], [T.open + 0.6, 0.9, ease.out], [T.gathered, 0.6, ease.out]]), saturation: 1.06, vignette: 0.55}),
    sampling: (t) => (t > T.open && t < T.gathered + 0.7) || (t > T.last - 0.3 && t < T.last) || t < T.slam + 0.05 || (t > T.phoneOut && t < T.end + 0.4) ? 1.6 : 1,
    shutter: 0.6,
  };
};
