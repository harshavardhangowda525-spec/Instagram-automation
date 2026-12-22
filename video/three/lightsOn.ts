/** Shot: a dark clinic between bright shops. Its website goes live and the sign, and the street, light up. */
import * as THREE from 'three';
import type {ShotFactory} from './engine';
import {studioEnv} from './materials';
import {makePhone} from './phone';
import {drawSite} from './parts/siteScreen';
import {makeBokeh, makeRain, makeStreet, makeWetRoad, signBox} from './parts/street';
import {ease, keys, lerp, seg, shake, spring} from '../system/time';
import {clinic, copy, results, T} from '../reels/lights-on.data';

/** A tube light struggling on, then holding. */
export const ignite = (k: number) => k < 0 ? 0 : k < 0.07 ? 0.7 : k < 0.14 ? 0.05 : k < 0.19 ? 0.9 : k < 0.3 ? 0.12 : k < 0.36 ? 0.75 : k < 0.42 ? 0.35 : 1 + 0.9 * Math.exp(-(k - 0.42) * 5);

export const lightsOn: ShotFactory<Record<string, never>> = ({renderer, width, height}) => {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(40, 9 / 16, 0.05, 90); scene.fog = new THREE.FogExp2('#0a0f1f', 0.012);
  const env = studioEnv(renderer, [{pos: [-7, 5, 5], size: [4, 4], colour: '#7fa0ff', power: 1.6}, {pos: [7, 1, 6], size: [2, 6], colour: '#ff9a63', power: 1.3}, {pos: [0, 9, 0], size: [9, 9], colour: '#3c4c86', power: 0.6}, {pos: [0, -6, 6], size: [12, 3], colour: '#ff6fa0', power: 0.5}], '#04060d');
  const street = makeStreet(env); scene.add(street.root);
  const road = makeWetRoad(width, height, -0.12); scene.add(road.mesh); const rain = makeRain(); scene.add(rain.mesh);
  const moon = new THREE.DirectionalLight('#7f9dff', 0.55); moon.castShadow = true; moon.shadow.mapSize.set(1536, 1536); Object.assign(moon.shadow.camera, {left: -9, right: 9, top: 10, bottom: -4, near: 1, far: 40}); moon.shadow.bias = -0.0008; moon.shadow.normalBias = 0.03;
  const sky = new THREE.HemisphereLight('#3b4f8f', '#1a130f', 0.5); scene.add(moon, moon.target, sky);
  const dusk = new THREE.Mesh(new THREE.PlaneGeometry(120, 60), new THREE.ShaderMaterial({depthWrite: false, fog: false, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 u; void main(){ gl_FragColor = vec4(mix(vec3(.055,.04,.09), vec3(.006,.010,.030), smoothstep(.42, .72, u.y)), 1.); }'})); dusk.position.set(0, 6, -9); scene.add(dusk);

  const phone = makePhone(drawSite({query: copy.query, results, missing: copy.missing, site: clinic, at: {search: T.search, typed: T.typed, rows: [T.r1, T.r2, T.r3], miss: T.miss, build: T.build, blocks: T.blocks, charge: T.charge, live: T.live, again: T.again}}), env);
  const hand = new THREE.Group(); hand.add(phone.group); hand.scale.setScalar(0.25); phone.material.emissiveIntensity = 0.92; scene.add(hand);
  const glow = new THREE.PointLight('#cfe2ff', 0, 5, 1.6); scene.add(glow);

  const bokeh = makeBokeh(); scene.add(bokeh);
  const price = signBox(4.5, 1.45, '#08090d', '#ffae3b', copy.price); price.group.traverse((o) => { o.castShadow = false; }); const hung = new THREE.Group(); hung.add(price.group); scene.add(hung);
  const wire = new THREE.MeshStandardMaterial({color: '#4a4c52', metalness: 1, roughness: 0.4, envMap: env}); for (const x of [-1.8, 1.8]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 9, 6), wire); w.position.set(x, 5.2, 0); price.group.add(w); }
  const priceLight = new THREE.PointLight('#ffa63d', 0, 14, 1.5); scene.add(priceLight);

  const leave = T.on - 0.45; // the phone starts to drop
  const reach = (t: number) => keys(t, [[T.search, 1.84], [T.miss, 1.84], [T.miss + 0.7, 1.56, ease.inOut], [T.build - 0.1, 1.52], [T.build + 0.6, 1.84, ease.inOut], [T.again + 0.2, 1.84], [T.again + 0.9, 1.62, ease.inOut]]);
  const at = new THREE.Vector3(), fwd = new THREE.Vector3(), right = new THREE.Vector3(), up = new THREE.Vector3();
  const update = (t: number, s: {u: number; v: number}) => {
    const live = ignite(t - T.on), inPrice = t >= T.price, thump = shake(t - T.on - 0.42, 0.05, 1, 7);
    street.root.visible = !inPrice; dusk.visible = !inPrice; hung.visible = bokeh.visible = inPrice;
    if (!inPrice) {
      camera.position.set(keys(t, [[0, -1.35], [2.7, -0.9, ease.soft], [6.7, -0.35, ease.soft], [T.on, 0, ease.soft], [T.found, 0, ease.soft]]),
        keys(t, [[0, 1.15], [2.7, 1.5, ease.soft], [leave, 1.35, ease.soft], [T.on + 0.1, 0.42, ease.inOut], [T.foundOut, 0.62, ease.soft], [T.price, 2.9, ease.in]]) + thump,
        keys(t, [[0, 13.6], [2.7, 13.0, ease.soft], [leave, 12.2, ease.soft], [T.on + 0.1, 10.2, ease.inOut], [T.on + 1.5, 14.4, ease.out], [T.foundOut - 0.1, 13.9, ease.soft], [T.price, 1.5, ease.in]]));
      at.set(keys(t, [[0, -0.62], [2.7, -0.1, ease.soft], [T.on, 0]]), keys(t, [[0, 2.35], [2.7, 2.6, ease.soft], [leave, 2.5, ease.soft], [T.on + 0.1, 1.75, ease.inOut], [T.on + 1.5, 2.35, ease.out], [T.price, 3.02, ease.inOut]]) + thump, 0);
      camera.up.set(keys(t, [[0, -0.05], [2.7, 0, ease.soft]]), 1, 0);
    } else {
      const k = t - T.price; camera.position.set(lerp(-0.7, 0.25, ease.soft(seg(k, 0, 4.5))), lerp(1.3, 0.85, ease.out(seg(k, 0, 1.4))) + shake(k - 0.42, 0.05, 1, 8), lerp(9.5, 13.4, ease.out(seg(k, 0, 1.3))) - k * 0.09); at.set(0, 0.32, 0); camera.up.set(0, 1, 0);
    }
    camera.lookAt(at); camera.updateMatrixWorld(true);
    // phone, held in front of the lens
    const pin = spring(t - T.search, 0.7, 0.72), pout = ease.in(seg(t, leave, T.on - 0.02)); hand.visible = t > T.search && pout < 1;
    if (hand.visible) {
      camera.matrixWorld.extractBasis(right, up, fwd); hand.position.copy(camera.position).addScaledVector(fwd, -reach(t)).addScaledVector(up, lerp(-1.5, -0.075, pin) + (1.84 - reach(t)) * 0.2 - pout * 1.7 + Math.sin(t * 1.3) * 0.006).addScaledVector(right, Math.sin(t * 0.8) * 0.01); hand.quaternion.copy(camera.quaternion);
      const swing = shake(t - T.miss, 0.05, 1, 6) + T.blocks.reduce((a, b) => a + shake(t - b - 0.2, 0.022, 1, 9), 0);
      phone.group.rotation.set(lerp(-1.0, -0.02, pin) + swing + pout * 0.9, lerp(1.3, keys(t, [[T.search, 0.2], [T.miss, -0.1, ease.soft], [T.build, 0.1, ease.soft], [T.live, -0.12, ease.soft]]), pin), lerp(-0.4, 0.015, pin));
      glow.position.copy(hand.position).addScaledVector(fwd, -0.6);
    } glow.intensity = hand.visible ? 0.8 : 0;
    // light
    street.sign.mat.emissiveIntensity = live * 0.8; street.sign.mat.color.setScalar(lerp(1, 0.12, Math.min(1, live)) * 0.3); street.clinicLight.intensity = live * 30; street.spill.intensity = live * 16; street.room.emissiveIntensity = lerp(0.03, 0.72, Math.min(1.3, live));
    const hush = t > T.on ? lerp(1, 0.55, ease.out(seg(t, T.on + 0.3, T.on + 1.4))) : 1; street.lights.forEach((l, i) => { l.intensity = 22 * hush * (i === 3 ? 0.9 + 0.1 * Math.sin(t * 47) : 1); });
    moon.position.set(-6 + (s.u - 0.5) * 1.6, 12 + (s.v - 0.5) * 1.6, 11); moon.intensity = inPrice ? 0.15 : 0.55; sky.intensity = inPrice ? 0.25 : 0.5;
    const k = t - T.price, drop = spring(k + 0.14, 1.05, 0.42), pl = ignite(k - 0.12); hung.position.set(0, lerp(3.6, 1.5, drop), 0); hung.rotation.set(Math.sin(k * 2.6) * 0.09 * Math.exp(-k * 0.9), 0, Math.sin(k * 2.1 + 1) * 0.035 * Math.exp(-k * 0.8)); price.mat.emissiveIntensity = pl * 2.6; priceLight.position.set(0, hung.position.y - 0.2, 1.8); priceLight.intensity = inPrice ? pl * 20 : 0;
    road.mat.uniforms.gain.value = inPrice ? 1.5 : 1.15; rain.update(t);
  };
  return {
    scene, camera, update, prepass: (r, _t, s) => road.prepass(r, scene, camera, s.u, s.v),
    perFrame: (t) => { if (t > T.search - 0.1 && t < T.on) phone.paint(t); },
    lens: (t) => t > T.search && t < T.on ? {focus: t < T.search + 0.6 ? keys(t, [[T.search, 12], [T.search + 0.6, 1.84, ease.inOut]]) : lerp(reach(t), 10.5, ease.inOut(seg(t, leave, T.on))), aperture: keys(t, [[T.search, 0.03], [T.search + 0.6, 0.034, ease.inOut], [leave, 0.034], [T.on, 0.03]])} : {focus: t >= T.price ? 12.9 : camera.position.z, aperture: 0.035},
    look: (t) => ({exposure: t < T.price ? keys(t, [[0, 1.75], [T.search, 1.6, ease.soft], [T.search + 0.5, 1.25, ease.inOut], [T.price - 0.2, 1.25], [T.price - 0.02, 5, ease.in]]) : keys(t, [[T.price, 2.6], [T.price + 0.3, 1.25, ease.out]]), bloom: t >= T.price ? 0.85 : t > T.on ? 0.62 : 0.7, saturation: 1.08, vignette: 0.5, fade: 0}),
    sampling: (t) => (t > T.search && t < T.live) || (t >= T.live && t < T.on + 0.3) || (t > T.foundOut && t < T.price + 0.7) ? 1.5 : 1, shutter: 0.55,
  };
};
