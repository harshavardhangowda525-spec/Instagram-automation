/**
 * Stage3D: a small film renderer on top of Three.js.
 *
 * Every output frame is the average of N sub-frames. Each sub-frame samples a different
 * moment inside the shutter, a different point on the lens and a different point on the
 * light, so motion blur, depth of field, soft shadows and anti-aliasing are all real
 * rather than faked. A single post pass then adds bloom, a filmic curve, vignette and grain.
 */
import React, {useCallback, useLayoutEffect, useRef, useState} from 'react';
import {getInputProps, useCurrentFrame, useDelayRender, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {fontsReady} from '../system/fonts';

export type Look = {
  exposure: number; bloom: number; bloomThreshold: number; vignette: number; grain: number;
  saturation: number; tint: [number, number, number]; fade: number; aberration: number;
};
export const defaultLook: Look = {
  exposure: 1, bloom: 0.35, bloomThreshold: 1, vignette: 0.45, grain: 0.035, saturation: 1.05,
  tint: [1, 1, 1], fade: 0, aberration: 0.0005,
};
export type Sample = {
  /** Low-discrepancy numbers for this sub-frame, 0..1. Use them to jitter lights and rough reflections. */
  u: number; v: number; index: number; count: number;
};
export type Shot = {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  /** Pose everything for time t (seconds). Must be a pure function of t. */
  update: (t: number, s: Sample) => void;
  /** Runs before the main pass of each sub-frame, e.g. for planar reflections. */
  prepass?: (renderer: THREE.WebGLRenderer, t: number, s: Sample) => void;
  /** Runs once per output frame, e.g. to redraw a screen texture. */
  perFrame?: (t: number) => void;
  look?: (t: number) => Partial<Look>;
  /** Lens: focus distance and aperture radius in world units. */
  lens?: (t: number) => {focus: number; aperture: number};
  /** Fraction of the frame the shutter is open. */
  shutter?: number;
  /** Multiplies the sample count at time t: more where things move fast. */
  sampling?: (t: number) => number;
};
export type ShotFactory<P> = (ctx: {renderer: THREE.WebGLRenderer; width: number; height: number; fps: number}, props: P) => Shot;

const quadVert = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const pass = (frag: string, uniforms: Record<string, THREE.IUniform>, extra: Partial<THREE.ShaderMaterialParameters> = {}) =>
  new THREE.ShaderMaterial({vertexShader: quadVert, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false, ...extra});

const rt = (w: number, h: number, depth = false) =>
  new THREE.WebGLRenderTarget(Math.max(1, Math.round(w)), Math.max(1, Math.round(h)), {
    type: THREE.HalfFloatType, depthBuffer: depth, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter,
  });

class Film {
  private quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  private qs = new THREE.Scene();
  private qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private beauty; private accum; private mips: THREE.WebGLRenderTarget[] = []; private ups: THREE.WebGLRenderTarget[] = [];
  private add = pass('uniform sampler2D t; uniform float w; varying vec2 vUv; void main(){ vec3 c = texture2D(t, vUv).rgb; c = min(max(c, 0.), vec3(24.)); gl_FragColor = vec4(c * w, 1.); }',
    {t: {value: null}, w: {value: 1}}, {blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true});
  private down = pass(`uniform sampler2D t; uniform vec2 px; uniform float th; varying vec2 vUv;
    vec3 s(vec2 o){ vec3 c = texture2D(t, vUv + o * px).rgb; if (th > 0.) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(th * .7, th * 1.6, l); c = min(c, vec3(9.)); } return c; }
    void main(){ vec3 c = s(vec2(0.)) * .25; c += (s(vec2(-1.,-1.)) + s(vec2(1.,-1.)) + s(vec2(-1.,1.)) + s(vec2(1.,1.))) * .125; c += (s(vec2(-2.,0.)) + s(vec2(2.,0.)) + s(vec2(0.,-2.)) + s(vec2(0.,2.))) * .0625; gl_FragColor = vec4(c, 1.); }`,
    {t: {value: null}, px: {value: new THREE.Vector2()}, th: {value: 0}});
  private up = pass(`uniform sampler2D t; uniform sampler2D b; uniform vec2 px; varying vec2 vUv;
    void main(){ vec3 c = vec3(0.); for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) { float w = (x == 0 ? 2. : 1.) * (y == 0 ? 2. : 1.) / 16.; c += texture2D(t, vUv + vec2(float(x), float(y)) * px).rgb * w; } gl_FragColor = vec4(c * .82 + texture2D(b, vUv).rgb, 1.); }`,
    {t: {value: null}, b: {value: null}, px: {value: new THREE.Vector2()}});
  private grade = pass(`uniform sampler2D t; uniform sampler2D b; uniform float exposure, bloom, vignette, grain, saturation, fade, aberration, seed; uniform vec3 tint; uniform vec2 res; varying vec2 vUv;
    float h(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031 + seed * .137); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
    vec3 film(vec3 x){ // ACES fit (Narkowicz) with a softened shoulder
      return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
    void main(){
      vec2 d = vUv - .5; float r2 = dot(d, d);
      vec3 c; vec2 a = d * r2 * aberration * 14.;
      c.r = texture2D(t, vUv + a).r; c.g = texture2D(t, vUv).g; c.b = texture2D(t, vUv - a).b;
      c += texture2D(b, vUv).rgb * bloom * .2;
      c *= exposure * tint; c *= 1. - vignette * smoothstep(.08, .62, r2 * 1.35);
      c = film(c * .82); c = pow(c, vec3(1. / 2.2));
      float l = dot(c, vec3(.2126, .7152, .0722)); c = mix(vec3(l), c, saturation);
      vec2 p = gl_FragCoord.xy; float g = (h(p) + h(p + 71.3) - 1.);
      c += g * grain * (1. - .55 * l) ; c += (h(p + 13.7) - .5) / 255.;
      gl_FragColor = vec4(c * (1. - fade), 1.); }`,
    {t: {value: null}, b: {value: null}, exposure: {value: 1}, bloom: {value: 0}, vignette: {value: 0}, grain: {value: 0}, saturation: {value: 1}, fade: {value: 0}, aberration: {value: 0}, seed: {value: 0}, tint: {value: new THREE.Vector3(1, 1, 1)}, res: {value: new THREE.Vector2()}});

  constructor(private r: THREE.WebGLRenderer, private w: number, private h: number) {
    this.quad.frustumCulled = false; this.qs.add(this.quad);
    this.beauty = rt(w, h, true); this.accum = rt(w, h);
    for (let i = 1; i <= 6; i++) { this.mips.push(rt(w >> i, h >> i)); this.ups.push(rt(w >> i, h >> i)); }
  }
  private blit(m: THREE.ShaderMaterial, to: THREE.WebGLRenderTarget | null) {
    this.quad.material = m; this.r.setRenderTarget(to); this.r.render(this.qs, this.qc);
  }
  render(shot: Shot, t: number, fps: number, frame: number, baseSamples: number) {
    const {r, w, h} = this; const cam = shot.camera;
    const n = Math.max(1, Math.round(baseSamples * (shot.sampling?.(t) ?? 1)));
    const shutter = (shot.shutter ?? 0.55) / fps;
    shot.perFrame?.(t);
    r.setRenderTarget(this.accum); r.setClearColor(0, 1); r.clear();
    for (let i = 0; i < n; i++) {
      const u = (0.5 + i * 0.7548776662466927) % 1, v = (0.5 + i * 0.5698402909980532) % 1;
      const tk = Math.max(0, t + ((i + 0.5) / n - 0.5) * shutter);
      const s: Sample = {u, v, index: i, count: n};
      shot.update(tk, s);
      const lens = shot.lens?.(tk) ?? {focus: 10, aperture: 0};
      const rad = Math.sqrt((i + 0.5) / n) * lens.aperture, ang = i * 2.399963;
      const dx = Math.cos(ang) * rad, dy = Math.sin(ang) * rad;
      cam.aspect = w / h; cam.updateProjectionMatrix();
      cam.translateX(dx); cam.translateY(dy);
      const e = cam.projectionMatrix.elements;
      e[8] -= (e[0] * dx) / lens.focus + ((u - 0.5) * 2) / w;
      e[9] -= (e[5] * dy) / lens.focus + ((v - 0.5) * 2) / h;
      cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
      cam.updateMatrixWorld(true);
      shot.prepass?.(r, tk, s);
      r.setRenderTarget(this.beauty); r.setClearColor(0, 1); r.clear(); r.render(shot.scene, cam);
      this.add.uniforms.t.value = this.beauty.texture; this.add.uniforms.w.value = 1 / n;
      r.autoClear = false; this.blit(this.add, this.accum); r.autoClear = true;
    }
    const look = {...defaultLook, ...shot.look?.(t)};
    let src = this.accum;
    this.mips.forEach((m, i) => {
      this.down.uniforms.t.value = src.texture; this.down.uniforms.px.value.set(1 / src.width, 1 / src.height);
      this.down.uniforms.th.value = i === 0 ? look.bloomThreshold : 0; this.blit(this.down, m); src = m;
    });
    for (let i = this.mips.length - 2; i >= 0; i--) {
      const from = i === this.mips.length - 2 ? this.mips[i + 1] : this.ups[i + 1];
      this.up.uniforms.t.value = from.texture; this.up.uniforms.b.value = this.mips[i].texture;
      this.up.uniforms.px.value.set(1 / from.width, 1 / from.height); this.blit(this.up, this.ups[i]);
    }
    const g = this.grade.uniforms;
    g.t.value = this.accum.texture; g.b.value = this.ups[0].texture; g.seed.value = frame % 97;
    for (const k of ['exposure', 'bloom', 'vignette', 'grain', 'saturation', 'fade', 'aberration'] as const) g[k].value = look[k];
    g.tint.value.set(...look.tint);
    this.blit(this.grade, null);
  }
}

/** Preview quality comes from input props: {"samples": 2, "scale3d": 0.5}. */
const quality = () => {
  const p = getInputProps() as {samples?: number; scale3d?: number};
  return {samples: p.samples ?? 12, scale: p.scale3d ?? 1};
};

export function Stage3D<P>({shot, props, offset = 0}: {shot: ShotFactory<P>; props: P; offset?: number}) {
  const frame = useCurrentFrame();
  const {width, height, fps} = useVideoConfig();
  const {delayRender, continueRender, cancelRender} = useDelayRender();
  const canvas = useRef<HTMLCanvasElement>(null);
  const live = useRef<{film: Film; shot: Shot; gl: THREE.WebGLRenderer} | null>(null);
  const [ready, setReady] = useState(false);
  const [q] = useState(quality);

  useLayoutEffect(() => {
    const handle = delayRender('Building 3D scene');
    let dead = false;
    fontsReady().then(() => {
      if (dead) return;
      const w = Math.round(width * q.scale), h = Math.round(height * q.scale);
      const gl = new THREE.WebGLRenderer({canvas: canvas.current!, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance'});
      gl.setPixelRatio(1); gl.setSize(w, h, false);
      gl.outputColorSpace = THREE.LinearSRGBColorSpace; gl.toneMapping = THREE.NoToneMapping;
      gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap;
      live.current = {gl, film: new Film(gl, w, h), shot: shot({renderer: gl, width: w, height: h, fps}, props)};
      setReady(true); continueRender(handle);
    }).catch(cancelRender);
    return () => { dead = true; live.current?.gl.dispose(); live.current = null; continueRender(handle); };
    // The scene is built once; props are static for a render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const draw = useCallback(() => {
    const l = live.current; if (!l) return;
    l.film.render(l.shot, frame / fps + offset, fps, frame, q.samples);
    l.gl.getContext().finish();
  }, [frame, fps, offset, q]);
  // Drawing blocks the tab, so hold the screenshot until the browser has painted the text on top.
  useLayoutEffect(() => {
    if (!ready) return;
    const handle = delayRender(`Painting frame ${frame}`);
    draw();
    let raf = requestAnimationFrame(() => { raf = requestAnimationFrame(() => { raf = requestAnimationFrame(() => continueRender(handle)); }); });
    return () => { cancelAnimationFrame(raf); continueRender(handle); };
  }, [ready, draw, frame, delayRender, continueRender]);

  return <canvas ref={canvas} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />;
}
