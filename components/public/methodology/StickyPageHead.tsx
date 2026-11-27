"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";

/* The methodology page's breadcrumb and title, sticky at the top of the window. Two jobs
 * beyond `position: sticky` (styles: .page-head in app/globals.css):
 *  - publishes its height as --page-head-h on <html>, so the section tabs and the section
 *    jump targets sit below it;
 *  - draws the page divider under itself once the page's own divider (the bottom of the
 *    .page-head-rest block after it) has scrolled up behind it, so there is always exactly
 *    one line. */
export function StickyPageHead({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const [stuck, setStuck] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const root = document.documentElement;
    const preview = document.querySelector<HTMLElement>(".preview-bar"); // an administrator previewing: sticky above us
    const size = new ResizeObserver(() => {
      root.style.setProperty("--page-head-h", `${Math.round(el.getBoundingClientRect().height)}px`);
      // on <body>, where the CSS first-paint estimate lives, so the measured value replaces it
      if (preview) document.body.style.setProperty("--preview-h", `${Math.round(preview.getBoundingClientRect().height)}px`);
    });
    size.observe(el);
    if (preview) size.observe(preview);
    const rest = el.nextElementSibling as HTMLElement | null;
    const check = () => {
      if (!rest) return;
      setStuck(rest.getBoundingClientRect().bottom <= el.getBoundingClientRect().bottom + 1);
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      size.disconnect();
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
      root.style.removeProperty("--page-head-h");
      document.body.style.removeProperty("--preview-h");
    };
  }, []);

  return <header ref={ref} className="page-head" data-stuck={stuck || undefined}>{children}</header>;
}
