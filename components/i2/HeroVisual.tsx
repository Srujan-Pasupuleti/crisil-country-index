"use client";
import { useEffect, useState } from "react";
import { TopoGlobe } from "./TopoGlobe";
import { TopoTerrain } from "./TopoTerrain";

/** Ideation 2's two hero versions, for review (user request 2026-12-15): version 1 the contour
 *  globe, version 2 the contour landscape with wind turbines. A small switcher at the bottom of
 *  the screen swaps them; the choice is kept in the address (?hero=2) and in this browser, so a
 *  reload or a shared link opens the same one. Only the visual changes; the hero's content is
 *  the same in both. Nothing is drawn until the choice is known (both are client-only WebGL). */
type V = "1" | "2";
const KEY = "i2-hero";

function initial(): V {
  try {
    const q = new URLSearchParams(location.search).get("hero");
    if (q === "1" || q === "2") return q;
    const s = localStorage.getItem(KEY);
    if (s === "1" || s === "2") return s;
  } catch { /* storage can throw in sandboxed frames */ }
  return "1";
}

export function HeroVisual() {
  const [v, setV] = useState<V | null>(null);
  useEffect(() => { setV(initial()); }, []);
  // the hero's chips (this switcher and the figures chip) go once the page scrolls
  useEffect(() => {
    const root = document.documentElement;
    const on = () => root.classList.toggle("i2-scrolled", window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => { window.removeEventListener("scroll", on); root.classList.remove("i2-scrolled"); };
  }, []);
  useEffect(() => {
    if (!v) return;
    document.documentElement.dataset.i2Hero = v;
    try { localStorage.setItem(KEY, v); } catch { /* ignore */ }
    try { const u = new URL(location.href); u.searchParams.set("hero", v); history.replaceState(history.state, "", u); } catch { /* ignore */ }
  }, [v]);

  return (
    <>
      {v === "1" && <TopoGlobe dark className="i2-hero-globe" />}
      {v === "2" && <TopoTerrain className="i2-hero-terrain" />}
      {v && (
        <div className="i2-vswitch i2-hide-on-scroll" role="group" aria-label="Hero version (for review)">
          <span className="i2-vswitch-label">Hero</span>
          {(["1", "2"] as const).map((x) => (
            <button key={x} type="button" aria-pressed={v === x} onClick={() => setV(x)}>
              {x === "1" ? "V1 · Globe" : "V2 · Landscape"}
            </button>
          ))}
        </div>
      )}
    </>
  );
}
