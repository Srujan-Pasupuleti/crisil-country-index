"use client";
import { useEffect } from "react";

/** Review builds only (HERO_COMPARE=1), on the four home pages: the review is about the home
 *  page alone, so every link that would leave it does nothing. That covers site pages
 *  (methodology, country profiles, admin) and outside sites (sources, image credit). In-page
 *  links (#map, #rankings, the skip link), email and phone links (the contact strip) and the
 *  hero switcher keep working.
 *  Each such link is marked `data-home-only` (globals.css drops its pointer cursor and hover),
 *  `aria-disabled` and taken out of the tab order; the observer marks links that appear
 *  later (country panel, score drawer). A capture listener on window also cancels any click
 *  that still reaches one (before hydration finished marking, say) before Next's <Link>
 *  sees it. */
const leavesPage = (a: HTMLAnchorElement) => {
  if (a.closest(".hero-switcher")) return false;
  if (/^(mailto|tel):/i.test(a.getAttribute("href") ?? "")) return false; // contact links stay usable
  const to = new URL(a.href, window.location.href);
  return to.origin !== window.location.origin || to.pathname !== window.location.pathname;
};

export function HomeOnlyLinks() {
  useEffect(() => {
    const mark = () => document.querySelectorAll<HTMLAnchorElement>("a[href]").forEach((a) => {
      if (!leavesPage(a)) return;
      a.setAttribute("data-home-only", "");
      a.setAttribute("aria-disabled", "true");
      a.tabIndex = -1;
    });
    const cancel = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]");
      if (a instanceof HTMLAnchorElement && leavesPage(a)) { e.preventDefault(); e.stopPropagation(); }
    };
    mark();
    const observer = new MutationObserver(mark);
    observer.observe(document.body, { subtree: true, childList: true, attributeFilter: ["href"] });
    window.addEventListener("click", cancel, true);
    window.addEventListener("auxclick", cancel, true);
    return () => {
      observer.disconnect();
      window.removeEventListener("click", cancel, true);
      window.removeEventListener("auxclick", cancel, true);
    };
  }, []);
  return null;
}
