import { Fragment } from "react";
import type { IndexSummary } from "@/lib/types";
import { fmtDay, lastUpdatedLine, UPDATE_NOTE } from "@/lib/updates";
import { Info } from "@/components/ui/icons";
import { ExploreCta, MethodologyCta } from "@/components/public/hero/HeroActions";
import { HeroLogos } from "@/components/public/hero/HeroLogos";
import { HERO_TOPIC } from "@/components/public/hero/topic";
import { HeroVisual } from "./HeroVisual";
import { HeroI2Motion, HeroI2Stat } from "./HeroI2Motion";

/** Ideation 2 hero (2026-12-14, second pass at the user's request): centred, with a smaller
 *  headline in proportion to the paragraph, the two index-wide figures as small floating pills,
 *  and a three.js globe rising as a dome from the bottom edge: moving topography (contour lines)
 *  and tiny wind turbines, no country singled out (TopoGlobe). Same content as the live hero:
 *  partner logo, headline and context line (shortened 2026-12-15, same meaning), both CTAs, the update line, the sample notice and the
 *  two figures. The headline is split into words server-side so GSAP can raise them in
 *  (HeroI2Motion); everything reads normally without JS. */
const words = (text: string, tone = "") => text.split(" ").map((w, i) => (
  <Fragment key={i}><span className={`i2-w ${tone}`}><span className="i2-wi" data-i2-word>{w}</span></span>{" "}</Fragment>
));

export function HeroI2({ summary, sample = true }: { summary: IndexSummary; sample?: boolean }) {
  const { meta, countries } = summary;
  const count = countries.length, pillars = summary.pillars.length;
  const updated = lastUpdatedLine(meta);
  // The wrapper gives the desktop scroll hold its extra height (HeroI2Motion adds .is-held; the
  // hero is sticky inside it). No GSAP pin, which moved #hero in the DOM and broke client
  // navigation away from the home page (2026-12-18).
  return (
    <div className="i2-hero-pinwrap">
    <section id="hero" aria-labelledby="hero-h" className="i2-hero">
      {/* keeps the live home page's GRA-look rules (globals.css "Version 5", scoped with
          :root:has(.hero[data-look="gra"])) for the rest of the page */}
      <span hidden className="hero" data-look="gra" />
      {/* the dark panel (client feedback 2026-12-15: a dark hero over a light page, not a static
          block): navy deepening to blue, fine grid, the globe; on desktop it draws in to a
          rounded card as the page scrolls, uncovering the light page behind (HeroI2Motion) */}
      <div className="i2-hero-panel">
      {/* the panel's backdrop (colour, grid, globe) in one layer, so only it fades out at the foot
          while the text and the capsule stay solid over it (2026-12-18) */}
      <div className="i2-hero-bg">
        <div aria-hidden className="i2-hero-grid" />
        <div aria-hidden className="i2-hero-glow" />
        <HeroVisual />
      </div>
      <div className="wrap i2-hero-inner">
        <div data-i2-intro><HeroLogos light className="i2-logos" /></div>
        {/* shorter copy, same meaning (user request 2026-12-15), two-tone like the reference:
            the key words dark, the connecting words grey, the index name in GRA blue */}
        <h1 id="hero-h" className="i2-hero-title">
          {words("Benchmark")}{words("country readiness", "is-muted")}{words("with the", "is-muted")}
          {/* the index name always on its own line (user request 2026-12-18) */}
          <span className="i2-hero-topic is-line">{words(HERO_TOPIC)}</span>
        </h1>
        <p className="i2-hero-lead" data-i2-intro>
          Explore how effectively countries enable businesses to procure renewable power across four key assessment pillars with transparent scoring, robust methodology, and publicly accessible evidence.
        </p>
        <div className="i2-hero-ctas hero-ctas" data-i2-intro>
          <ExploreCta />
          <MethodologyCta />
        </div>
        {sample && <p className="i2-hero-sample" data-i2-intro>Sample data — not a Crisil assessment</p>}
      </div>

      </div>
      <HeroI2Motion />
    </section>
      {/* outside the hero section (its own stacking context), so neither the panel's scroll clip
          nor the next section sliding up can cover it before it fades (2026-12-18) */}
      {/* the two index-wide figures and "Updated monthly" in one small capsule at the foot of the hero
          (user requests 2026-12-15); the dated line stays under the buttons, in the client's wording.
          The capsule fades away once the page scrolls (HeroVisual) */}
      <div className="i2-hero-chipwrap i2-hide-on-scroll">
        <div className="i2-hero-chip" data-i2-intro>
          <dl className="i2-chip-stats">
            <HeroI2Stat inline short={count === 1 ? "Country" : "Countries"} value={count} label={count === 1 ? "Country assessed" : "Countries assessed"} tone="lime" href="#map"
              aria={`${count} ${count === 1 ? "country" : "countries"} assessed. Explore them`} />
            <HeroI2Stat inline short="Pillars" value={pillars} label="Assessment pillars" tone="sky" href="/methodology" aria={`${pillars} assessment pillars. Read the methodology`} />
          </dl>
          {/* the last-update date, with the client's notes (monthly updates, the data cut-off) behind
              an info button: on hover, on keyboard focus and on tap (user request 2026-12-15) */}
          <div className="i2-chip-updated">
            <span aria-hidden className="i2-live" />
            {meta.last_updated
              ? <span><span className="i2-lbl-long">Last updated on </span><span className="i2-lbl-short sr-only">Last updated on </span>{fmtDay(meta.last_updated)}</span>
              : <span>Updated monthly</span>}
            <span className="i2-upd">
              <button type="button" className="i2-upd-btn" aria-label="About updates" aria-describedby="i2-upd-tip"><Info size={13} /></button>
              <span role="tooltip" id="i2-upd-tip" className="i2-upd-tip">
                {UPDATE_NOTE}{updated && <><br /><span className="i2-upd-line">{updated}.</span></>}
              </span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
