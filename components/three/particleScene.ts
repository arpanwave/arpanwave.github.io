import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";

import { braces, browser, containers, database, globe, GLOBE_RADIUS } from "./shapes";

const NIGHT = "#060814";
/** How long a ripple lasts, in seconds. */
const RIPPLE = 1.7;
/** Brightness per step: tightly packed shapes need less. */
const GAIN = [1.15, 0.72, 0.5, 0.7, 0.8];
const { clamp, lerp, smoothstep } = THREE.MathUtils;

export type ParticleScene = {
  /** 0 is the globe, 1 to 4 are the skill shapes. */
  setProgress(p: number): void;
  setPointer(x: number, y: number): void;
  send(): void;
  setRunning(on: boolean): void;
  dispose(): void;
};

const POINT_VERTEX = /* glsl */ `
  attribute vec4 s1, s2, s3, s4;
  attribute vec4 seed;
  uniform vec4 uMixA;      // weight of each step: 0>1, 1>2, 2>3, 3>4
  uniform float uTime, uSize, uIntro, uSpin, uScatter, uGlobe;
  uniform vec2 uMouse;
  uniform float uMouseOn;
  uniform vec4 uWave;      // origin and age of the last ripple
  uniform float uWavePower;
  varying float vLight;
  varying float vHot;

  mat2 rot(float a) { float s = sin(a), c = cos(a); return mat2(c, -s, s, c); }

  // Each particle leaves and lands at its own moment.
  float own(float m) { return smoothstep(0.0, 1.0, clamp(m * 1.7 - seed.x * 0.7, 0.0, 1.0)); }

  void main() {
    vec4 g = vec4(position, seed.w);
    g.xz = rot(uSpin) * g.xz;

    vec4 p = mix(g, s1, own(uMixA.x));
    p = mix(p, s2, own(uMixA.y));
    p = mix(p, s3, own(uMixA.z));
    p = mix(p, s4, own(uMixA.w));

    // Between two shapes the cloud swirls outward.
    vec3 dir = normalize(seed.xyz - 0.5 + 1e-4);
    vec3 pos = p.xyz;
    pos += dir * uScatter * (0.35 + seed.y * 1.5);
    pos.xz = rot(uScatter * (seed.z - 0.5) * 1.6) * pos.xz;
    pos += 0.018 * vec3(sin(uTime * 1.1 + seed.x * 40.0), cos(uTime * 0.9 + seed.y * 40.0), sin(uTime + seed.z * 40.0));

    // On load, everything gathers from far away.
    float arrive = clamp(uIntro * 1.6 - seed.y * 0.6, 0.0, 1.0);
    arrive = 1.0 - pow(1.0 - arrive, 4.0);
    pos = mix(dir * (6.0 + seed.x * 7.0), pos, arrive);

    // A ripple runs out from the place where a request starts.
    float d = distance(pos, uWave.xyz);
    float ring = exp(-pow((d - uWave.w * 3.1) * 3.4, 2.0)) * max(0.0, 1.0 - uWave.w * 0.62) * uWavePower;
    pos += normalize(pos + 1e-4) * ring * 0.16;
    vHot = ring * 0.5;

    vec4 mv = modelViewMatrix * vec4(pos, 1.0);

    // The pointer parts the particles.
    vec2 away = mv.xy - uMouse;
    float near = exp(-dot(away, away) * 2.6) * uMouseOn;
    mv.xy += normalize(away + 1e-4) * near * 0.42;

    // The far side of the globe stays dim, so it reads as solid.
    float centre = (modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0)).z;
    float front = smoothstep(-0.5, 0.9, mv.z - centre);
    float depth = mix(mix(0.55, 1.0, smoothstep(-2.0, 1.6, mv.z - centre)), mix(0.07, 1.0, front), uGlobe);

    float twinkle = 0.82 + 0.18 * sin(uTime * (1.0 + seed.z * 2.5) + seed.x * 60.0);
    vLight = (p.w * twinkle * depth + near * 0.25 + uScatter * 0.12) * arrive;
    gl_PointSize = uSize * (0.72 + seed.z * 0.6 + ring * 0.9) / -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

const POINT_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform float uGain;
  varying float vLight;
  varying float vHot;
  void main() {
    float r = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.12, r);
    if (a < 0.01) discard;
    vec3 c = mix(uColor, vec3(1.0), clamp(vLight * 0.16 + vHot, 0.0, 0.85));
    gl_FragColor = vec4(c * (vLight + vHot * 0.6) * uGain, a);
  }
`;

export function createParticleScene(canvas: HTMLCanvasElement, colors: string[], still: boolean): ParticleScene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, coarse ? 1.5 : 1.75));

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(NIGHT);
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 60);
  const root = new THREE.Group();
  scene.add(root);

  /* --------------------------------------------------------------- particles */

  const count = coarse ? 15000 : 30000;
  const start = globe(count);
  const seed = new Float32Array(count * 4);
  const first = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    first.set(start.subarray(i * 4, i * 4 + 3), i * 3);
    seed.set([Math.random(), Math.random(), Math.random(), start[i * 4 + 3]], i * 4);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(first, 3));
  geometry.setAttribute("seed", new THREE.BufferAttribute(seed, 4));
  [browser, braces, database, containers].forEach((shape, i) =>
    geometry.setAttribute(`s${i + 1}`, new THREE.BufferAttribute(shape(count), 4)),
  );

  const uniforms = {
    uMixA: { value: new THREE.Vector4() },
    uTime: { value: 0 },
    uSize: { value: 1 },
    uIntro: { value: still ? 1 : 0 },
    uSpin: { value: 0.6 },
    uScatter: { value: 0 },
    uGlobe: { value: 1 },
    uMouse: { value: new THREE.Vector2(99, 99) },
    uMouseOn: { value: 0 },
    uWave: { value: new THREE.Vector4(0, 0, 0, 9) },
    uWavePower: { value: 0.8 },
    uGain: { value: 1 },
    uColor: { value: new THREE.Color(colors[0]) },
  };
  const points = new THREE.Points(
    geometry,
    new THREE.ShaderMaterial({
      uniforms,
      vertexShader: POINT_VERTEX,
      fragmentShader: POINT_FRAGMENT,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  points.frustumCulled = false;
  root.add(points);

  /* ------------------------------------------------------------------- stars */

  const starPos = new Float32Array((coarse ? 250 : 600) * 3);
  for (let i = 0; i < starPos.length; i += 3) {
    starPos[i] = (Math.random() - 0.5) * 34;
    starPos[i + 1] = (Math.random() - 0.5) * 22;
    starPos[i + 2] = -4 - Math.random() * 16;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
  const stars = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({ color: "#9db2ee", size: 0.045, transparent: true, opacity: 0.6, depthWrite: false }),
  );
  scene.add(stars);

  /* --------------------------------------------------------------- rendering */

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.36, 0.6, 0.3);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  const palette = [colors[0], ...colors].map((c) => new THREE.Color(c));
  let target = 0;
  let progress = 0;
  let px = 0;
  let py = 0;
  let sx = 0;
  let sy = 0;
  let pointerOn = 0;
  let time = 0;
  let raf = 0;
  let last = 0;
  let running = false;
  let narrow = false;

  function resize() {
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    narrow = w / h < 1;
    renderer.setSize(w, h, false);
    composer.setPixelRatio(renderer.getPixelRatio());
    composer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    uniforms.uSize.value = h * renderer.getPixelRatio() * (narrow ? 0.05 : 0.057);
    if (!raf) frame(performance.now(), true);
  }

  function update(dt: number) {
    const ease = (rate: number) => (still ? 1 : 1 - Math.exp(-dt * rate));
    // Hold each shape while its text is on screen; change between them.
    const whole = Math.floor(target);
    const held = whole + smoothstep(target - whole, 0.16, 0.84);
    progress = still ? Math.round(target) : lerp(progress, held, ease(5));
    sx = lerp(sx, px, ease(4));
    sy = lerp(sy, py, ease(4));

    const step = Math.min(3, Math.floor(progress));
    const part = clamp(progress - step, 0, 1);
    const away = clamp(progress, 0, 1);

    uniforms.uTime.value = time;
    uniforms.uIntro.value = Math.min(1, uniforms.uIntro.value + dt / 2.6);
    uniforms.uSpin.value += still ? 0 : dt * 0.13;
    uniforms.uMixA.value.set(...([0, 1, 2, 3].map((i) => clamp(progress - i, 0, 1)) as [number, number, number, number]));
    uniforms.uScatter.value = Math.sin(part * Math.PI) * 0.95;
    uniforms.uGlobe.value = 1 - away;
    uniforms.uColor.value.copy(palette[step]).lerp(palette[step + 1], smoothstep(part, 0.25, 0.75));
    uniforms.uGain.value = lerp(GAIN[step], GAIN[step + 1], part);
    uniforms.uWave.value.w += dt;
    pointerOn = lerp(pointerOn, px || py ? 1 : 0, ease(3));
    uniforms.uMouseOn.value = pointerOn;

    // Globe leans like a planet; the other shapes face the reader and sway.
    const sway = still ? 0 : Math.sin(time * 0.45);
    root.rotation.set(
      lerp(0.24, 0.16, away) + sy * 0.12,
      lerp(0, -0.42, away) + away * sway * 0.2 + sx * 0.22,
      lerp(-0.16, 0, away),
    );
    if (progress > 2.2) root.rotation.x += smoothstep(progress, 2.2, 3) * 0.2;
    if (progress > 3.2) root.rotation.y += smoothstep(progress, 3.2, 4) * -0.15;

    camera.position.set(0, 0, narrow ? 17.5 : 13.2);
    if (narrow) root.position.set(0, 2.1, 0);
    else root.position.set(clamp(camera.aspect, 1, 2.1) * lerp(1.5, 1.38, away), 0, 0);
    root.position.y += still ? 0 : Math.sin(time * 0.6) * 0.06;
    root.scale.setScalar(narrow ? 0.84 : lerp(0.98, 1, away));

    stars.rotation.y = sx * 0.02;
    stars.position.y = progress * 0.5;

    // Pointer position on the plane the shape sits in
    const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
    uniforms.uMouse.value.set(sx * halfH * camera.aspect, -sy * halfH);
  }

  function frame(now: number, once = false) {
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016;
    last = now;
    if (!still) time += dt;
    update(dt);
    composer.render();
    raf = 0;
    if (!once && running && (!still || uniforms.uWave.value.w < RIPPLE)) raf = requestAnimationFrame((n) => frame(n));
  }
  function wake() {
    if (running && !raf) {
      last = 0;
      raf = requestAnimationFrame((n) => frame(n));
    }
  }

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);

  return {
    setProgress(p) {
      target = clamp(p, 0, 4);
      wake();
    },
    setPointer(x, y) {
      if (still) return;
      px = x;
      py = y;
    },
    send() {
      // A ripple of light from the side of the globe that faces the reader
      uniforms.uWave.value.set(-0.5, 0.35, GLOBE_RADIUS * 0.95, 0);
      wake();
    },
    setRunning(on) {
      running = on;
      if (on) wake();
      else {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    },
    dispose() {
      running = false;
      cancelAnimationFrame(raf);
      observer.disconnect();
      geometry.dispose();
      points.material.dispose();
      starGeo.dispose();
      stars.material.dispose();
      bloom.dispose();
      composer.dispose();
      renderer.dispose();
    },
  };
}
