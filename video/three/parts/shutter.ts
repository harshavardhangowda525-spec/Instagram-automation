/** A rolling shop shutter: real corrugated slats, brushed and scuffed steel, painted lettering. */
import * as THREE from 'three';
import {canvasTexture, noiseField, normalFrom} from '../materials';
import {rng} from '../../system/time';

export const makeShutter = (env: THREE.Texture, word: string, paint: readonly string[] = ['#878c93', '#d9d4c6'], opts = {w: 9, h: 13, pitch: 0.36}) => {
  const {w, h, pitch} = opts, rows = Math.round(h / pitch), per = 12, pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const cols = 2;
  for (let r = 0; r < rows; r++) for (let k = 0; k <= per; k++) {
    const a = k / per, y = -h / 2 + (r + a) * pitch;
    const z = a < 0.12 || a > 0.88 ? -0.045 : 0.085 * Math.sin(((a - 0.12) / 0.76) * Math.PI) ** 0.6;
    for (let c = 0; c < cols; c++) { pos.push(-w / 2 + (c / (cols - 1)) * w, y, z); uv.push(c / (cols - 1), (y + h / 2) / h); }
  }
  const n = rows * (per + 1);
  for (let i = 0; i < n - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  const rand = rng(5);
  const paintMask = (c: CanvasRenderingContext2D, W: number, H: number, colour: string) => {
    c.fillStyle = colour; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `${H * 0.225}px Anton`;
    const maxW = W * 0.56, m = c.measureText(word).width; c.save(); c.translate(W / 2, H * 0.61); c.scale(Math.min(1, maxW / m), 1); c.fillText(word, 0, 0); c.restore();
  };
  const W = 1400, H = Math.round((W * h) / w);
  const chips = Array.from({length: 900}, () => [rand() * W, H * (0.48 + rand() * 0.27), 0.6 + rand() ** 5 * 9, rand() * 3]);
  const grime = Array.from({length: 260}, () => [rand() * W, rand() * H, 2 + rand() * 10, 40 + rand() * 420, rand() * 0.13]);
  const map = canvasTexture(W, H, (c) => {
    c.fillStyle = paint[0]; c.fillRect(0, 0, W, H);
    paintMask(c, W, H, paint[1]);
    c.fillStyle = paint[0]; for (const [x, y, s, a] of chips) { c.beginPath(); c.ellipse(x, y, s * 1.8, s * 0.6, a, 0, 7); c.fill(); }
    for (const [x, y, gw, gh, a] of grime) { const l = c.createLinearGradient(0, y, 0, y + gh); l.addColorStop(0, `rgba(48,32,22,${a * 1.7})`); l.addColorStop(1, 'rgba(48,32,22,0)'); c.fillStyle = l; c.fillRect(x, y, gw, gh); }
    const l = c.createLinearGradient(0, H * 0.72, 0, H); l.addColorStop(0, 'rgba(40,28,22,0)'); l.addColorStop(1, 'rgba(30,20,16,.75)'); c.fillStyle = l; c.fillRect(0, 0, W, H);
  });
  const rm = canvasTexture(W, H, (c) => { // G rough, B metal
    c.fillStyle = paint[0] === '#878c93' ? 'rgb(255,112,235)' : 'rgb(255,120,110)'; c.fillRect(0, 0, W, H);
    for (const [x, y, gw, gh, a] of grime) { c.fillStyle = `rgba(255,205,120,${a * 2.4})`; c.fillRect(x, y, gw, gh); }
    paintMask(c, W, H, 'rgb(255,120,20)');
    c.fillStyle = 'rgb(255,112,235)'; for (const [x, y, s, a] of chips) { c.beginPath(); c.ellipse(x, y, s * 1.8, s * 0.6, a, 0, 7); c.fill(); }
  }); rm.colorSpace = THREE.NoColorSpace;
  const nf = noiseField(512, [3, 90], 3, 9), nm = normalFrom(nf, 512, 1.1); nm.repeat.set(2, 3);
  const mat = new THREE.MeshStandardMaterial({map, roughnessMap: rm, metalnessMap: rm, metalness: 1, roughness: 1, normalMap: nm, normalScale: new THREE.Vector2(0.5, 0.5), envMap: env, envMapIntensity: 0.55});
  const group = new THREE.Group(), mesh = new THREE.Mesh(g, mat); mesh.castShadow = mesh.receiveShadow = true; group.add(mesh);
  const bar = new THREE.Mesh(new THREE.BoxGeometry(w, 0.34, 0.3), new THREE.MeshStandardMaterial({color: '#54575d', metalness: 1, roughness: 0.42, normalMap: nm, envMap: env})); bar.position.set(0, -h / 2, 0.05); bar.castShadow = true; group.add(bar);
  return group;
};

/** The lit shop seen for a moment before the shutter lands: out-of-focus bulbs, mirror and shelves. */
export const makeInterior = () => {
  const r = rng(8);
  const map = canvasTexture(540, 960, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#5a2c14'); g.addColorStop(0.55, '#8a4a1e'); g.addColorStop(1, '#3a1b0d'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.filter = 'blur(9px)'; c.fillStyle = '#b98a58'; c.fillRect(150, 600, 240, 210); c.fillStyle = '#6d3a1c'; c.fillRect(120, 830, 300, 60);
    for (let i = 0; i < 8; i++) { c.fillStyle = '#fff3d6'; c.beginPath(); c.arc(130 + i * 40, 575, 14, 0, 7); c.fill(); }
    for (let k = 0; k < 3; k++) for (let i = 0; i < 6; i++) { c.fillStyle = ['#e86a4a', '#f6d59b', '#7fb6a3', '#b58cd6'][Math.floor(r() * 4)]; c.fillRect((k === 1 ? 420 : 10) + (i % 3) * 36, 590 + k * 105 + (i > 2 ? 50 : 0), 24, 42); }
    c.filter = 'blur(26px)'; c.fillStyle = 'rgba(40,16,8,.9)'; c.fillRect(0, 820, w, 160);
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(11, 19.5), new THREE.MeshBasicMaterial({map})); m.material.color.setScalar(1.05); m.position.z = -2; return m;
};
