"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { feature } from "topojson-client";
import { geoCentroid, geoEquirectangular, geoPath } from "d3-geo";
import type { Feature, FeatureCollection, Geometry } from "geojson";
import type { GeometryCollection } from "topojson-specification";
import { ISO_TO_NUM, loadTopo } from "@/components/public/geo";

/** Ideation 2 hero: a dotted-land globe drawn with three.js (Bequant-style, light theme).
 *  Land is sampled from the site's own world geometry (geo.ts) onto an even Fibonacci grid of
 *  dots; the assessed countries' dots are drawn in GRA blue and pulse, with lime rings at their
 *  centres and energy arcs running between them. No country names or scores: the hero stays
 *  index-wide (CLAUDE.md). Decorative (aria-hidden): drag turns it, nothing depends on it.
 *  Motion: GSAP intro (dots rise in, the globe turns into place), slow auto-rotation, pointer
 *  tilt, and a scroll-scrubbed recede. Reduced motion: one still frame, redrawn only on resize
 *  or drag. Rendering pauses while the hero is off screen or the tab is hidden. */

const NAVY = new THREE.Color("#021f53");
const BLUE = new THREE.Color("#0069b3");
const SKY = new THREE.Color("#00bcf3");
const LIME = new THREE.Color("#95c11f");

const toVec = (lon: number, lat: number, r = 1) => {
  const p = (lat * Math.PI) / 180, l = (lon * Math.PI) / 180;
  return new THREE.Vector3(r * Math.cos(p) * Math.sin(l), r * Math.sin(p), r * Math.cos(p) * Math.cos(l));
};

const dotsVert = /* glsl */ `
  attribute float aSeed;
  attribute float aHi;
  uniform float uTime, uReveal, uSize, uDpr;
  varying float vAlpha, vHi;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vec3 n = normalize(world.xyz);
    float facing = dot(n, normalize(cameraPosition - world.xyz));
    float shown = smoothstep(aSeed * 0.75, aSeed * 0.75 + 0.25, uReveal);
    vAlpha = mix(0.07, 1.0, smoothstep(-0.05, 0.45, facing)) * shown;
    vHi = aHi;
    vec4 mv = viewMatrix * world;
    float pulse = aHi * (0.5 + 0.5 * sin(uTime * 2.2 + aSeed * 18.0));
    gl_PointSize = uSize * uDpr * (1.0 + aHi * 0.3 + pulse * 0.3) / -mv.z;
    gl_Position = projectionMatrix * mv;
  }`;
const dotsFrag = /* glsl */ `
  uniform vec3 uBase, uHi;
  varying float vAlpha, vHi;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float a = smoothstep(0.5, 0.32, d) * vAlpha * mix(0.72, 1.0, vHi);
    gl_FragColor = vec4(mix(uBase, uHi, vHi), a);
  }`;

const rimVert = /* glsl */ `
  varying vec3 vN; varying vec3 vV;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vN = normalize(mat3(modelMatrix) * normal);
    vV = normalize(cameraPosition - world.xyz);
    gl_Position = projectionMatrix * viewMatrix * world;
  }`;
const rimFrag = /* glsl */ `
  uniform vec3 uColor; uniform float uReveal;
  varying vec3 vN; varying vec3 vV;
  void main() {
    float f = 1.0 - max(dot(vN, vV), 0.0);
    float a = (pow(f, 3.0) * 0.42 + 0.035) * uReveal;
    gl_FragColor = vec4(uColor, a);
  }`;

const arcVert = /* glsl */ `
  varying float vT;
  void main() { vT = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const arcFrag = /* glsl */ `
  uniform float uTime, uDraw, uOffset; uniform vec3 uA, uB;
  varying float vT;
  void main() {
    if (vT > uDraw) discard;
    float head = fract(uTime * 0.22 + uOffset);
    float trail = smoothstep(head - 0.32, head, vT) * step(vT, head);
    float a = 0.16 + trail * 0.84;
    gl_FragColor = vec4(mix(uA, uB, trail), a);
  }`;

type Props = { isoCodes: string[]; className?: string };

export function DotGlobe({ isoCodes, className = "" }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const codes = isoCodes.join(",");

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    gsap.registerPlugin(ScrollTrigger);
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
    } catch {
      el.dataset.fallback = ""; // no WebGL: the hero simply has no globe
      return;
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    renderer.setPixelRatio(dpr);
    renderer.setClearColor(0x000000, 0);
    el.appendChild(renderer.domElement);
    renderer.domElement.setAttribute("aria-hidden", "true");

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    camera.position.set(0, 0, 3.75);
    const tilt = new THREE.Group(); // pointer tilt + latitude
    const spin = new THREE.Group(); // longitude (auto-rotation and drag)
    tilt.add(spin);
    scene.add(tilt);

    const uniforms = {
      uTime: { value: 0 }, uReveal: { value: reduce ? 1 : 0 }, uSize: { value: 7.5 }, uDpr: { value: dpr },
      uBase: { value: NAVY }, uHi: { value: BLUE },
    };
    const rimU = { uColor: { value: SKY }, uReveal: { value: reduce ? 1 : 0 } };
    const arcs: THREE.ShaderMaterial[] = [];
    const disposables: { dispose(): void }[] = [];

    // the soft sphere and its sky-blue rim
    const sphereGeo = new THREE.SphereGeometry(0.995, 64, 48);
    const rimMat = new THREE.ShaderMaterial({ vertexShader: rimVert, fragmentShader: rimFrag, uniforms: rimU, transparent: true, depthWrite: false });
    spin.add(new THREE.Mesh(sphereGeo, rimMat));
    disposables.push(sphereGeo, rimMat);

    // two schematic orbit rings around the globe, each with a travelling satellite
    const orbits: { ring: THREE.Group; sat: THREE.Mesh; speed: number; r: number }[] = [];
    for (const [r, tx, tz, speed] of [[1.22, 1.15, 0.2, 0.35], [1.38, 1.38, -0.5, -0.22]] as const) {
      const ring = new THREE.Group();
      const pts = Array.from({ length: 181 }, (_, i) => { const a = (i / 180) * Math.PI * 2; return new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r); });
      const g = new THREE.BufferGeometry().setFromPoints(pts);
      const m = new THREE.LineDashedMaterial({ color: NAVY, transparent: true, opacity: 0.16, dashSize: 0.02, gapSize: 0.03 });
      const line = new THREE.Line(g, m);
      line.computeLineDistances();
      const sg = new THREE.SphereGeometry(0.018, 12, 12), sm = new THREE.MeshBasicMaterial({ color: r > 1.3 ? BLUE : LIME, transparent: true, opacity: 0.9 });
      const sat = new THREE.Mesh(sg, sm);
      ring.add(line, sat);
      ring.rotation.set(tx, 0, tz);
      ring.scale.setScalar(reduce ? 1 : 0.6);
      (ring.userData as { mats: THREE.Material[] }).mats = [m, sm];
      tilt.add(ring);
      orbits.push({ ring, sat, speed, r });
      disposables.push(g, m, sg, sm);
    }

    let disposed = false, running = false, raf = 0, last = performance.now();
    let size = { w: 1, h: 1 };
    const render = () => renderer.render(scene, camera);
    const resize = () => {
      const w = el.clientWidth, h = el.clientHeight;
      if (!w || !h) return;
      size = { w, h };
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      uniforms.uSize.value = Math.max(4.8, Math.min(8.4, (Math.min(w, h) / 760) * 8.4));
      render();
    };

    // drag to turn, with inertia
    let vel = reduce ? 0 : 0.06, dragging = false, lastX = 0, lastY = 0, tiltTarget = 0;
    const onDown = (e: PointerEvent) => { dragging = true; lastX = e.clientX; lastY = e.clientY; renderer.domElement.setPointerCapture(e.pointerId); el.dataset.drag = ""; };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX, dy = e.clientY - lastY;
      lastX = e.clientX; lastY = e.clientY;
      spin.rotation.y += dx * 0.005;
      tiltTarget = Math.max(-0.5, Math.min(0.5, tiltTarget + dy * 0.003));
      vel = dx * 0.3;
      if (reduce) { tilt.rotation.x = baseLat + tiltTarget; render(); }
    };
    const onUp = () => { dragging = false; delete el.dataset.drag; if (reduce) vel = 0; };
    renderer.domElement.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);

    // pointer tilt over the hero (fine pointers only)
    const fine = matchMedia("(hover: hover) and (pointer: fine)").matches && !reduce;
    const hero = el.closest("section") ?? el;
    let px = 0, py = 0;
    const onHover = (e: PointerEvent) => {
      const r = hero.getBoundingClientRect();
      px = (e.clientX - r.left) / r.width - 0.5; py = (e.clientY - r.top) / r.height - 0.5;
    };
    if (fine) hero.addEventListener("pointermove", onHover as EventListener);

    let baseLat = 0.18;
    const cam = { intro: reduce ? 0 : 1.45, scroll: 0 };
    const frame = (t: number) => {
      raf = 0;
      if (!running || disposed) return;
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      uniforms.uTime.value += dt;
      for (const a of arcs) a.uniforms.uTime.value = uniforms.uTime.value;
      if (!dragging) { vel += (0.06 - vel) * Math.min(1, dt * 1.6); spin.rotation.y += vel * dt; }
      tilt.rotation.x += (baseLat + tiltTarget + py * 0.12 - tilt.rotation.x) * Math.min(1, dt * 3);
      tilt.rotation.z += (-px * 0.08 - tilt.rotation.z) * Math.min(1, dt * 3);
      for (const o of orbits) {
        const a = uniforms.uTime.value * o.speed;
        o.sat.position.set(Math.cos(a) * o.r, 0, Math.sin(a) * o.r);
      }
      camera.position.z = 3.75 + cam.intro + cam.scroll;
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

    const ctx = gsap.context(() => {});

    // build the dots from the world geometry
    loadTopo("110m").then((topo) => {
      if (disposed) return;
      const fc = feature(topo, topo.objects.countries as GeometryCollection) as unknown as FeatureCollection<Geometry, { name?: string }>;
      const wanted = new Set(codes.split(",").filter(Boolean).map((c) => ISO_TO_NUM[c]).filter(Boolean));
      const hi = fc.features.filter((f) => wanted.has(String(f.id)));

      // land mask: all land in one channel, the assessed countries in another
      const W = 1440, H = 720;
      const cv = document.createElement("canvas");
      cv.width = W; cv.height = H;
      const g = cv.getContext("2d", { willReadFrequently: true })!;
      const proj = geoEquirectangular().scale(W / (2 * Math.PI)).translate([W / 2, H / 2]);
      const path = geoPath(proj, g);
      g.fillStyle = "#00ff00"; g.beginPath(); path(fc); g.fill();
      g.fillStyle = "#ff0000"; g.beginPath(); for (const f of hi) path(f as Feature); g.fill();
      const px = g.getImageData(0, 0, W, H).data;

      const N = window.innerWidth < 640 ? 26000 : 42000;
      const pos: number[] = [], seed: number[] = [], hiA: number[] = [];
      const golden = Math.PI * (3 - Math.sqrt(5));
      for (let i = 0; i < N; i++) {
        const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = golden * i;
        const lat = (Math.asin(y) * 180) / Math.PI;
        const lon = ((((Math.atan2(r * Math.sin(th), r * Math.cos(th)) * 180) / Math.PI) + 540) % 360) - 180;
        const x = Math.min(W - 1, Math.floor(((lon + 180) / 360) * W)), yy = Math.min(H - 1, Math.floor(((90 - lat) / 180) * H));
        const k = (yy * W + x) * 4;
        const isHi = px[k] > 128, isLand = isHi || px[k + 1] > 128;
        if (!isLand) continue;
        const v = toVec(lon, lat);
        pos.push(v.x, v.y, v.z);
        seed.push(Math.random());
        hiA.push(isHi ? 1 : 0);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      geo.setAttribute("aSeed", new THREE.Float32BufferAttribute(seed, 1));
      geo.setAttribute("aHi", new THREE.Float32BufferAttribute(hiA, 1));
      const mat = new THREE.ShaderMaterial({ vertexShader: dotsVert, fragmentShader: dotsFrag, uniforms, transparent: true, depthWrite: false });
      spin.add(new THREE.Points(geo, mat));
      disposables.push(geo, mat);

      // centroids: rings at each assessed country, arcs between neighbours in turn
      const cents = hi.map((f) => geoCentroid(f as Feature));
      const rings: THREE.Mesh[] = [];
      for (const [lon, lat] of cents) {
        const rg = new THREE.RingGeometry(0.018, 0.022, 48), rm = new THREE.MeshBasicMaterial({ color: LIME, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
        const ring = new THREE.Mesh(rg, rm);
        const p = toVec(lon, lat, 1.004);
        ring.position.copy(p);
        ring.lookAt(p.clone().multiplyScalar(2));
        spin.add(ring);
        rings.push(ring);
        disposables.push(rg, rm);
      }
      cents.forEach((a, i) => {
        if (cents.length < 2) return;
        const b = cents[(i + 1) % cents.length];
        if (cents.length === 2 && i === 1) return;
        const A = toVec(a[0], a[1]), B = toVec(b[0], b[1]);
        const lift = 1 + Math.max(0.12, A.distanceTo(B) * 0.45);
        const mid = A.clone().add(B).normalize().multiplyScalar(lift);
        const curve = new THREE.QuadraticBezierCurve3(A, mid, B);
        const tg = new THREE.TubeGeometry(curve, 96, 0.0045, 6, false);
        const tm = new THREE.ShaderMaterial({
          vertexShader: arcVert, fragmentShader: arcFrag, transparent: true, depthWrite: false,
          uniforms: { uTime: { value: 0 }, uDraw: { value: reduce ? 1 : 0 }, uOffset: { value: i / cents.length }, uA: { value: BLUE }, uB: { value: SKY } },
        });
        spin.add(new THREE.Mesh(tg, tm));
        arcs.push(tm);
        disposables.push(tg, tm);
      });

      // face the assessed countries (or Asia if none)
      const meanLon = cents.length ? cents.reduce((t, c) => t + c[0], 0) / cents.length : 100;
      const meanLat = cents.length ? cents.reduce((t, c) => t + c[1], 0) / cents.length : 10;
      const target = (-meanLon * Math.PI) / 180 - 0.35; // a touch west, so they turn into view
      baseLat = Math.max(-0.4, Math.min(0.5, (meanLat * Math.PI) / 180));
      // phones and tablets show only the globe's upper half: tip it forward so they sit in view
      if (window.innerWidth < 1024) baseLat += 0.5;
      tilt.rotation.x = baseLat;

      if (reduce) {
        spin.rotation.y = target + 0.35;
        for (const r of rings) (r.material as THREE.MeshBasicMaterial).opacity = 0.9;
        render();
        return;
      }

      ctx.add(() => {
        spin.rotation.y = target - 1.4;
        const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
        tl.to(uniforms.uReveal, { value: 1, duration: 2.6, ease: "power2.out" }, 0)
          .to(rimU.uReveal, { value: 1, duration: 1.6 }, 0)
          .to(spin.rotation, { y: target, duration: 3.2, ease: "power3.out" }, 0)
          .to(cam, { intro: 0, duration: 2.8 }, 0)
          .to(orbits.map((o) => o.ring.scale), { x: 1, y: 1, z: 1, duration: 2.4, stagger: 0.2 }, 0.4)
          .to(arcs.map((a) => a.uniforms.uDraw), { value: 1, duration: 1.6, stagger: 0.25, ease: "power2.inOut" }, 1.4)
          .to(rings.map((r) => r.material), { opacity: 0.95, duration: 0.8, stagger: 0.15 }, 1.6);
        // the rings breathe
        rings.forEach((r, i) => gsap.to(r.scale, { x: 1.6, y: 1.6, duration: 1.8, repeat: -1, yoyo: true, ease: "sine.inOut", delay: 2 + i * 0.4 }));
        // scroll: the globe recedes and turns as the page leaves the hero
        gsap.to(cam, { scroll: 0.85, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.8 } });
        gsap.to(el, { opacity: 0.25, yPercent: 10, ease: "none", scrollTrigger: { trigger: hero, start: "35% top", end: "bottom top", scrub: 0.8 } });
      });
      start();
    });
    if (!reduce) start();

    return () => {
      disposed = true;
      stop();
      ctx.revert();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      renderer.domElement.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      if (fine) hero.removeEventListener("pointermove", onHover as EventListener);
      for (const d of disposables) d.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [codes]);

  return <div ref={host} aria-hidden className={`i2-globe ${className}`} />;
}
