"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";

/* The country page's breadcrumb, name and meta line, kept at the top of the window once the
 * header's own title has scrolled away. The header itself can't simply be sticky: the title
 * sits inside the dark hero with the map and the score, and a sticky element never leaves
 * its parent. So this is a compact copy that appears when the real <h1> (#country-title) is
 * out of view (styles: .country-sticky in app/globals.css).
 *  - It publishes its height as --country-head-h on <html> while shown (0 while hidden), so
 *    the pillar list can stick below it.
 *  - Hidden, it is `inert` (nothing in it can be focused or read); shown, its breadcrumb link
 *    works like the real one. The page's own <h1> stays the heading. */
/*  Also used by the methodology page (2026-12-18, user: "use the same design for methodology page
 *  header"): `crumb` is the breadcrumb's parent link, `titleId` the id of the page's own <h1>. */
export function CountryStickyBar({ name, flag, meta, crumb = { href: "/#map", label: "Country scorecards" }, titleId = "country-title" }: {
  name: string; flag: string | null; meta: string[]; crumb?: { href: string; label: string }; titleId?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const title = document.getElementById(titleId);
    const el = ref.current;
    if (!title || !el) return;
    const root = document.documentElement;
    const preview = document.querySelector<HTMLElement>(".preview-bar"); // an administrator previewing: sticky above us
    let raf = 0;
    const check = () => {
      raf = 0;
      const top = preview ? preview.getBoundingClientRect().bottom : 0;
      const show = title.getBoundingClientRect().bottom < top;
      setShown(show);
      root.style.setProperty("--country-head-h", show ? `${Math.round(el.getBoundingClientRect().height)}px` : "0px");
      if (preview) document.body.style.setProperty("--preview-h", `${Math.round(preview.getBoundingClientRect().height)}px`);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(check); };
    raf = requestAnimationFrame(check);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      root.style.removeProperty("--country-head-h");
    };
  }, [titleId]);

  return (
    <div ref={ref} className="country-sticky" data-shown={shown || undefined} inert={!shown}>
      <div className="wrap py-3">
        <nav aria-label="Breadcrumb" className="text-caption">
          <ol className="flex flex-wrap items-center gap-2 text-[rgb(255_255_255/0.6)]">
            <li><Link href={crumb.href} className="tap transition-colors hover:text-white">{crumb.label}</Link></li>
            <li aria-hidden>/</li>
            <li aria-current="page" className="text-[rgb(255_255_255/0.9)]">{name}</li>
          </ol>
        </nav>
        <p className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
          <span className="inline-flex items-center gap-2 text-heading-s font-semibold leading-tight tracking-[-0.02em] text-white">
            {flag && <span aria-hidden className="text-[0.9em]">{flag}</span>}{name}
          </span>
          <span className="text-caption text-[rgb(255_255_255/0.6)] num">{meta.join(" · ")}</span>
        </p>
      </div>
    </div>
  );
}
