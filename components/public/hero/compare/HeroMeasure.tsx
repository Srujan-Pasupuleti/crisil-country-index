import type { IndexSummary } from "@/lib/types";
import { formatAsOfShort } from "@/lib/bands";
import { ArrowsClockwise, CalendarBlank, GlobeGrid } from "@/components/ui/icons";
import { pillarColour, pillarInk } from "@/components/ui/WeightPie";
import { HeroSearch } from "./HeroSearch";
import { numberWord, subjectOf } from "./copy";

/** Hero option 2 · "What we measure" (Figma 60:150): a light hero with the headline, a line
 *  on how markets are assessed and a country search on the left; the pillars and their
 *  weights as staggered cards on the right; reporting period, coverage and cadence in a
 *  strip along the bottom. Index-wide only: no country is named or scored here. */
export function HeroMeasure({ summary, sample }: { summary: IndexSummary; sample: boolean }) {
  const { meta, pillars, countries } = summary;
  const base = subjectOf(meta.index_name);
  const weighted = pillars.filter((p) => p.weight != null);
  const pct = (w: number) => `${Math.round(w * 100)}%`;
  // two staggered columns, as designed: left column tall then short, right short then tall
  const span = (i: number) => (i % 4 === 0 || i % 4 === 3 ? 5 : 4);
  const rowStart = (i: number) => (i < 2 ? 1 : span(i - 2) + 1);

  return (
    <section id="hero" aria-labelledby="hero-h" className="hero-alt hero-measure relative isolate overflow-clip">
      <div aria-hidden className="hero-alt-grid" />
      <div aria-hidden className="hero-measure-glints">
        {[[3, 11, 17, "h"], [64, 11, 17, "h"], [9, 46.5, 17, "h"], [64, 82, 17, "h"], [10, 73, 17, "h"], [75, 0, 26, "v"], [58, 33, 26, "v"], [97, 11, 18, "v"]].map(([x, y, len, dir], i) => (
          <span key={i} className={`glint glint-${dir}`} style={dir === "h" ? { left: `${x}%`, top: `${y}%`, width: `${len}%` } : { left: `${x}%`, top: `${y}%`, height: `${len}%` }} />
        ))}
      </div>

      <div className="hero-measure-body">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <p className="hero-alt-eyebrow">Global country index</p>
            {sample && <p className="hero-alt-tag">Sample data — not a Crisil assessment</p>}
          </div>
          <h1 id="hero-h" className="hero-alt-title mt-10">
            Understanding global readiness for <span className="hero-alt-accent">{base}</span>.
          </h1>
          <p className="hero-alt-lead mt-6 max-w-[560px]">
            Each market is assessed across {numberWord(pillars.length)} weighted pillars to determine its readiness for {base}.
          </p>
          <div className="mt-10 max-w-[640px]">
            <HeroSearch summary={summary} />
          </div>
        </div>

        {weighted.length > 0 && (
          <div className="min-w-0">
            <h2 className="text-small font-semibold uppercase tracking-[0.12em] text-ink-2">What the index measures</h2>
            <ul className={`mt-4 grid gap-4 ${weighted.length === 4 ? "hero-measure-grid" : "grid-cols-2"}`}>
              {weighted.map((p, i) => {
                const pi = pillars.indexOf(p);
                return (
                  <li key={p.pillar_id} className="hero-pillar-card"
                    style={{ "--tint": pillarColour(pi), ...(weighted.length === 4 ? { gridColumn: (i % 2) + 1, gridRow: `${rowStart(i)} / span ${span(i)}` } : {}) } as React.CSSProperties}>
                    <p className="flex items-baseline gap-2">
                      <span className="text-heading-m font-bold leading-8 tracking-[-0.02em] num" style={{ color: pillarInk(pi) }}>{pct(p.weight!)}</span>
                      <span className="text-ui text-muted">weight</span>
                    </p>
                    <p className="mt-2 text-ui font-semibold text-ink">{p.name}</p>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>

      <dl className="hero-meta-strip">
        <div><CalendarBlank size={16} /><dt>Reporting period</dt><dd>{formatAsOfShort(meta.as_of)}</dd></div>
        <div><GlobeGrid size={16} /><dt className="sr-only">Coverage</dt><dd><span className="num">{countries.length}</span> <span className="font-normal text-muted">{countries.length === 1 ? "country" : "countries"} assessed</span></dd></div>
        <div><ArrowsClockwise size={16} /><dt className="sr-only">Cadence</dt><dd className="font-normal text-muted">Updated monthly</dd></div>
      </dl>
    </section>
  );
}
