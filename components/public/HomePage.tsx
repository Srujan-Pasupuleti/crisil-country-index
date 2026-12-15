import { showSampleNotice, summarise } from "@/lib/data";
import { getSiteSnapshot } from "@/lib/preview";
import { heroCompare, type HeroVariant } from "@/lib/hero-compare";
import { ExplorerProvider } from "@/components/public/explorer/ExplorerContext";
import { ExploreWorkspace } from "@/components/public/explorer/ExploreWorkspace";
import { Rankings } from "@/components/public/explorer/Rankings";
import { NotPublished } from "@/components/public/NotPublished";
import { Hero } from "@/components/public/hero/Hero";
import { HeroMeasure } from "@/components/public/hero/compare/HeroMeasure";
import { HeroEdition } from "@/components/public/hero/compare/HeroEdition";
import { HeroSwitcher } from "@/components/public/hero/compare/HeroSwitcher";
import { HomeOnlyLinks } from "@/components/public/hero/compare/HomeOnlyLinks";
import { ClosingSection } from "@/components/public/ClosingSection";
import { ContactStrip } from "@/components/public/ContactStrip";
import { PartnersSection } from "@/components/public/PartnersSection";
import { HeroI2 } from "@/components/i2/HeroI2";
import { FlowLines } from "@/components/i2/FlowLines";

/** The home page: a hero, then the explorer, rankings and distribution. `hero` picks the
 *  hero; only "original" is used on the real site — the others exist for the hero
 *  comparison build (lib/hero-compare.ts), which also shows the switcher and turns off
 *  every link that leaves the home page (HomeOnlyLinks). */
export async function HomePage({ hero = "original", explorer = "list" }: { hero?: HeroVariant; explorer?: "list" | "map" }) {
  const snapshot = await getSiteSnapshot();
  if (!snapshot) return <NotPublished />;
  const summary = summarise(snapshot);
  const sample = showSampleNotice(snapshot.meta);

  return (
    <ExplorerProvider summary={summary}>
      {heroCompare() && <><HeroSwitcher current={hero} /><HomeOnlyLinks /></>}
      {/* Ideation 2: its own hero in place of the live one (same content) */}
      {hero === "gra" ? <HeroI2 summary={summary} sample={sample} />
        : hero === "original" ? <Hero summary={summary} sample={sample} globe={explorer === "map"} />
        : hero === "measure" ? <HeroMeasure summary={summary} sample={sample} />
        : <HeroEdition summary={summary} sample={sample} dark={hero === "edition-dark"} />}

      {/* Ideation 2: the explorer and the rankings share one light stage (sky to cream, after
          sharplink.com) with flowing lines drawn as the page scrolls */}
      <div className="i2-stage">
        <FlowLines variant={0} className="i2-flow-a" />
        <FlowLines variant={2} className="i2-flow-b" />
        <ExploreWorkspace layout={explorer} />
        <div className="section-pad"><Rankings /></div>
      </div>

      {/* "Where countries stand" (ScoreDistribution) removed at the client's request, 2026-12-11 */}

      {/* the closing card, then the partners' contact details (the layout's closing card
          skips the home pages so these two stay together, in this order) */}
      <ClosingSection home />
      <PartnersSection />
      <ContactStrip />

    </ExplorerProvider>
  );
}
