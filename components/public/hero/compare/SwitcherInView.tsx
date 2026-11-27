"use client";
import { useEffect } from "react";

/** The hero switcher scrolls sideways on phones (five options don't fit): on load, centre the
 *  current one in the bar. Only the bar's own horizontal scroll moves, never the page. */
export function SwitcherInView() {
  useEffect(() => {
    const bar = document.querySelector<HTMLElement>(".hero-switcher");
    const current = bar?.querySelector<HTMLElement>("[aria-current]");
    if (!bar || !current || bar.scrollWidth <= bar.clientWidth) return;
    const left = current.getBoundingClientRect().left - bar.getBoundingClientRect().left + bar.scrollLeft;
    bar.scrollLeft = left - (bar.clientWidth - current.offsetWidth) / 2;
  }, []);
  return null;
}
