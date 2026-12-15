"use client";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/** Ideation 2 (client feedback 2026-12-15: "subtle abstract or geometric lines throughout"):
 *  bundles of fine parallel curves, after the GRA site's flowing lines, that draw themselves as
 *  the page scrolls past them (GSAP ScrollTrigger, stroke-dashoffset scrubbed to the scroll).
 *  Purely decorative (aria-hidden), behind the content, pointer-events none. Under reduced motion
 *  they are simply drawn. `variant` picks one of a few shapes so neighbouring sections differ. */
const SHAPES = [
  // a long S from the left edge to the right
  (o: number) => `M-60 ${120 + o}C380 ${-40 + o * 0.6} 760 ${520 - o * 0.4} 1500 ${260 + o * 0.8}`,
  // a wide arc rising to the right
  (o: number) => `M-60 ${560 - o * 0.5}C420 ${600 - o} 900 ${120 + o * 0.7} 1500 ${80 + o * 0.9}`,
  // a gentle wave through the middle
  (o: number) => `M-60 ${300 + o}C300 ${180 + o * 0.5} 620 ${460 + o * 0.6} 980 ${300 + o * 0.4}S1380 ${180 + o} 1500 ${260 + o}`,
];

export function FlowLines({ variant = 0, count = 14, className = "" }: { variant?: number; count?: number; className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const paths = Array.from(svg.querySelectorAll<SVGPathElement>("path"));
      paths.forEach((p) => { const L = p.getTotalLength(); p.style.strokeDasharray = `${L}`; p.style.strokeDashoffset = `${L}`; });
      gsap.to(paths, {
        strokeDashoffset: 0, ease: "none", stagger: 0.02,
        scrollTrigger: { trigger: svg, start: "top 85%", end: "bottom 40%", scrub: 1 },
      });
      return () => paths.forEach((p) => { p.style.strokeDasharray = ""; p.style.strokeDashoffset = ""; });
    });
    return () => mm.revert();
  }, []);
  const shape = SHAPES[variant % SHAPES.length];
  const gid = `i2-flow-${variant}`;
  return (
    <svg ref={ref} aria-hidden className={`i2-flow ${className}`} viewBox="0 0 1440 640" preserveAspectRatio="none" fill="none">
      <defs>
        <linearGradient id={gid} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#0069b3" stopOpacity="0" />
          <stop offset=".25" stopColor="#0069b3" stopOpacity=".35" />
          <stop offset=".7" stopColor="#00bcf3" stopOpacity=".35" />
          <stop offset="1" stopColor="#95c11f" stopOpacity="0" />
        </linearGradient>
      </defs>
      {Array.from({ length: count }, (_, i) => (
        <path key={i} d={shape(i * 9)} stroke={`url(#${gid})`} strokeWidth="1" vectorEffect="non-scaling-stroke" />
      ))}
    </svg>
  );
}
