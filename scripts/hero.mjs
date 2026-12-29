/** Renders the two 3D brand objects once, as see-through frames: node scripts/hero.mjs. The reels then move them about, which is far quicker than drawing 3D in every reel. */
import {createServer} from 'node:http';
import {createRequire} from 'node:module';
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
const {chromium} = createRequire(import.meta.url)('/opt/node22/lib/node_modules/playwright'.length && existsSync('/opt/node22/lib/node_modules/playwright') ? '/opt/node22/lib/node_modules/playwright' : 'playwright');
const page0 = `<!doctype html><body style="margin:0;background:transparent"><script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}}</script><script type="module">
import * as THREE from 'three'; import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
const N = 640, r = new THREE.WebGLRenderer({antialias: true, alpha: true, preserveDrawingBuffer: true}); r.setSize(N * 2, N * 2); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.setClearColor(0, 0);
const cam = new THREE.PerspectiveCamera(24, 1, 0.1, 60); cam.position.set(0, 0, 10.2);
const env = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.03).texture;
const make = {
  gold() { const s = new THREE.Scene(); s.environment = env; s.environmentIntensity = 1.15; const g = new THREE.Group();
    class Eight extends THREE.Curve { getPoint(u, o = new THREE.Vector3()) { const a = u * Math.PI * 2, d = 1 + Math.sin(a) ** 2; return o.set(1.72 * Math.cos(a) / d, 2.05 * Math.sin(a) * Math.cos(a) / d, 0.27 * Math.sin(a)); } }
    // A band with soft edges, swept along the eight. Its flat face always looks to the front.
    const c = new Eight(), L = 420, K = 28, W = 0.3, D = 0.17, pos = [], idx = []; const q = new THREE.Vector3(), t = new THREE.Vector3();
    for (let i = 0; i <= L; i++) { const p = c.getPointAt(i / L); c.getTangentAt(i / L, t); const z = new THREE.Vector3(0, 0, 1), n = q.crossVectors(z, t).normalize().clone(), b = new THREE.Vector3().crossVectors(t, n).normalize(); for (let k = 0; k < K; k++) { const a = (k / K) * Math.PI * 2, x = Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.42 * W, y = Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.42 * D; pos.push(p.x + n.x * x + b.x * y, p.y + n.y * x + b.y * y, p.z + n.z * x + b.z * y); } }
    for (let i = 0; i < L; i++) for (let k = 0; k < K; k++) { const a = i * K + k, b = i * K + (k + 1) % K; idx.push(a, a + K, b, b, a + K, b + K); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    g.add(new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({color: 0xf0a92e, metalness: 0.92, roughness: 0.24, clearcoat: 0.6, clearcoatRoughness: 0.2, side: THREE.DoubleSide}))); s.add(g);
    const k = new THREE.DirectionalLight(0xfff2d0, 3.2); k.position.set(-3, 5, 6); s.add(k); const w = new THREE.DirectionalLight(0xff9a3a, 1.6); w.position.set(4, -3, 3); s.add(w);
    return (u) => { g.rotation.set(0.32 + 0.16 * Math.sin(u * Math.PI * 2), u * Math.PI * 2, 0.1 * Math.cos(u * Math.PI * 2)); r.render(s, cam); }; },
  planet() { const s = new THREE.Scene(); s.environment = env; s.environmentIntensity = 0.55; const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.SphereGeometry(0.98, 96, 64), new THREE.MeshPhysicalMaterial({color: 0x4a22f0, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.12, sheen: 0.6, sheenColor: 0x8a6bff})));
    const ring = new THREE.Group(); const tor = new THREE.Mesh(new THREE.TorusGeometry(1.62, 0.12, 36, 200), new THREE.MeshPhysicalMaterial({color: 0xffffff, roughness: 0.22, clearcoat: 1})); tor.scale.z = 0.8; ring.add(tor);
    const moon = new THREE.Mesh(new THREE.SphereGeometry(0.27, 48, 32), new THREE.MeshPhysicalMaterial({color: 0x00c98a, roughness: 0.25, clearcoat: 1, emissive: 0x0b6b48, emissiveIntensity: 0.5})); ring.add(moon); g.add(ring); s.add(g);
    const k = new THREE.DirectionalLight(0xffffff, 2.6); k.position.set(-4, 5, 6); s.add(k); const w = new THREE.DirectionalLight(0x9a7bff, 2.2); w.position.set(4, -3, 2); s.add(w);
    return (u) => { const a = u * Math.PI * 2; ring.rotation.set(-1.22 + 0.16 * Math.sin(a), 0.36 + 0.1 * Math.cos(a), 0); moon.position.set(1.62 * Math.cos(a), 1.62 * Math.sin(a), 0); r.render(s, cam); }; },
};
const out = document.createElement('canvas'); out.width = out.height = N; const x = out.getContext('2d'); x.imageSmoothingQuality = 'high'; const draw = {};
window.shot = (n, u) => { (draw[n] ??= make[n]())(u); x.clearRect(0, 0, N, N); x.drawImage(r.domElement, 0, 0, N, N); return out.toDataURL('image/webp', 0.93); }; window.ok = true;
</script>`;
const type = (p) => (p.endsWith('.js') ? 'text/javascript' : 'text/html'), srv = createServer((q, s) => { if (q.url === '/') { s.setHeader('content-type', 'text/html'); return s.end(page0); } const f = `.${q.url.split('?')[0]}`; if (!f.startsWith('./node_modules/three/') || f.includes('..') || !existsSync(f)) { s.statusCode = 404; return s.end(); } s.setHeader('content-type', type(f)); s.end(readFileSync(f)); }).listen(0, '127.0.0.1');
await new Promise((r) => srv.once('listening', r)); const b = await chromium.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']}), p = await b.newPage(); p.on('pageerror', (e) => console.error(e.message)); await p.goto(`http://127.0.0.1:${srv.address().port}/`); await p.waitForFunction('window.ok', null, {timeout: 60_000});
const only = process.argv[2] ? Number(process.argv[2]) : 60;
for (const n of ['gold', 'planet']) { mkdirSync(`public/hero/${n}`, {recursive: true}); for (let i = 0; i < only; i++) { const d = await p.evaluate(([a, u]) => window.shot(a, u), [n, i / only]); writeFileSync(`public/hero/${n}/${String(i).padStart(2, '0')}.webp`, Buffer.from(d.split(',')[1], 'base64')); } console.log(n, only, 'frames'); }
await b.close(); srv.close();
