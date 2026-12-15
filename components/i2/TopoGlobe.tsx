"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { feature } from "topojson-client";
import { geoEquirectangular, geoPath } from "d3-geo";
import type { FeatureCollection, Geometry } from "geojson";
import type { GeometryCollection } from "topojson-specification";
import { loadTopo } from "@/components/public/geo";

/** Ideation 2 hero globe, as a dome rising from the bottom of the hero (three.js, light theme).
 *  - moving topography: contour lines of a slowly drifting noise field drawn over the sphere
 *    (every fourth line stronger, like a weather chart), fading at the limb; on the dark panel
 *    every eighth line glows, lit by slow sweeping bands of light (after bequant.com)
 *  - faint dotted land from the site's own world geometry, so it still reads as the Earth
 *  - tiny wind turbines standing on the land, blades turning (renewable energy)
 *  - schematic marks: a dashed outline and side ticks around the dome
 *  No country is singled out: turbines sit on evenly spread land points, not on assessed
 *  countries (the hero stays index-wide). Decorative (aria-hidden); drag turns it.
 *  Motion: GSAP intro (dome rises, contours fade in, turbines grow), slow rotation, pointer
 *  tilt, scroll recede. Reduced motion: one still frame. Paused off screen / tab hidden. */

const NAVY = new THREE.Color("#021f53");
const BLUE = new THREE.Color("#0069b3");
const SKY = new THREE.Color("#00bcf3");

const toVec = (lon: number, lat: number, r = 1) => {
  const p = (lat * Math.PI) / 180, l = (lon * Math.PI) / 180;
  return new THREE.Vector3(r * Math.cos(p) * Math.sin(l), r * Math.sin(p), r * Math.cos(p) * Math.cos(l));
};

// 3D simplex noise (Ashima Arts / Stefan Gustavson, MIT)
const NOISE = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.0-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857; vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z); vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0; vec4 s1=floor(b1)*2.0+1.0; vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0); m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}`;

const surfVert = /* glsl */ `
  varying vec3 vPos; varying vec3 vN; varying vec3 vV;
  void main() {
    vPos = position;
    vec4 world = modelMatrix * vec4(position, 1.0);
    vN = normalize(mat3(modelMatrix) * normal);
    vV = normalize(cameraPosition - world.xyz);
    gl_Position = projectionMatrix * viewMatrix * world;
  }`;
const topoFrag = /* glsl */ `
  ${NOISE}
  uniform float uTime, uReveal, uGlow; uniform vec3 uLine, uIndex, uRim, uGlowCol;
  varying vec3 vPos; varying vec3 vN; varying vec3 vV;
  void main() {
    vec3 p = normalize(vPos);
    float t = uTime;
    float f = snoise(p * 1.7 + vec3(t * 0.045, t * 0.03, -t * 0.02)) * 0.65
            + snoise(p * 3.4 - vec3(t * 0.03, -t * 0.05, t * 0.04)) * 0.3;
    float lv = f * 8.0;
    float d = abs(fract(lv) - 0.5);           // 0.5 on a line … 0 between
    float w = fwidth(lv);
    float line = smoothstep(0.5 - w * 1.4, 0.5, d);
    float isIndex = 1.0 - step(0.5, abs(mod(floor(lv + 0.5), 4.0)));
    float facing = max(dot(vN, vV), 0.0);
    float fade = smoothstep(0.02, 0.45, facing);
    float a = line * mix(0.26, 0.62, isIndex) * fade * uReveal;
    float rim = pow(1.0 - facing, 3.0) * 0.5 * uReveal;
    vec3 c = mix(uLine, uIndex, isIndex);
    // glowing contours (after bequant.com's light streaks): every eighth level carries a soft
    // halo, lit by bands of light that sweep slowly across the globe
    float dl = 0.5 - d;                                   // 0 on a line
    float halo = exp(-pow(dl / max(w * 4.5, 1e-4), 2.0));
    float core = exp(-pow(dl / max(w * 1.1, 1e-4), 2.0));
    float glowLv = 1.0 - step(0.5, abs(mod(floor(lv + 0.5), 8.0)));
    float sweep = pow(0.5 + 0.5 * sin(dot(p, vec3(0.9, 0.35, 0.55)) * 5.0 - t * 0.9), 4.0);
    float g = glowLv * (halo * 0.55 + core * 0.9) * (0.25 + 0.75 * sweep) * fade * uReveal * uGlow;
    c = mix(c, uGlowCol, clamp(g, 0.0, 1.0));
    a = max(a, g);
    float A = clamp(a + rim, 0.0, 1.0);
    gl_FragColor = vec4(mix(uRim, c, a / max(A, 0.001)), A);
  }`;

const dotsVert = /* glsl */ `
  attribute float aSeed;
  uniform float uReveal, uSize, uDpr;
  varying float vAlpha;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    float facing = dot(normalize(world.xyz), normalize(cameraPosition - world.xyz));
    vAlpha = smoothstep(0.0, 0.4, facing) * smoothstep(aSeed * 0.7, aSeed * 0.7 + 0.3, uReveal);
    vec4 mv = viewMatrix * world;
    gl_PointSize = uSize * uDpr / -mv.z;
    gl_Position = projectionMatrix * mv;
  }`;
const dotsFrag = /* glsl */ `
  uniform vec3 uColor; uniform float uDotAlpha; varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    gl_FragColor = vec4(uColor, smoothstep(0.5, 0.3, d) * vAlpha * uDotAlpha);
  }`;

/** a tiny wind turbine, standing on +y, rotor facing +z; returns the group and its rotor */
function makeTurbine(geo: Record<string, THREE.BufferGeometry>, mats: { body: THREE.Material; blade: THREE.Material }) {
  const g = new THREE.Group();
  const tower = new THREE.Mesh(geo.tower, mats.body);
  const nacelle = new THREE.Mesh(geo.nacelle, mats.body);
  nacelle.position.set(0, H, -0.002);
  const rotor = new THREE.Group();
  rotor.position.set(0, H, 0.003);
  rotor.add(new THREE.Mesh(geo.hub, mats.body));
  for (let k = 0; k < 3; k++) {
    const b = new THREE.Mesh(geo.blade, mats.blade);
    b.rotation.z = (k * Math.PI * 2) / 3;
    rotor.add(b);
  }
  g.add(tower, nacelle, rotor);
  return { g, rotor };
}
const H = 0.055; // tower height (globe radius 1)
/** camera distance: the sphere's radius is then 0.424 of the canvas width (CSS places the dome
 *  from that: globals.css "hero", --dome) */
const Z = 4.4;

/** `dark`: drawn for the navy hero panel (2026-12-15): a deep-blue face, sky and lime contours,
 *  white dots and turbines. */
export function TopoGlobe({ className = "", dark = false }: { className?: string; dark?: boolean }) {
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
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    const tilt = new THREE.Group(), spin = new THREE.Group();
    tilt.add(spin);
    scene.add(tilt);
    const disposables: { dispose(): void }[] = [];
    const keep = <T extends { dispose(): void }>(x: T) => (disposables.push(x), x);

    // an opaque inner sphere in the page's tone hides the far side
    const occ = new THREE.Mesh(keep(new THREE.SphereGeometry(0.992, 96, 64)), keep(new THREE.MeshBasicMaterial({ color: dark ? "#082a66" : "#f4f7fb" })));
    spin.add(occ);
    const topoU = { uTime: { value: 0 }, uReveal: { value: reduce ? 1 : 0 }, uLine: { value: dark ? new THREE.Color("#3aa0e6") : SKY }, uIndex: { value: dark ? new THREE.Color("#b5dc55") : BLUE }, uRim: { value: new THREE.Color(dark ? "#00bcf3" : "#7fc4ef") }, uGlow: { value: dark ? 1 : 0 }, uGlowCol: { value: new THREE.Color("#c9f3ff") } };
    const topo = new THREE.Mesh(keep(new THREE.SphereGeometry(1, 160, 120)),
      keep(new THREE.ShaderMaterial({ vertexShader: surfVert, fragmentShader: topoFrag, uniforms: topoU, transparent: true, depthWrite: false })));
    topo.renderOrder = 2;
    spin.add(topo);

    // schematic marks, fixed to the view: the outline and four cardinal ticks
    const marks = new THREE.Group();
    const markMat = keep(new THREE.LineBasicMaterial({ color: dark ? 0xffffff : NAVY, transparent: true, opacity: 0 }));
    const outline = Array.from({ length: 257 }, (_, i) => { const a = (i / 256) * Math.PI * 2; return new THREE.Vector3(Math.cos(a) * 1.035, Math.sin(a) * 1.035, 0); });
    marks.add(new THREE.Line(keep(new THREE.BufferGeometry().setFromPoints(outline)), keep(new THREE.LineDashedMaterial({ color: dark ? 0xffffff : NAVY, transparent: true, opacity: dark ? 0.25 : 0.18, dashSize: 0.012, gapSize: 0.02 }))));
    (marks.children[0] as THREE.Line).computeLineDistances();
    for (const a of [0, Math.PI]) { // side ticks only: the top one would run into the text
      const c = Math.cos(a), s = Math.sin(a);
      marks.add(new THREE.Line(keep(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(c * 1.06, s * 1.06, 0), new THREE.Vector3(c * 1.14, s * 1.14, 0)])), markMat));
    }
    scene.add(marks);

    const dotsU = { uReveal: { value: reduce ? 1 : 0 }, uSize: { value: 6 }, uDpr: { value: dpr }, uColor: { value: dark ? new THREE.Color("#ffffff") : NAVY }, uDotAlpha: { value: dark ? 0.3 : 0.38 } };
    const turbines: { g: THREE.Group; rotor: THREE.Group; speed: number }[] = [];

    let disposed = false, running = false, raf = 0, last = performance.now();
    const cam = { intro: reduce ? 0 : 1.2, scroll: 0 };
    const render = () => renderer.render(scene, camera);
    const resize = () => {
      const w = el.clientWidth, h = el.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      dotsU.uSize.value = Math.max(4, Math.min(8, (w / 1200) * 8));
      render();
    };

    // drag to turn
    let vel = reduce ? 0 : 0.05, dragging = false, lastX = 0;
    const onDown = (e: PointerEvent) => { dragging = true; lastX = e.clientX; el.dataset.drag = ""; };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX; lastX = e.clientX;
      spin.rotation.y += dx * 0.004; vel = dx * 0.25;
      if (reduce) render();
    };
    const onUp = () => { dragging = false; delete el.dataset.drag; if (reduce) vel = 0; };
    renderer.domElement.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    const fine = matchMedia("(hover: hover) and (pointer: fine)").matches && !reduce;
    const hero = el.closest("section") ?? el;
    let px = 0;
    const onHover = (e: PointerEvent) => { const r = hero.getBoundingClientRect(); px = (e.clientX - r.left) / r.width - 0.5; };
    if (fine) hero.addEventListener("pointermove", onHover as EventListener);

    const BASE_TILT = 0.42; // looking down onto the dome a little
    tilt.rotation.x = BASE_TILT;
    const frame = (t: number) => {
      raf = 0;
      if (!running || disposed) return;
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      topoU.uTime.value += dt;
      if (!dragging) { vel += (0.05 - vel) * Math.min(1, dt * 1.5); spin.rotation.y += vel * dt; }
      tilt.rotation.z += (-px * 0.06 - tilt.rotation.z) * Math.min(1, dt * 3);
      for (const tb of turbines) tb.rotor.rotation.z -= tb.speed * dt;
      camera.position.set(0, 0, Z + cam.intro + cam.scroll);
      render();
      raf = requestAnimationFrame(frame);
    };
    camera.position.set(0, 0, Z + cam.intro);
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

    loadTopo("110m").then((topoJson) => {
      if (disposed) return;
      const fc = feature(topoJson, topoJson.objects.countries as GeometryCollection) as unknown as FeatureCollection<Geometry>;
      const W = 1440, Hh = 720;
      const cv = document.createElement("canvas");
      cv.width = W; cv.height = Hh;
      const g = cv.getContext("2d", { willReadFrequently: true })!;
      const path = geoPath(geoEquirectangular().scale(W / (2 * Math.PI)).translate([W / 2, Hh / 2]), g);
      g.fillStyle = "#fff"; g.beginPath(); path(fc); g.fill();
      const px = g.getImageData(0, 0, W, Hh).data;

      const N = window.innerWidth < 640 ? 24000 : 40000;
      const pos: number[] = [], seed: number[] = [], land: [number, number][] = [];
      const golden = Math.PI * (3 - Math.sqrt(5));
      for (let i = 0; i < N; i++) {
        const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = golden * i;
        const lat = (Math.asin(y) * 180) / Math.PI;
        const lon = (((Math.atan2(r * Math.sin(th), r * Math.cos(th)) * 180) / Math.PI + 540) % 360) - 180;
        const x = Math.min(W - 1, Math.floor(((lon + 180) / 360) * W)), yy = Math.min(Hh - 1, Math.floor(((90 - lat) / 180) * Hh));
        if (px[(yy * W + x) * 4] < 128) continue;
        const v = toVec(lon, lat, 1.002);
        pos.push(v.x, v.y, v.z); seed.push(Math.random()); land.push([lon, lat]);
      }
      const dg = keep(new THREE.BufferGeometry());
      dg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      dg.setAttribute("aSeed", new THREE.Float32BufferAttribute(seed, 1));
      const dots = new THREE.Points(dg, keep(new THREE.ShaderMaterial({ vertexShader: dotsVert, fragmentShader: dotsFrag, uniforms: dotsU, transparent: true, depthWrite: false })));
      dots.renderOrder = 1;
      spin.add(dots);

      // wind turbines on evenly spread land points (a fixed pseudo-random pick, no countries)
      const geo = {
        tower: keep(new THREE.CylinderGeometry(0.0008, 0.0017, H, 6).translate(0, H / 2, 0)),
        nacelle: keep(new THREE.BoxGeometry(0.0026, 0.0026, 0.007)),
        hub: keep(new THREE.SphereGeometry(0.0018, 8, 8)),
        blade: keep(new THREE.BoxGeometry(0.0018, 0.027, 0.0004).translate(0, 0.0135, 0)),
      };
      const mats = { body: keep(new THREE.MeshBasicMaterial({ color: dark ? 0xffffff : NAVY })), blade: keep(new THREE.MeshBasicMaterial({ color: dark ? SKY : BLUE })) };
      let s = 7;
      const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
      const picked: THREE.Vector3[] = [];
      for (let tries = 0; tries < 4000 && picked.length < 34; tries++) {
        const [lon, lat] = land[Math.floor(rnd() * land.length)];
        if (Math.abs(lat) > 62) continue;
        const n = toVec(lon, lat);
        if (picked.some((q) => q.angleTo(n) < 0.26)) continue;
        picked.push(n);
        const { g: tg, rotor } = makeTurbine(geo, mats);
        tg.position.copy(n);
        // stand on the surface with the rotor facing south (towards the viewer on the near
        // side of the tilted dome), give or take a little, so the blades read as rotors
        const north = new THREE.Vector3(0, 1, 0).addScaledVector(n, -n.y).normalize();
        const fwd = north.clone().negate().applyAxisAngle(n, (rnd() - 0.5) * 0.9);
        const right = new THREE.Vector3().crossVectors(n, fwd).normalize();
        tg.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(right, n, fwd));
        tg.scale.setScalar(reduce ? 1 : 0.001);
        spin.add(tg);
        turbines.push({ g: tg, rotor, speed: 1.6 + rnd() * 1.8 });
      }

      spin.rotation.y = -1.6; // open on Africa / Europe / Asia: a broad, neutral view
      if (reduce) { markMat.opacity = 0.5; render(); return; }
      ctx.add(() => {
        const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
        tl.to(cam, { intro: 0, duration: 2.6 }, 0)
          .to(dotsU.uReveal, { value: 1, duration: 2.4, ease: "power2.out" }, 0.2)
          .to(topoU.uReveal, { value: 1, duration: 2, ease: "power2.out" }, 0.5)
          .to(markMat, { opacity: 0.5, duration: 1.2 }, 1)
          .to(turbines.map((tb) => tb.g.scale), { x: 1, y: 1, z: 1, duration: 1.2, stagger: { each: 0.05, from: "random" }, ease: "back.out(2)" }, 1.2);
        gsap.to(cam, { scroll: 0.6, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.8 } });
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
  }, [dark]);

  return <div ref={host} aria-hidden className={`i2-globe ${className}`} />;
}
