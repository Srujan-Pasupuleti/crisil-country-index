"use client";
import { useEffect, useRef, useState } from "react";

export type NavItem = { id: string; label: string };

/* "On this page" tabs for the methodology page (Figma: Crisil, node 16:72019). A sticky
 * column on wide screens, a sticky scrolling row on narrow ones. Plain #links, so it works
 * without JavaScript; with it, a click scrolls smoothly (unless the reader prefers reduced
 * motion), moves focus to the section heading and keeps the URL hash in step, and the tab
 * for the section being read is marked as current while scrolling. */
export function SectionNav({ items }: { items: NavItem[] }) {
  const [active, setActive] = useState(items[0]?.id);
  const list = useRef<HTMLUListElement>(null);
  // After a click the clicked tab stays current until the reader scrolls by themselves:
  // near the page end several short sections are in view and the scroll spy can't tell.
  const pinned = useRef(false);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      if (pinned.current) return;
      const line = window.innerHeight * 0.25; // a section is current once its top passes a quarter of the way down
      let current = items[0]?.id;
      for (const { id } of items) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      if (atEnd) {
        // short last sections can never reach the line; the page bottom selects the last one in view
        const last = [...items].reverse().find(({ id }) => { const el = document.getElementById(id); return el && el.getBoundingClientRect().top < window.innerHeight; });
        if (last) current = last.id;
      }
      setActive(current);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    const unpin = (e: Event) => {
      if (e instanceof KeyboardEvent && !["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(e.key)) return;
      pinned.current = false;
    };
    onScroll(); // first check on the next frame, after the browser has jumped to any #hash
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    const userScroll = ["wheel", "touchmove", "keydown", "mousedown"] as const;
    userScroll.forEach((t) => window.addEventListener(t, unpin, { passive: true }));
    return () => {
      window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll);
      userScroll.forEach((t) => window.removeEventListener(t, unpin));
      if (frame) cancelAnimationFrame(frame);
    };
  }, [items]);

  // keep the current tab visible in the narrow-screen scrolling row
  useEffect(() => {
    const ul = list.current;
    const a = ul?.querySelector<HTMLElement>('[aria-current="location"]');
    if (!ul || !a || ul.scrollWidth <= ul.clientWidth) return;
    ul.scrollTo({ left: a.offsetLeft - 16, behavior: "smooth" });
  }, [active]);

  function go(e: React.MouseEvent<HTMLAnchorElement>, id: string) {
    const target = document.getElementById(id);
    if (!target || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    setActive(id);
    pinned.current = true;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    history.replaceState(null, "", `#${id}`);
    target.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true });
  }

  return (
    <nav aria-label="On this page" className="method-nav">
      <ul ref={list}>
        {items.map(({ id, label }) => (
          <li key={id}>
            <a href={`#${id}`} onClick={(e) => go(e, id)} aria-current={active === id ? "location" : undefined} className="method-tab">{label}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
