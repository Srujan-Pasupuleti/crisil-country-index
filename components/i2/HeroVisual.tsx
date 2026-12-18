"use client";
import { useEffect } from "react";
import { TopoGlobe } from "./TopoGlobe";

/** The hero's visual: the contour globe. (A second version, a contour landscape with wind
 *  turbines, and a review switcher between the two were removed when the user chose the globe,
 *  2026-12-18; both are in git history: components/i2/TopoTerrain.tsx.)
 *  Also marks the page as scrolled, so the hero's figures capsule fades away on scroll. */
export function HeroVisual() {
  useEffect(() => {
    const root = document.documentElement;
    const on = () => root.classList.toggle("i2-scrolled", window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => { window.removeEventListener("scroll", on); root.classList.remove("i2-scrolled"); };
  }, []);
  return <TopoGlobe dark className="i2-hero-globe" />;
}
