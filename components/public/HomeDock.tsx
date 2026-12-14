"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const ITEMS = [
  { id: "top", href: "#top", label: "Overview" },
  { id: "map", href: "#map", label: "Countries" },
  { id: "rankings", href: "#rankings", label: "Rankings" },
] as const;

/** A floating glass dock at the foot of the home page (design system v2, 2026-12-14; after the
 *  dock on fluid.glass): jumps between the page's sections and on to the methodology, marking
 *  the section in view. It appears once the hero has scrolled away. */
export function HomeDock() {
  const [shown, setShown] = useState(false);
  const [active, setActive] = useState<string>("top");
  useEffect(() => {
    const onScroll = () => setShown(window.scrollY > window.innerHeight * 0.6);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const io = new IntersectionObserver((es) => {
      for (const e of es) if (e.isIntersecting) setActive(e.target.id === "hero-stage" ? "top" : e.target.id);
    }, { rootMargin: "-45% 0px -50% 0px" });
    for (const id of ["hero-stage", "map", "rankings"]) { const el = document.getElementById(id); if (el) io.observe(el); }
    return () => { window.removeEventListener("scroll", onScroll); io.disconnect(); };
  }, []);
  return (
    <nav aria-label="On this page" className="dock" data-shown={shown}>
      {ITEMS.map((it) => (
        <a key={it.id} href={it.href} className="dock-item" aria-current={active === it.id ? "true" : undefined}
          onClick={(e) => { if (it.id === "top") { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); } }}>{it.label}</a>
      ))}
      <Link href="/methodology" className="dock-item dock-cta">Methodology <span aria-hidden>↗</span></Link>
    </nav>
  );
}
