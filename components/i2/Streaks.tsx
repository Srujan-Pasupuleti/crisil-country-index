"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";

/** Ideation 2: light streaks running across the navy closing band (three.js, one full-screen
 *  shader quad), after Bequant's hero streaks, in the GRA blues with the odd lime one.
 *  Decorative. Loaded only near the viewport; paused off screen; one still frame under
 *  reduced motion. */
const frag = /* glsl */ `
  uniform float uTime; uniform vec2 uRes;
  float h(float n) { return fract(sin(n) * 43758.5453); }
  void main() {
    vec2 p = gl_FragCoord.xy;
    vec3 col = vec3(0.0); float a = 0.0;
    for (int i = 0; i < 18; i++) {
      float f = float(i);
      float y = (0.08 + h(f * 3.7) * 0.84) * uRes.y + sin(p.x / uRes.x * 3.0 + f) * uRes.y * 0.02;
      float speed = 0.04 + h(f * 1.3) * 0.09;
      float len = 0.12 + h(f * 5.1) * 0.3;
      float head = fract(uTime * speed + h(f * 7.7)) * 1.5 - 0.2;
      float behind = head - p.x / uRes.x;
      float tail = smoothstep(len, 0.0, behind) * step(0.0, behind);
      float w = 0.7 + h(f * 9.1) * 1.3;
      float line = smoothstep(w * 2.2, 0.0, abs(p.y - y)) * tail;
      vec3 c = mix(vec3(0.0, 0.41, 0.70), vec3(0.0, 0.74, 0.95), h(f * 2.2));
      if (h(f * 4.4) > 0.8) c = vec3(0.58, 0.76, 0.12);
      col += c * line; a += line;
    }
    a = clamp(a, 0.0, 1.0);
    gl_FragColor = vec4(col / max(a, 0.001) * a, a * 0.85);
  }`;

export function Streaks({ className = "" }: { className?: string }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let renderer: THREE.WebGLRenderer | null = null, raf = 0, running = false, visible = false, t0 = performance.now();
    let mat: THREE.ShaderMaterial | null = null, geo: THREE.PlaneGeometry | null = null, ro: ResizeObserver | null = null;
    const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const uniforms = { uTime: { value: 7 }, uRes: { value: new THREE.Vector2(1, 1) } };
    const draw = () => renderer?.render(scene, cam);
    const frame = (t: number) => { raf = 0; if (!running) return; uniforms.uTime.value = 7 + (t - t0) / 1000; draw(); raf = requestAnimationFrame(frame); };
    const start = () => { if (reduce || running || !renderer) return; running = true; raf = requestAnimationFrame(frame); };
    const stop = () => { running = false; cancelAnimationFrame(raf); };
    const init = () => {
      try { renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: "low-power" }); } catch { return; }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setClearColor(0, 0);
      renderer.domElement.setAttribute("aria-hidden", "true");
      el.appendChild(renderer.domElement);
      geo = new THREE.PlaneGeometry(2, 2);
      mat = new THREE.ShaderMaterial({ fragmentShader: frag, vertexShader: "void main(){gl_Position=vec4(position,1.0);}", uniforms, transparent: true, depthWrite: false });
      scene.add(new THREE.Mesh(geo, mat));
      const resize = () => {
        const w = el.clientWidth, h = el.clientHeight;
        if (!renderer || !w || !h) return;
        renderer.setSize(w, h, false);
        renderer.domElement.style.width = "100%"; renderer.domElement.style.height = "100%";
        const s = renderer.getPixelRatio();
        uniforms.uRes.value.set(w * s, h * s);
        draw();
      };
      ro = new ResizeObserver(resize);
      ro.observe(el);
      resize();
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !renderer) init();
      if (visible && !document.hidden) start(); else stop();
    }, { rootMargin: "200px" });
    io.observe(el);
    const onVis = () => (document.hidden || !visible ? stop() : start());
    document.addEventListener("visibilitychange", onVis);
    return () => {
      stop(); io.disconnect(); ro?.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      geo?.dispose(); mat?.dispose(); renderer?.dispose(); renderer?.domElement.remove();
    };
  }, []);
  return <div ref={host} aria-hidden className={`i2-streaks ${className}`} />;
}
