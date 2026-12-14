import { Fragment } from "react";
import type { IndexSummary } from "@/lib/types";
import { lastUpdatedLine } from "@/lib/updates";
import { ExploreCta, MethodologyCta } from "@/components/public/hero/HeroActions";
import { HeroLogos } from "@/components/public/hero/HeroLogos";
import { HERO_TOPIC } from "@/components/public/hero/topic";
import { DotGlobe } from "./DotGlobe";
import { HeroI2Motion, HeroI2Stat } from "./HeroI2Motion";

/** Ideation 2 hero (2026-12-14): the same content as the live hero (partner logo, headline,
 *  context line, the two CTAs, the update line, the sample notice and the two index-wide
 *  figures) in a light, Bequant-style layout: a very large light-weight headline set left, a
 *  three.js dotted globe on the right, figures as large numerals on hairlines. The headline is
 *  split into words server-side so GSAP can raise them in (HeroI2Motion); everything reads
 *  normally without JS. Index-wide only: no country is named. */
const words = (text: string) => text.split(" ").map((w, i) => (
  <Fragment key={i}><span className="i2-w"><span className="i2-wi" data-i2-word>{w}</span></span>{" "}</Fragment>
));

export function HeroI2({ summary, sample = true }: { summary: IndexSummary; sample?: boolean }) {
  const { meta, countries } = summary;
  const count = countries.length, pillars = summary.pillars.length;
  const updated = lastUpdatedLine(meta);
  return (
    <section id="hero" aria-labelledby="hero-h" className="i2-hero">
      {/* keeps the live home page's GRA-look rules (globals.css "Version 5", scoped with
          :root:has(.hero[data-look="gra"])) for the rest of the page */}
      <span hidden className="hero" data-look="gra" />
      <div aria-hidden className="i2-hero-grid" />
      <DotGlobe isoCodes={countries.map((c) => c.iso_code)} className="i2-hero-globe" />
      <div className="wrap i2-hero-inner">
        <div className="i2-hero-copy">
          <div data-i2-intro><HeroLogos className="i2-logos" /></div>
          <h1 id="hero-h" className="i2-hero-title">
            {words("Benchmarking country readiness for corporate renewable power sourcing with")}
            <span className="i2-hero-topic">{words(HERO_TOPIC)}</span>
          </h1>
        </div>

        <div className="i2-hero-foot">
          <div className="i2-hero-act">
            <p className="i2-hero-lead" data-i2-intro>
              Explore how effectively countries enable businesses to procure renewable power across four key assessment pillars. Every score is underpinned by transparent scoring, robust methodology, and publicly accessible evidence.
            </p>
            <div className="i2-hero-ctas hero-ctas" data-i2-intro>
              <ExploreCta />
              <MethodologyCta />
            </div>
            <p className="i2-mono i2-hero-updated" data-i2-intro>
              <span aria-hidden className="i2-live" /><span>Updated monthly{updated && <><span aria-hidden> · </span>{updated}</>}</span>
            </p>
            {sample && <p className="i2-hero-sample" data-i2-intro>Sample data — not a Crisil assessment</p>}
          </div>

          <dl className="i2-hero-stats" data-i2-intro>
            <HeroI2Stat value={count} label={count === 1 ? "Country assessed" : "Countries assessed"} index="01" href="#map"
              aria={`${count} ${count === 1 ? "country" : "countries"} assessed. Explore them`} />
            <HeroI2Stat value={pillars} label="Assessment pillars" index="02" href="/methodology" aria={`${pillars} assessment pillars. Read the methodology`} />
          </dl>
        </div>
      </div>
      <a href="#map" className="i2-scroll i2-mono" data-i2-intro data-i2-scroll>
        <span>Scroll</span><span aria-hidden className="i2-scroll-line" />
        <span className="sr-only"> to explore the countries</span>
      </a>
      <HeroI2Motion />
    </section>
  );
}
