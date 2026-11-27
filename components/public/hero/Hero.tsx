import type { IndexSummary } from "@/lib/types";
import { formatAsOfShort } from "@/lib/bands";
import { ExploreCta, HeroHalfGlobe, MethodologyCta } from "./HeroActions";
import { HeroStars } from "./HeroStars";
import { HeroMetrics, type HeroMetricData } from "./HeroMetrics";
import { HERO_TOPIC } from "./topic";
import { HeroLogos } from "./HeroLogos";

/** Immersive dark hero: eyebrow, headline, one line of context, two CTAs, three index-wide
 *  metrics, and the half-globe in the lower part. On lg and up that half-globe is the
 *  Country Explorer's globe, drawn up here by ExploreWorkspace and carried down into the
 *  explorer on scroll; below lg the hero shows its own (HeroHalfGlobe).
 *  Always dark (both themes), fading into the light page below. At the top, the partner
 *  logos (HeroLogos); the sample-data notice is a small line under the buttons.
 *  `look="gra"`: the hero comparison's Version 5, the same hero in the Global Renewables
 *  Alliance website's design language (styling only, globals.css "Version 5"). */
export function Hero({ summary, sample = true, look }: { summary: IndexSummary; sample?: boolean; look?: "gra" }) {
  const { meta, countries } = summary;
  // the topic (topic.ts) is highlighted; the rest stays white

  // global figures only: the hero never singles out one country (a global site; with few
  // countries assessed, even an average would effectively be one country's score)
  const metrics: HeroMetricData = { count: countries.length, pillars: summary.pillars.length, asOf: formatAsOfShort(meta.as_of) };

  return (
    <>
    {/* one backdrop for the whole hand-off: charcoal at the top blending to the explorer's
        sage as the page scrolls (--bg-mix, set by ExploreWorkspace). No band, no edge. */}
    <div aria-hidden className="tx-backdrop" data-look={look} />
    <section id="hero" aria-labelledby="hero-h" className="hero relative isolate overflow-clip" data-look={look}>
      <div id="hero-stage" className="hero-stage relative">
        <HeroStars />
        <div aria-hidden className="hero-grid pointer-events-none absolute inset-0 -z-10" />
        <div id="hero-intro" className="wrap relative z-10 pt-[clamp(36px,5.5vh,64px)] text-center">
          <HeroLogos />
          <h1 id="hero-h" className="hero-title mx-auto mt-6 max-w-[1100px]">
            Understanding global readiness with the <span className="hero-accent">{HERO_TOPIC}</span>.
          </h1>
          <p className="mx-auto mt-4 max-w-[640px] text-lead leading-[1.65] text-[var(--h-muted)] sm:text-lead">
            Explore how ready each country is for corporate clean-power sourcing across key assessment pillars, supported by transparent scoring, methodology and evidence.
          </p>
          <div className="hero-ctas mt-8 flex flex-wrap items-center justify-center gap-3">
            <ExploreCta />
            <MethodologyCta />
          </div>
          {/* the sample-data notice, small, under the buttons (the logos took its place at the top) */}
          {sample && <p className="mt-4 text-caption text-[var(--h-muted)]">Sample data — not a Crisil assessment</p>}
          <div className="mx-auto mt-[clamp(28px,4.5vh,44px)] max-w-[760px]">
            <HeroMetrics {...metrics} />
          </div>
        </div>
        <HeroHalfGlobe />
        <p className="hero-credit">
          Earth imagery: <a href="https://www.solarsystemscope.com/textures/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-[var(--h-ink)]">Solar System Scope</a> (CC BY 4.0), based on NASA data.
        </p>
      </div>
      <div aria-hidden className="hero-spacer" />
    </section>
    </>
  );
}
