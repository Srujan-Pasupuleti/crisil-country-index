"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/** Ideation 2's motion layer for every public page (GSAP + ScrollTrigger), re-run on each
 *  route. It only animates what is still below the fold when the page arrives, so nothing on
 *  screen ever disappears and comes back; what is on screen at load gets one CSS fade
 *  (globals.css "Ideation 2"). All of it is off under reduced motion.
 *    - section headings rise out of a clip, their number label draws its rule
 *    - cards, figures and table rows come in, staggered, as they scroll into view
 *    - a thin scroll-progress line along the top of the page
 *    - buttons and calls to action pull gently toward a fine pointer (magnetic) */
const REVEAL_HEAD = ".i2 main h2";
const REVEAL_ITEMS = [
  ".i2 .cl-card", ".i2 .rank-toolbar", ".i2 .rank-scroll", ".i2 .rank-legend", ".i2 .i2-card", ".i2 main section p.text-lead",
  ".i2 .partner-group", ".i2 .i2-foot-item", ".i2 .closing .wrap > *",
  ".i2 [data-i2-reveal]", ".i2 main .score-step", ".i2 main details", ".i2 main li.kpi-row",
].join(",");
const MAGNETIC = ".i2 .hero-btn, .i2 .cl-cta, .i2 .closing-cta, .i2 .i2-pill, .i2 .i2-totop";

export function I2Motion() {
  const path = usePathname();

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    const below = (el: Element) => el.getBoundingClientRect().top > window.innerHeight * 0.9;

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // headings
      gsap.utils.toArray<HTMLElement>(REVEAL_HEAD).filter(below).forEach((el) => {
        gsap.fromTo(el, { clipPath: "inset(0% 0% 100% 0%)", y: 40 }, {
          clipPath: "inset(0% 0% -25% 0%)", y: 0, duration: 1.2, ease: "expo.out", clearProps: "clipPath,transform",
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
      });
      // cards and blocks, batched so neighbours stagger
      const items = gsap.utils.toArray<HTMLElement>(REVEAL_ITEMS).filter(below);
      gsap.set(items, { autoAlpha: 0, y: 36 });
      ScrollTrigger.batch(items, {
        start: "top 97%", once: true, // late enough that items at the very bottom of a page still come in
        onEnter: (batch) => gsap.to(batch, { autoAlpha: 1, y: 0, duration: 1, ease: "expo.out", stagger: 0.08, clearProps: "transform,visibility,opacity" }),
      });
      // rankings: rows wipe in once the table arrives
      const rows = gsap.utils.toArray<HTMLElement>(".i2 .rank-row").filter(below);
      if (rows.length) {
        gsap.set(rows, { opacity: 0 });
        ScrollTrigger.batch(rows, { start: "top 95%", once: true, onEnter: (b) => gsap.to(b, { opacity: 1, duration: 0.6, stagger: 0.06, ease: "power2.out", clearProps: "opacity" }) });
      }

      // magnetic calls to action
      const cleanups: (() => void)[] = [];
      if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
        gsap.utils.toArray<HTMLElement>(MAGNETIC).forEach((el) => {
          const xTo = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3.out" }), yTo = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3.out" });
          const move = (e: PointerEvent) => { const r = el.getBoundingClientRect(); xTo((e.clientX - r.left - r.width / 2) * 0.22); yTo((e.clientY - r.top - r.height / 2) * 0.3); };
          const leave = () => { xTo(0); yTo(0); };
          el.addEventListener("pointermove", move); el.addEventListener("pointerleave", leave);
          cleanups.push(() => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); });
        });
      }
      return () => cleanups.forEach((c) => c());
    });

    // scroll progress (also under reduced motion: it only follows the scroll)
    const bar = document.querySelector<HTMLElement>(".i2-progress");
    const st = bar ? ScrollTrigger.create({ start: 0, end: "max", onUpdate: (s) => { bar.style.transform = `scaleX(${s.progress.toFixed(4)})`; } }) : null;

    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    const t = window.setTimeout(refresh, 600);
    return () => { window.clearTimeout(t); st?.kill(); mm.revert(); };
  }, [path]);

  return <div aria-hidden className="i2-progress" />;
}
