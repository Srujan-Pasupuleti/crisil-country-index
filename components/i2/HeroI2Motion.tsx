"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { enterExplorer } from "@/components/public/hero/enter-explorer";

/** The hero's GSAP intro: the headline's words rise out of their lines, then the logo, the
 *  context, the buttons and the figures follow, and the figures count up. Before it runs, the
 *  intro elements are hidden by CSS only when `html.i2-motion` is set (by the pre-paint script,
 *  and only without reduced motion); the script drops that class again if this never mounts,
 *  so nothing can stay hidden. */
export function HeroI2Motion() {
  useEffect(() => {
    (window as unknown as { __i2hero?: boolean }).__i2hero = true;
    const root = document.documentElement;
    if (!root.classList.contains("i2-motion")) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "expo.out" }, onComplete: () => root.classList.add("i2-hero-done") });
      tl.fromTo("[data-i2-word]", { yPercent: 110, y: 0, rotate: 4 }, { yPercent: 0, y: 0, rotate: 0, duration: 1.3, stagger: 0.045 }, 0.1)
        .fromTo("[data-i2-intro]", { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.09 }, 0.55);
    });
    // desktop: hold the hero for a short scroll while its dark panel draws in to a rounded card,
    // uncovering the light page behind it (after sharplink.com, at the user's request)
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      gsap.registerPlugin(ScrollTrigger);
      // No GSAP pin: a pin wraps #hero in a pin-spacer, moving it in the DOM, and React's next
      // client navigation then failed ("insertBefore ... not a child of this node" → "This page
      // couldn't load", 2026-12-18). The hold is CSS instead: the hero is sticky inside a taller
      // wrapper (.i2-hero-pinwrap.is-held), and this timeline only scrubs over that extra height.
      const wrap = document.querySelector<HTMLElement>(".i2-hero-pinwrap");
      wrap?.classList.add("is-held");
      const tl = gsap.timeline({ scrollTrigger: { trigger: wrap ?? "#hero", start: "top top", end: "+=55%", scrub: 0.7 } });
      tl.fromTo(".i2-hero-panel", { clipPath: "inset(0% 0% 0% 0% round 0px 0px 0px 0px)", "--clip-b": "0%" }, { clipPath: "inset(3% 3.5% 5% 3.5% round 20px 20px 0px 0px)", "--clip-b": "5%", ease: "none" }, 0)
        .to(".i2-hero-inner", { y: -30, ease: "none" }, 0);
      return () => wrap?.classList.remove("is-held");
    });
    return () => { ctx.revert(); mm.revert(); };
  }, []);
  return null;
}

/** One hero figure as a small floating pill: a coloured dot, the number (counting up) and a
 *  mono label, linking to where it is explained. Each pill bobs gently (CSS `translate`, so it
 *  never fights GSAP's transforms). */
export function HeroI2Stat({ value, label, tone, href, aria, inline = false, short }: { value: number; label: string; tone: "lime" | "sky"; href: string; aria: string; inline?: boolean; short?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const num = useRef<HTMLSpanElement>(null);
  // counts up as the figures come in; in this component's own effect, so it never touches
  // markup that has not hydrated yet
  useEffect(() => {
    const el = num.current, w = wrap.current;
    if (!el || !w || !document.documentElement.classList.contains("i2-motion")) return;
    const o = { v: 0 }, show = () => { el.textContent = String(Math.round(o.v)).padStart(2, "0"); };
    show();
    const tw = gsap.to(o, { v: value, duration: 1.4, delay: 1.2, ease: "power3.out", onUpdate: show });
    return () => { tw.kill(); el.textContent = String(value).padStart(2, "0"); };
  }, [value, tone]);
  const inner = (
    <>
      <span aria-hidden className="i2-pill-dot" />
      <span ref={num} className="i2-pill-value num">{String(value).padStart(2, "0")}</span>
    </>
  );
  return (
    <div ref={wrap} className={inline ? `i2-chip-stat is-${tone}` : `i2-pill is-${tone}`} {...(inline ? {} : { "data-i2-intro": "" })}>
      <dt className="i2-mono i2-pill-label">{short ? <><span className="i2-lbl-long">{label}</span><span className="i2-lbl-short">{short}</span></> : label}</dt>
      <dd>
        {href.startsWith("#")
          ? <a href={href} aria-label={aria} className="i2-pill-link" onClick={(e) => { e.preventDefault(); enterExplorer(); }}>{inner}</a>
          : <Link href={href} aria-label={aria} className="i2-pill-link">{inner}</Link>}
      </dd>
    </div>
  );
}
