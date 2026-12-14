"use client";
import Link from "next/link";
import { useMemo } from "react";
import { ArrowDown, ArrowRight } from "@/components/ui/icons";
import { useExplorer } from "../explorer/ExplorerContext";
import { Globe } from "../explorer/Globe";
import { enterExplorer } from "./enter-explorer";
import { MAP_SCOPE } from "@/lib/map-scope";

/** Primary CTA. A real #map link, so it works before hydration and without JS. */
export function ExploreCta() {
  return (
    <a href="#map" onClick={(e) => { e.preventDefault(); enterExplorer(); }} className="hero-btn hero-btn-primary">
      Country scorecards<span className="box" aria-hidden><ArrowRight size={16} /></span>
    </a>
  );
}

export function MethodologyCta() {
  return <Link href="/methodology" className="hero-btn hero-btn-ghost">Explore methodology</Link>;
}

/** The hero's own decorative half-globe (photographic, intro mode): at every width while the
 *  map is regional (lib/map-scope.ts); with the world map, below lg only, as on lg and up the
 *  explorer's globe takes this place (see ExploreWorkspace). Its lower edge
 *  dissolves into the page, and on scroll it recedes as the explorer's globe comes in
 *  (--hero-globe-out / --globe-in, written by ExploreWorkspace). */
export function HeroHalfGlobe() {
  const { summary } = useExplorer();
  const items = useMemo(() => summary.countries.map((c) => ({ id: c.country_id, iso: c.iso_code, name: c.name, value: null })), [summary.countries]);
  return (
    <div className={`hero-half relative h-[clamp(300px,74vw,460px)] overflow-hidden ${MAP_SCOPE === "world" ? "lg:hidden" : ""}`} style={{ "--photo": 1 } as React.CSSProperties}>
      <div className="hero-half-fade absolute inset-0">
        <div className="hero-half-globe absolute left-1/2 top-[clamp(24px,6vw,48px)] aspect-square w-[clamp(600px,158vw,980px)] -translate-x-1/2">
          <Globe items={items} bands={summary.meta.score_bands} neutral activeBands={null} selectedId={null} onSelect={() => {}}
            mode="intro" onActivate={enterExplorer} label="Explore countries on the globe" photo />
        </div>
      </div>
      <a href="#map" onClick={(e) => { e.preventDefault(); enterExplorer(); }} className="hero-scroll absolute bottom-5 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap">
        <ArrowDown size={30} /><span className="sr-only">Scroll to explore the world</span>
      </a>
    </div>
  );
}

/** The scroll cue on its own, for a hero without the half-globe (Version 3, 2026-12-03). */
export function HeroScrollCue() {
  return (
    <div className="hero-cue relative flex justify-center" style={{ padding: "16px 0 clamp(20px, 4vh, 36px)" }}>
      <a href="#map" onClick={(e) => { e.preventDefault(); enterExplorer(); }} className="hero-scroll">
        <ArrowDown size={30} /><span className="sr-only">Scroll to explore the countries</span>
      </a>
    </div>
  );
}
