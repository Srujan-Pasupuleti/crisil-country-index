import { HERO_VARIANTS, type HeroVariant } from "@/lib/hero-compare";
import { SwitcherInView } from "./SwitcherInView";

/** Review builds only (HERO_COMPARE=1): a bar above the page (in the flow, so it
 *  never covers the hero) with a segmented control that moves between the four home pages, one per hero option. Plain <a> links, so
 *  every switch is a full page load: with in-app navigation Next keeps the previous home
 *  page mounted (hidden), and its explorer would keep driving the shared globe hand-off —
 *  the original's photographic Earth then floated over the next option's hero. */
export function HeroSwitcher({ current }: { current: HeroVariant }) {
  return (
    <nav aria-label="Hero options" className="hero-switcher">
      <span className="hero-switcher-label">Hero</span>
      <ul>
        {HERO_VARIANTS.map((v) => (
          <li key={v.id}>
            <a href={v.href} aria-current={v.id === current ? "page" : undefined}>{v.label}</a>
          </li>
        ))}
      </ul>
      <SwitcherInView />
    </nav>
  );
}
