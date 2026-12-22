/** A row of small shops at night on a wet road. Signs light the street; the road reflects it. */
import * as THREE from 'three';
import {canvasTexture, colourFrom, noiseField, normalFrom, roughMetal, slab} from '../materials';
import {lerp, rng} from '../../system/time';

export type Lit = {mesh: THREE.Mesh; mat: THREE.MeshStandardMaterial; base: number};
/** Backlit acrylic sign box. */
export const signBox = (w: number, h: number, bg: string, ink: string, title: string, sub?: string, icon?: 'tooth') => {
  const map = canvasTexture(1400, Math.round((1400 * h) / w), (c, W, H) => {
    c.fillStyle = bg; c.fillRect(0, 0, W, H);
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(255,255,255,.18)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.18)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle'; let size = H * (sub ? 0.5 : 0.62); c.font = `800 ${size}px Jakarta`;
    const room = W * (icon ? 0.68 : 0.88); size *= Math.min(1, room / c.measureText(title).width); c.font = `800 ${size}px Jakarta`;
    const cx = icon ? W * 0.58 : W / 2; c.fillText(title, cx, H * (sub ? 0.4 : 0.52)); if (sub) { c.font = `800 ${H * 0.235}px Jakarta`; c.fillText(sub, cx, H * 0.78); }
    if (icon) { const s = H * 0.0066; c.save(); c.translate(W * 0.125, H * 0.5); c.scale(s, s); c.beginPath(); c.moveTo(0, -38); c.bezierCurveTo(16, -52, 46, -48, 44, -14); c.bezierCurveTo(43, 8, 32, 20, 28, 46); c.bezierCurveTo(25, 60, 13, 58, 11, 42); c.bezierCurveTo(8, 22, -8, 22, -11, 42); c.bezierCurveTo(-13, 58, -25, 60, -28, 46); c.bezierCurveTo(-32, 20, -43, 8, -44, -14); c.bezierCurveTo(-46, -48, -16, -52, 0, -38); c.fill(); c.restore(); }
  });
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({color: '#8d929c', map, emissive: '#fff', emissiveMap: map, emissiveIntensity: 0, roughness: 0.75});
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); face.position.z = 0.131;
  const box = new THREE.Mesh(slab(w + 0.1, h + 0.1, 0.24, 0.05, 0.02, 2), new THREE.MeshStandardMaterial({color: '#33363d', metalness: 0.9, roughness: 0.4})); g.add(box, face);
  return {group: g, mat};
};

export type Hero = {name: string; kind: string; icon?: 'tooth'; bg?: string; ink?: string};
export const makeStreet = (env: THREE.Texture, hero: Hero = {name: 'Smile House', kind: 'Dental Clinic', icon: 'tooth'}) => {
  const root = new THREE.Group(), r = rng(31);
  const f1 = noiseField(512, [6, 6], 6, 3), f2 = noiseField(512, [40, 40], 3, 8);
  const plasterN = normalFrom(f1, 512, 3), plasterC = colourFrom(f1, 512, '#6d655e', '#b3a798'), rough = roughMetal(f1, 512, [0.95, 0.6], [0, 0]);
  const plaster = (tint: string, rep = 1) => { const n = plasterN.clone(), c = plasterC.clone(); n.repeat.set(rep, rep); c.repeat.set(rep, rep); n.needsUpdate = c.needsUpdate = true; return new THREE.MeshStandardMaterial({color: tint, map: c, normalMap: n, normalScale: new THREE.Vector2(0.7, 0.7), roughnessMap: rough, envMap: env, envMapIntensity: 0.5}); };
  const steel = new THREE.MeshStandardMaterial({color: '#6c7078', metalness: 0.9, roughness: 0.45, envMap: env}), dark = new THREE.MeshStandardMaterial({color: '#17181c', roughness: 0.6, envMap: env, envMapIntensity: 0.5});
  const box = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, p: THREE.Object3D = root) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };

  type Shop = {x: number; w: number; name: string; sub?: string; bg: string; ink: string; glow: string; inside: [string, string]; upper: string; h: number};
  const shops: Shop[] = [
    {x: -8.6, w: 4, name: 'Book Corner', bg: '#ffb52e', ink: '#3a1d00', glow: '#ffb347', inside: ['#ffcf8a', '#8a4a18'], upper: '#7f8fa5', h: 7.4},
    {x: -4.4, w: 4.2, name: 'City Medicals', bg: '#0c8f5a', ink: '#eafff4', glow: '#3dffa8', inside: ['#d9ffee', '#2c7d62'], upper: '#b98f76', h: 9.2},
    {x: 4.4, w: 4.2, name: 'Rani Sarees', bg: '#d81f62', ink: '#fff0f5', glow: '#ff4f8f', inside: ['#ffd2c2', '#a02a4a'], upper: '#8d86a8', h: 8.6},
    {x: 8.6, w: 4, name: 'Chai Point 9', bg: '#f0601c', ink: '#fff6e8', glow: '#ff8a3d', inside: ['#ffd49a', '#8d3b12'], upper: '#8b9a86', h: 7.2}];
  const interior = (a: string, b: string, seed: number, clinicRoom = false) => canvasTexture(560, 420, (c, w, h) => {
    const q = rng(seed), g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, w, h); c.filter = `blur(${clinicRoom ? 7 : 4}px)`;
    if (clinicRoom) { c.fillStyle = '#ffffff'; c.fillRect(40, 26, 480, 14); c.fillStyle = '#b98a5e'; c.fillRect(0, 300, w, 120); c.fillStyle = '#f7fbff'; c.beginPath(); c.roundRect(60, 230, 190, 120, 12); c.fill(); c.fillStyle = '#2f79c4'; c.beginPath(); c.roundRect(330, 200, 150, 44, 20); c.fill(); c.fillRect(395, 240, 22, 90); c.beginPath(); c.roundRect(440, 140, 40, 90, 16); c.fill(); c.strokeStyle = '#8fa9bd'; c.lineWidth = 8; c.beginPath(); c.moveTo(300, 330); c.lineTo(300, 110); c.lineTo(390, 90); c.stroke(); c.fillStyle = '#fffbe0'; c.beginPath(); c.arc(396, 96, 22, 0, 7); c.fill(); c.filter = 'none'; const sh = c.createLinearGradient(0, 0, 0, h); sh.addColorStop(0, 'rgba(255,255,255,.35)'); sh.addColorStop(0.5, 'rgba(190,150,100,.1)'); sh.addColorStop(1, 'rgba(90,45,15,.55)'); c.fillStyle = sh; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(235,247,255,.8)'; c.fillRect(0, 262, w, 62); c.fillStyle = '#0a57c9'; c.font = '800 30px Jakarta'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('OPEN TODAY', 150, 294); c.fillText('WALK IN', 430, 294); return; }
    for (let k = 0; k < 4; k++) { c.fillStyle = 'rgba(40,20,10,.5)'; c.fillRect(20, 110 + k * 74, w - 40, 7); for (let i = 0; i < 26; i++) { c.fillStyle = `hsl(${20 + q() * 50 + (q() > 0.7 ? 150 : 0)} ${25 + q() * 30}% ${30 + q() * 45}%)`; const bh = 26 + q() * 34; c.fillRect(26 + i * 20, 110 + k * 74 - bh, 15, bh); } }
    c.fillStyle = 'rgba(20,10,6,.75)'; c.fillRect(w * 0.3, h * 0.72, w * 0.42, h * 0.3); c.filter = 'none'; const v = c.createRadialGradient(w / 2, h * 0.3, 40, w / 2, h * 0.4, w * 0.62); v.addColorStop(0, 'rgba(255,240,215,.5)'); v.addColorStop(0.5, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(10,5,4,.72)'); c.fillStyle = v; c.fillRect(0, 0, w, h); });
  // Curtains, a lamp glow and a dark room: three looks for upstairs windows.
  const curtain = [0, 1, 2].map((k) => canvasTexture(128, 256, (c, w, h) => { const q = rng(90 + k), g = c.createRadialGradient(w * 0.6, h * 0.25, 6, w / 2, h * 0.4, h * 0.8); g.addColorStop(0, '#fff'); g.addColorStop(1, '#5a4636'); c.fillStyle = g; c.fillRect(0, 0, w, h); for (const side of [0, 1]) for (let i = 0; i < 5; i++) { const x = side ? w - 8 - i * 9 : i * 9; c.fillStyle = `rgba(${50 + q() * 40},${26 + q() * 20},16,${0.55 + q() * 0.3})`; c.fillRect(x, 0, 7, h); } if (k === 1) { c.fillStyle = 'rgba(20,10,8,.75)'; c.fillRect(30, h * 0.62, 70, h * 0.4); } }));
  const streak = canvasTexture(128, 256, (c, w, h) => { c.clearRect(0, 0, w, h); const q = rng(4); for (let i = 0; i < 34; i++) { const x = q() * w, l = h * (0.3 + q() * 0.7), g = c.createLinearGradient(0, 0, 0, l); g.addColorStop(0, `rgba(14,11,9,${0.15 + q() * 0.3})`); g.addColorStop(1, 'rgba(14,11,9,0)'); c.fillStyle = g; c.fillRect(x, 0, 2 + q() * 9, l); } });
  const grime = new THREE.MeshBasicMaterial({map: streak, transparent: true, depthWrite: false});
  const wallFront = -0.2, lights: THREE.PointLight[] = [];
  const facade = (s: {x: number; w: number; h: number; upper: string}, wallTint: string, plain = false) => {
    box(s.w, s.h - 3.3, 1.2, plaster(s.upper, 1.4), s.x, 3.3 + (s.h - 3.3) / 2, wallFront - 0.6);
    for (const k of [-1, 1]) box(0.32, 3.4, 0.5, plaster(wallTint, 0.7), s.x + k * (s.w / 2 - 0.16), 1.7, wallFront - 0.12);
    { const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, s.h - 3.3, 12), steel); pipe.position.set(s.x + s.w / 2 - 0.14, 3.3 + (s.h - 3.3) / 2, wallFront + 0.09); pipe.castShadow = true; root.add(pipe); }
    box(s.w + 0.1, 0.12, 0.9, plaster('#9c948c'), s.x, 3.32, wallFront + 0.12);
    for (let row = 0; row < Math.floor((s.h - 4.2) / 1.9); row++) for (const k of [-0.27, 0.27]) {
      const y = 5.25 + row * 1.95, x = s.x + k * s.w, on = r() > 0.55; box(1.18, 1.3, 0.08, dark, x, y, wallFront + 0.03);
      const pane = new THREE.MeshStandardMaterial({color: '#0a0d16', roughness: 0.12, metalness: 0.2, envMap: env, emissive: on ? ['#ffb866', '#ffd9a0', '#9fc4ff'][Math.floor(r() * 3)] : '#000', emissiveIntensity: on ? 0.3 + r() * 0.45 : 0, emissiveMap: curtain[Math.floor(r() * 3)]});
      { const st = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.1), grime); st.position.set(x, y - 1.32, wallFront + 0.012); root.add(st); }
      box(0.5, 1.14, 0.05, pane, x - 0.28, y, wallFront + 0.08); box(0.5, 1.14, 0.05, pane, x + 0.28, y, wallFront + 0.08); box(1.36, 0.09, 0.3, plaster('#a89f95'), x, y - 0.72, wallFront + 0.14); box(1.4, 0.07, 0.42, plaster('#a89f95'), x, y + 0.74, wallFront + 0.18);
      if (r() > 0.6 && !plain) { box(0.82, 0.5, 0.42, new THREE.MeshStandardMaterial({color: '#b9b7af', roughness: 0.7}), x, y - 1.06, wallFront + 0.24); const fan = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.02, 24), dark); fan.rotation.x = Math.PI / 2; fan.position.set(x - 0.12, y - 1.06, wallFront + 0.452); root.add(fan); for (const rr of [0.19, 0.13, 0.07]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.009, 6, 28), steel); ring.position.set(x - 0.12, y - 1.06, wallFront + 0.475); root.add(ring); } box(0.03, 1.5, 0.03, dark, x + 0.46, y - 1.7, wallFront + 0.06); }
    }
  };
  for (const [i, s] of shops.entries()) {
    facade(s, '#8d8279');
    const im = interior(s.inside[0], s.inside[1], 50 + i), glass = new THREE.Mesh(new THREE.PlaneGeometry(s.w - 0.66, 2.55), new THREE.MeshStandardMaterial({color: '#000', emissive: '#fff', emissiveMap: im, emissiveIntensity: 1.0, roughness: 0.1, envMap: env, envMapIntensity: 0.4})); glass.position.set(s.x, 1.3, wallFront - 0.2); root.add(glass);
    for (const k of [-0.33, 0, 0.33]) box(0.05, 2.55, 0.06, dark, s.x + k * (s.w - 0.6), 1.3, wallFront - 0.15);
    const sign = signBox(s.w - 0.5, 0.86, s.bg, s.ink, s.name, s.sub); sign.group.position.set(s.x, 2.98, wallFront + 0.42); sign.mat.emissiveIntensity = 1.55; root.add(sign.group);
    const p = new THREE.PointLight(s.glow, 22, 10, 1.7); p.position.set(s.x, 2.5, 1.5); root.add(p); lights.push(p);
  }
  // The clinic: same street, no light.
  const C = {x: 0, w: 4.4, h: 8.2, upper: '#9aa3ad'}; facade(C, '#a9b0b6', true);
  const room = new THREE.MeshStandardMaterial({color: '#05070a', emissive: '#fff', emissiveMap: interior('#ffeccb', '#d99a55', 1, hero.icon === 'tooth'), emissiveIntensity: 0.02, roughness: 0.55, envMap: env, envMapIntensity: 0.5});
  const front = new THREE.Mesh(new THREE.PlaneGeometry(C.w - 0.66, 2.5), room); front.position.set(0, 1.28, wallFront - 0.2); root.add(front);
  for (const k of [-0.5, 0.12, 0.5]) box(0.06, 2.55, 0.08, steel, k * (C.w - 0.6), 1.3, wallFront - 0.14); box(C.w - 0.6, 0.06, 0.08, steel, 0, 2.2, wallFront - 0.14); box(0.05, 0.7, 0.08, steel, 0.62, 1.2, wallFront - 0.08);
  for (let i = 0; i < 3; i++) box(C.w - 0.3 - i * 0.1, 0.09, 0.32, plaster('#b9b4ae'), 0, 0.045 + i * 0.09, 0.5 - i * 0.22);
  const sign = signBox(3.95, 1.08, hero.bg ?? '#eef7ff', hero.ink ?? '#0647ad', hero.name, hero.kind, hero.icon); sign.group.position.set(0, 3.02, wallFront + 0.44); root.add(sign.group);
  const clinicLight = new THREE.PointLight('#a9d6ff', 0, 16, 1.5); clinicLight.position.set(0, 2.5, 2.2); const spill = new THREE.PointLight('#ffd9a0', 0, 8, 1.8); spill.position.set(0, 1.2, 1.2); root.add(clinicLight, spill);
  const pot = (x: number) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.17, 0.42, 20), plaster('#a4553a', 0.5)); p.position.set(x, 0.34, 0.42); p.castShadow = true; root.add(p); const leaf = new THREE.MeshStandardMaterial({color: '#1f4d2b', roughness: 0.45, side: THREE.DoubleSide, envMap: env}); const blade = new THREE.PlaneGeometry(0.11, 0.8, 2, 8); { const p = blade.attributes.position; for (let i = 0; i < p.count; i++) { const k = p.getY(i) / 0.8 + 0.5; p.setXYZ(i, p.getX(i) * Math.sin(Math.PI * Math.min(1, k * 0.86 + 0.14)) , k * 0.8, k * k * 0.42 + Math.abs(p.getX(i)) * 0.5); } blade.computeVertexNormals(); } for (let i = 0; i < 26; i++) { const l = new THREE.Mesh(blade, leaf), a = i * 2.4; l.position.set(x + Math.sin(a) * 0.06, 0.5, 0.42 + Math.cos(a) * 0.06); l.scale.setScalar(0.6 + r() * 0.5); l.rotation.set((r() - 0.3) * 0.5, a, 0, 'YXZ'); l.castShadow = true; root.add(l); } }; pot(-1.95); pot(1.95);
  // Cables: every street here has them.
  for (let k = 0; k < 6; k++) { const y = 5.9 + r() * 2.4, z = 1.6 + r() * 0.9, sag = 0.35 + r() * 0.5; const c = new THREE.CatmullRomCurve3([-12, -6, 0, 6, 12].map((x, i) => new THREE.Vector3(x, y - (i % 2 ? sag : 0) + r() * 0.2, z))); root.add(new THREE.Mesh(new THREE.TubeGeometry(c, 60, 0.018, 5), dark)); }
  box(0.18, 9, 0.18, plaster('#8a8a88', 0.3), -2.55, 4.5, 1.9).castShadow = false;
  // Pavement edge.
  const kerb = new THREE.MeshStandardMaterial({color: '#7b7872', normalMap: plasterN, roughness: 0.7, envMap: env}); for (let i = -12; i < 12; i++) box(0.96, 0.2, 0.5, kerb, i + 0.5, -0.02, 1.35); box(26, 0.1, 1.6, plaster('#8a857e', 6), 0, 0, 0.5);
  void f2; void lerp; return {root, sign, room, clinicLight, spill, lights};
};

/** Wet asphalt: a mirrored render of the street, scattered by the road's grain. */
export const makeWetRoad = (w: number, h: number, y: number) => {
  const target = new THREE.WebGLRenderTarget(Math.round(w * 0.5), Math.round(h * 0.5), {type: THREE.HalfFloatType}), cam = new THREE.PerspectiveCamera(), mat4 = new THREE.Matrix4();
  const f = noiseField(512, [5, 5], 5, 44), g = noiseField(512, [70, 70], 3, 45), n = normalFrom(g, 512, 2.4), puddle = roughMetal(f, 512, [0, 1]);
  const m = new THREE.ShaderMaterial({uniforms: {refl: {value: target.texture}, tm: {value: mat4}, nm: {value: n}, pd: {value: puddle}, jit: {value: new THREE.Vector2()}, gain: {value: 1}, ambient: {value: new THREE.Color('#0a0c14')}},
    vertexShader: 'uniform mat4 tm; varying vec4 vR; varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vR = tm * w; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform sampler2D refl, nm, pd; uniform vec2 jit; uniform float gain; uniform vec3 ambient; varying vec4 vR; varying vec3 vW;
      void main(){ vec2 p = vW.xz; float wet = smoothstep(.40, .56, texture2D(pd, p * .085).g); vec3 n = texture2D(nm, p * .55).xyz * 2. - 1.;
        vec3 v = normalize(cameraPosition - vW); float fr = mix(.05, 1., pow(1. - max(v.y, 0.), 4.));
        vec2 uv = vR.xy / vR.w; float rough = mix(.05, .006, wet); uv += n.xy * rough * vec2(.9, 1.6) + jit * vec2(rough * .5, rough * 2.6);
        vec3 c = texture2D(refl, clamp(uv, .002, .998)).rgb; float k = mix(.42, 1., wet) * mix(.25, 1., fr);
        vec3 tar = ambient * (.55 + .9 * texture2D(nm, p * .3).r); gl_FragColor = vec4(tar + min(c, vec3(8.)) * k * gain, 1.); }`});
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), m); mesh.rotation.x = -Math.PI / 2; mesh.position.set(0, y, 15);
  const prepass = (r: THREE.WebGLRenderer, scene: THREE.Scene, main: THREE.PerspectiveCamera, u: number, v: number) => {
    m.uniforms.jit.value.set(u - 0.5, v - 0.5); main.updateMatrixWorld(true);
    const flip = new THREE.Matrix4().set(1, 0, 0, 0, 0, -1, 0, 2 * y, 0, 0, 1, 0, 0, 0, 0, 1); // mirror across the road
    cam.matrixAutoUpdate = false; cam.matrixWorldAutoUpdate = false; cam.matrixWorld.multiplyMatrices(flip, main.matrixWorld).multiply(new THREE.Matrix4().makeScale(1, -1, 1)); cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
    cam.projectionMatrix.copy(main.projectionMatrix);
    // Clip everything under the road (oblique near plane).
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -y - 0.01).applyMatrix4(cam.matrixWorldInverse), c = new THREE.Vector4(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant), e = cam.projectionMatrix.elements, q = new THREE.Vector4((Math.sign(c.x) + e[8]) / e[0], (Math.sign(c.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); c.multiplyScalar(2 / c.dot(q)); e[2] = c.x; e[6] = c.y; e[10] = c.z + 1; e[14] = c.w;
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    mat4.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
    mesh.visible = false; r.setRenderTarget(target); r.setClearColor(0, 1); r.clear(); r.render(scene, cam); mesh.visible = true;
  };
  return {mesh, prepass, mat: m};
};

/** Light rain, drawn as thin streaks that only show where there is light behind them. */
export const makeRain = (n = 520) => {
  const r = rng(9), m = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.008, 0.42), new THREE.MeshBasicMaterial({color: '#9fb4d8', transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false}), n), d = Array.from({length: n}, () => [(r() - 0.5) * 12, r() * 11, 2 + r() * 4.5, 0.85 + r() * 0.4]), o = new THREE.Object3D(); m.frustumCulled = false;
  return {mesh: m, update: (t: number) => { d.forEach(([x, y, z, s], i) => { const yy = ((y - t * 13 * s) % 11 + 11) % 11; o.position.set(x - yy * 0.05, yy - 0.2, z); o.rotation.z = -0.05; o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.instanceMatrix.needsUpdate = true; }};
};

/** Out-of-focus city lights for shots that leave the street. */
export const makeBokeh = () => {
  const map = canvasTexture(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,.8)'); g.addColorStop(0.6, 'rgba(255,255,255,.62)'); g.addColorStop(0.85, 'rgba(255,255,255,.4)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
  const g = new THREE.Group(), r = rng(77), pal = ['#ffb469', '#ff7f4d', '#5b8cff', '#ffd9a6', '#ff5d8a', '#54d6b0'];
  for (let i = 0; i < 46; i++) { const s = 0.9 + r() * 2.2, m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshBasicMaterial({map, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, color: new THREE.Color(pal[Math.floor(r() * pal.length)]).multiplyScalar(0.02 + r() * 0.07)})); m.position.set((r() - 0.5) * 19, 0.2 + r() ** 1.7 * 8, -9 - r() * 3); g.add(m); }
  return g;
};
