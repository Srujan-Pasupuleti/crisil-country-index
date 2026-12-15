"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/** Ideation 2 hero, version 2 (user request 2026-12-15, after a topographic-landscape reference):
 *  instead of the globe, a gently elevated 3D land drawn only as contour lines, with a few wind
 *  turbines standing on it, blades turning. three.js, decorative (aria-hidden).
 *  - the land: a height field (soft hills plus fine noise, peaks kept low), built once on the CPU;
 *    the contour lines come from the height in the fragment shader and creep slowly, so the
 *    topography moves; every fifth line is stronger; a few lines glow under a slow sweep of light
 *  - hills hide what is behind them (a depth-only copy of the land is drawn first)
 *  - the land fades out to the sides and into the distance
 *  - no country, no marker: the hero stays index-wide
 *  Motion: GSAP intro (the land rises, the lines draw in, the turbines grow), a slight pointer
 *  parallax, the camera lifts as the page scrolls. Reduced motion: one still frame. Paused off
 *  screen and when the tab is hidden. */

// small deterministic 2D value noise + fbm (the same field gives the turbines their footing)
const hash = (x: number, y: number) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const smooth = (t: number) => t * t * (3 - 2 * t);
function vnoise(x: number, y: number) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  const u = smooth(xf), v = smooth(yf);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x: number, y: number) {
  let s = 0, amp = 0.5, f = 1;
  for (let i = 0; i < 5; i++) { s += amp * vnoise(x * f, y * f); f *= 2.03; amp *= 0.5; }
  return s;
}
const hill = (x: number, z: number, cx: number, cz: number, r: number, h: number) => h * Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / (r * r));
/** land height at (x, z): two broad hills and a ridge, roughened by noise; peaks stay low */
function heightAt(x: number, z: number) {
  return hill(x, z, -1.8, -1.6, 1.9, 1.0) + hill(x, z, 3.2, -2.4, 2.1, 0.72) + hill(x, z, 6.2, 0.2, 1.5, 0.42)
    + hill(x, z, -6.0, -0.4, 1.8, 0.45) + hill(x, z, 0.6, 2.2, 1.4, 0.35) + hill(x, z, -4.2, 2.6, 1.2, 0.3) + fbm(x * 0.38 + 3.1, z * 0.38 - 1.7) * 0.85;
}

const landVert = /* glsl */ `
  uniform float uRise;
  varying float vH; varying vec3 vW;
  void main() {
    vec3 p = position; p.y *= uRise;
    vH = position.y;
    vec4 w = modelMatrix * vec4(p, 1.0);
    vW = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }`;
const landFrag = /* glsl */ `
  uniform float uTime, uReveal; uniform vec3 uLine; uniform vec2 uHalf;
  varying float vH; varying vec3 vW;
  void main() {
    float lv = vH * 26.0 - uTime * 0.18;               // levels creep slowly: the land "breathes"
    float d = abs(fract(lv) - 0.5);
    float w = fwidth(lv);
    float line = smoothstep(0.5 - w * 1.2, 0.5, d);
    float isIndex = 1.0 - step(0.5, abs(mod(floor(lv + 0.5), 5.0)));
    // glow: every tenth level, lit by a slow band of light crossing the land
    float dl = 0.5 - d;
    float halo = exp(-pow(dl / max(w * 4.0, 1e-4), 2.0));
    float glowLv = 1.0 - step(0.5, abs(mod(floor(lv + 0.5), 10.0)));
    float sweep = pow(0.5 + 0.5 * sin(vW.x * 0.55 + vW.z * 0.25 - uTime * 0.7), 6.0);
    float g = glowLv * halo * sweep * 0.35;
    // fade to the sides and into the distance
    float side = 1.0 - smoothstep(uHalf.x * 0.55, uHalf.x * 0.98, abs(vW.x));
    float far = smoothstep(-uHalf.y, -uHalf.y * 0.35, vW.z);
    float near = 1.0 - smoothstep(uHalf.y * 0.7, uHalf.y, vW.z);
    float fade = side * far * near * uReveal;
    float a = (line * mix(0.2, 0.42, isIndex) + g) * fade;
    gl_FragColor = vec4(uLine, clamp(a, 0.0, 1.0));
  }`;

/** a wind turbine standing on +y, rotor facing +z (towards the camera) */
function makeTurbine(H: number, mats: { body: THREE.Material; blade: THREE.Material }, keep: <T extends { dispose(): void }>(x: T) => T) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(keep(new THREE.CylinderGeometry(H * 0.012, H * 0.026, H, 8).translate(0, H / 2, 0)), mats.body));
  const nacelle = new THREE.Mesh(keep(new THREE.BoxGeometry(H * 0.05, H * 0.05, H * 0.13)), mats.body);
  nacelle.position.set(0, H, -H * 0.03);
  g.add(nacelle);
  const rotor = new THREE.Group();
  rotor.position.set(0, H, H * 0.045);
  rotor.add(new THREE.Mesh(keep(new THREE.SphereGeometry(H * 0.03, 10, 10)), mats.body));
  const blade = keep(new THREE.BoxGeometry(H * 0.028, H * 0.5, H * 0.006).translate(0, H * 0.25, 0));
  for (let k = 0; k < 3; k++) { const b = new THREE.Mesh(blade, mats.blade); b.rotation.z = (k * Math.PI * 2) / 3; rotor.add(b); }
  g.add(rotor);
  return { g, rotor };
}

const W = 18, D = 11; // land size (x, z)

export function TopoTerrain({ className = "" }: { className?: string }) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    gsap.registerPlugin(ScrollTrigger);
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
    } catch {
      el.dataset.fallback = "";
      return;
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    renderer.setPixelRatio(dpr);
    renderer.setClearColor(0x000000, 0);
    el.appendChild(renderer.domElement);
    renderer.domElement.setAttribute("aria-hidden", "true");

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    const disposables: { dispose(): void }[] = [];
    const keep = <T extends { dispose(): void }>(x: T) => (disposables.push(x), x);

    // the land
    const segX = window.innerWidth < 640 ? 160 : 280, segZ = Math.round(segX * (D / W));
    const geo = keep(new THREE.PlaneGeometry(W, D, segX, segZ));
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) pos.setY(i, heightAt(pos.getX(i), pos.getZ(i)));
    pos.needsUpdate = true;
    const landU = { uTime: { value: 0 }, uReveal: { value: reduce ? 1 : 0 }, uRise: { value: reduce ? 1 : 0.15 }, uLine: { value: new THREE.Color("#ffffff") }, uHalf: { value: new THREE.Vector2(W / 2, D / 2) } };
    // depth-only copy first, so hills hide the lines and turbines behind them
    const occ = new THREE.Mesh(geo, keep(new THREE.ShaderMaterial({ vertexShader: landVert, fragmentShader: "void main(){gl_FragColor=vec4(0.0);}", uniforms: landU, colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 })));
    occ.renderOrder = 0;
    const land = new THREE.Mesh(geo, keep(new THREE.ShaderMaterial({ vertexShader: landVert, fragmentShader: landFrag, uniforms: landU, transparent: true, depthWrite: false })));
    land.renderOrder = 1;
    scene.add(occ, land);

    // a few wind turbines, on gentle ground (fixed spots, nothing to do with any country)
    const mats = { body: keep(new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 })), blade: keep(new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95 })) };
    const spots: [number, number, number][] = [[-3.4, 0.6, 1], [-1.6, -1.8, 0.85], [1.5, 0.2, 1], [3.4, -2.5, 0.8], [5.0, -0.2, 0.9]];
    const turbines = spots.map(([x, z, s], i) => {
      const { g, rotor } = makeTurbine(0.42 * s, mats, keep);
      g.position.set(x, heightAt(x, z) - 0.01, z);
      g.rotation.y = (i % 2 ? 1 : -1) * 0.18;
      g.scale.setScalar(reduce ? 1 : 0.001);
      rotor.rotation.z = i * 0.7;
      scene.add(g);
      return { g, rotor, y: g.position.y, speed: 1.1 + (i % 3) * 0.35 };
    });

    let disposed = false, running = false, raf = 0, last = performance.now();
    const cam = { intro: reduce ? 0 : 1, scroll: 0 };
    let px = 0, sx = 0;
    const render = () => renderer.render(scene, camera);
    const place = () => {
      camera.position.set(sx * 0.6, 1.65 + cam.intro * 0.8 + cam.scroll * 1.2, 6.0 + cam.intro * 1.5);
      camera.lookAt(sx * 0.3, 0.7 + cam.scroll * 0.4, -1.2);
    };
    const resize = () => {
      const w = el.clientWidth, h = el.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      camera.aspect = w / h;
      // keep the land's width filling the view on narrow screens
      camera.fov = w / h < 1.6 ? 34 * (1.6 / (w / h)) ** 0.55 : 34;
      camera.updateProjectionMatrix();
      place();
      render();
    };
    const hero = el.closest("section") ?? el;
    const fine = matchMedia("(hover: hover) and (pointer: fine)").matches && !reduce;
    const onHover = (e: PointerEvent) => { const r = hero.getBoundingClientRect(); px = (e.clientX - r.left) / r.width - 0.5; };
    if (fine) hero.addEventListener("pointermove", onHover as EventListener);

    const frame = (t: number) => {
      raf = 0;
      if (!running || disposed) return;
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      landU.uTime.value += dt;
      for (const tb of turbines) tb.rotor.rotation.z -= tb.speed * dt;
      sx += (px - sx) * Math.min(1, dt * 2.5);
      for (const tb of turbines) tb.g.position.y = tb.y * landU.uRise.value;
      place();
      render();
      raf = requestAnimationFrame(frame);
    };
    const start = () => { if (reduce || running || disposed) return; running = true; last = performance.now(); raf = requestAnimationFrame(frame); };
    const stop = () => { running = false; cancelAnimationFrame(raf); raf = 0; };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();
    let visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !document.hidden) start(); else stop(); });
    io.observe(el);
    const onVis = () => (document.hidden || !visible ? stop() : start());
    document.addEventListener("visibilitychange", onVis);

    const ctx = gsap.context(() => {
      if (reduce) return;
      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
      tl.to(cam, { intro: 0, duration: 2.6 }, 0)
        .to(landU.uRise, { value: 1, duration: 2.4, ease: "power3.out" }, 0.1)
        .to(landU.uReveal, { value: 1, duration: 2, ease: "power2.out" }, 0.3)
        .to(turbines.map((tb) => tb.g.scale), { x: 1, y: 1, z: 1, duration: 1.2, stagger: { each: 0.12, from: "random" }, ease: "back.out(1.8)" }, 1.3);
      gsap.to(cam, { scroll: 1, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.8 } });
    });
    if (reduce) render(); else start();

    return () => {
      disposed = true;
      stop();
      ctx.revert();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      if (fine) hero.removeEventListener("pointermove", onHover as EventListener);
      for (const d of disposables) d.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={host} aria-hidden className={`i2-terrain ${className}`} />;
}
