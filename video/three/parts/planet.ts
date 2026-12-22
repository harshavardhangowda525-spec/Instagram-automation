/** Orbit's mark as a physical object: a porcelain planet, a ceramic ring, one mint moon, deep space behind. */
import * as THREE from 'three';
import {canvasTexture, colourFrom, noiseField, normalFrom} from '../materials';
import {rng} from '../../system/time';

export const makePlanet = (env: THREE.Texture, R = 1.15) => {
  const group = new THREE.Group(), tilt = new THREE.Group(); tilt.rotation.set(1.17, 0, 0); 
  const lean = new THREE.Group(); lean.rotation.z = 0.42; lean.add(tilt); group.add(lean);
  const field = noiseField(512, [4, 7], 5, 21), nm = normalFrom(field, 512, 3.2);
  const skin = colourFrom(field.map((v) => Math.min(1, Math.max(0, (v - 0.3) * 2.6))), 512, '#a396f2', '#fff3ea');
  const ball = new THREE.Mesh(new THREE.SphereGeometry(R, 96, 64), new THREE.MeshPhysicalMaterial({map: skin, color: '#ffffff', roughness: 0.38, normalMap: nm, normalScale: new THREE.Vector2(0.3, 0.3), clearcoat: 0.7, clearcoatRoughness: 0.22, sheen: 0.6, sheenColor: new THREE.Color('#8f7bff'), envMap: env, envMapIntensity: 0.55}));
  const ringR = R * 1.72;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(ringR, R * 0.062, 24, 220), new THREE.MeshPhysicalMaterial({color: '#fbfaff', roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08, envMap: env, envMapIntensity: 0.8, emissive: '#cfc6ff', emissiveIntensity: 0.12}));
  const moon = new THREE.Mesh(new THREE.SphereGeometry(R * 0.185, 48, 32), new THREE.MeshPhysicalMaterial({color: '#5ee0b5', roughness: 0.3, clearcoat: 1, emissive: '#27c792', emissiveIntensity: 0.55, envMap: env, envMapIntensity: 0.6}));
  for (const o of [ball, ring, moon]) o.castShadow = o.receiveShadow = true;
  group.add(ball); tilt.add(ring, moon);
  return {group, lean, tilt, ball, ring, moon, ringR, R};
};

export const makeSpace = () => {
  const g = new THREE.Group();
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.ShaderMaterial({depthWrite: false, vertexShader: 'varying vec2 v; void main(){ v = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 v; uniform float gain;
      float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      float fb(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 5; i++) { s += a * n(p); p = p * 2.03 + 7.1; a *= .5; } return s; }
      void main(){ vec2 p = v * .085; float a = fb(p + fb(p * 1.7) * 1.3); float d = length(v - vec2(1.5, 1.));
        vec3 c = mix(vec3(.004,.004,.014), vec3(.012,.010,.040), smoothstep(.3, .75, a)); c += vec3(.06,.022,.022) * pow(smoothstep(.5, .85, fb(p * 1.3 + 9.)), 2.) ; c += vec3(.030,.024,.115) * exp(-d * .17); gl_FragColor = vec4(c * gain, 1.); }`,
    uniforms: {gain: {value: 1}}})); sky.position.z = -26; g.add(sky);
  const r = rng(12), n = 420, sharp = new THREE.MeshBasicMaterial({color: '#ffffff'}), soft = new THREE.MeshBasicMaterial({map: glowDot(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending}), m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.03, 1), sharp, n), m2 = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.5, 0.5), soft, n), o = new THREE.Object3D(), c = new THREE.Color();
  for (let i = 0; i < n; i++) { o.position.set((r() - 0.5) * 26, (r() - 0.5) * 36, -12 - r() * 13); o.scale.setScalar(0.35 + r() ** 4 * 2); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m2.setMatrixAt(i, o.matrix); c.set(r() > 0.8 ? '#ffd9b8' : '#d7d2ff').multiplyScalar(0.4 + r() * 1.8); m.setColorAt(i, c); m2.setColorAt(i, c); }
  g.add(m, m2);
  /** 0 = pin-sharp stars, 1 = soft discs for shots focused on the foreground. */
  const defocus = (k: number) => { sharp.color.setScalar(1 - k); soft.color.setScalar(k * 0.16); m2.visible = k > 0.01; m.visible = k < 0.99; };
  return {group: g, defocus};
};
const glowDot = () => canvasTexture(64, 64, (c) => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 31); g.addColorStop(0, '#fff'); g.addColorStop(0.6, '#999'); g.addColorStop(1, '#000'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
