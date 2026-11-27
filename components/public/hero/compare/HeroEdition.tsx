import type { IndexSummary } from "@/lib/types";
import { allBands, bandFor, formatAsOf } from "@/lib/bands";
import { FadersHorizontal, GlobeGrid, Stack } from "@/components/ui/icons";
import { pillarColour } from "@/components/ui/WeightPie";
import { ExploreCta, MethodologyCta } from "../HeroActions";
import { nextPeriod, numberWord } from "./copy";
import { HERO_TOPIC } from "../topic";

/** Hero option 3 · "Edition cover" (Figma 60:211 light, 68:74589 dark): headline, a line on
 *  what the index is, the two calls to action and the edition cadence on the left; this
 *  edition at a glance on the right — countries assessed, how they split across the
 *  readiness bands, and the weighted pillars as bars. A line-drawn globe behind it all.
 *  Index-wide only: the band split counts countries, it never names one. */
export function HeroEdition({ summary, sample, dark = false }: { summary: IndexSummary; sample: boolean; dark?: boolean }) {
  const { meta, pillars, countries } = summary;
  const bands = allBands(meta.score_bands);
  const counts = bands.map((b) => countries.filter((c) => c.composite_score != null && bandFor(c.composite_score, meta.score_bands).index === b.index).length);
  const scored = counts.reduce((t, n) => t + n, 0);
  const weighted = pillars.filter((p) => p.weight != null);
  const maxW = Math.max(...weighted.map((p) => p.weight!), 0.0001);

  return (
    <>
    {/* dark version: the original's scrolling backdrop, so the page fades from dark to the
        explorer's light ground instead of switching at the hero's edge */}
    {dark && <div aria-hidden className="tx-backdrop" />}
    <section id="hero" aria-labelledby="hero-h" className={`hero-alt hero-edition relative isolate overflow-clip ${dark ? "is-dark" : ""}`}>
      <div aria-hidden className="hero-alt-grid" />
      {/* the line-drawn globe. On large screens the explorer's own globe takes its place
          (#hero-stage[data-globe="line"]) and, on scroll, moves down into the explorer and
          fills in: one globe throughout. Below that it is this static drawing. */}
      {/* eslint-disable-next-line @next/next/no-img-element -- decorative line art, sized by CSS */}
      <img aria-hidden alt="" src={dark ? "/hero/globe-line-dark.svg" : "/hero/globe-line-light.svg"} className="hero-edition-globe" />

      <div id="hero-stage" data-globe="line" className="relative flex flex-1 flex-col">
      <div id="hero-intro" className="hero-edition-body">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <p className="hero-alt-eyebrow">Global country index</p>
            {sample && <p className="hero-alt-tag">Sample data — not a Crisil assessment</p>}
          </div>
          <h1 id="hero-h" className="hero-alt-title mt-4">
            Global readiness, measured by the <span className="hero-alt-accent block">{HERO_TOPIC}</span>
          </h1>
          <p className="hero-alt-lead mt-6 max-w-[540px]">
            A monthly assessment of how ready each market is for corporate procurement of round-the-clock clean power, across {numberWord(pillars.length)} weighted pillars.
          </p>
          <div className="hero-ctas hero-alt-ctas mt-16 flex flex-wrap gap-3">
            <ExploreCta />
            <MethodologyCta />
          </div>
          <p className="mt-8 text-small text-muted">
            Updated monthly · Next edition <span className="font-semibold text-ink-2">{formatAsOf(nextPeriod(meta.as_of))}</span>
          </p>
        </div>

        <div className="hero-edition-side">
          <h2 className="text-body font-bold text-ink">{formatAsOf(meta.as_of)} edition</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-[204px_minmax(0,1fr)]">
            <div className="grid gap-4">
              <div className="hero-figure">
                <GlobeGrid size={96} className="hero-figure-art bottom-[-16px]" />
                <p className="hero-figure-n num">{countries.length}</p>
                <p className="mt-2 text-small text-muted">{countries.length === 1 ? "Country assessed" : "Countries assessed"}</p>
              </div>
              {scored > 0 && (
                <div className="hero-figure">
                  <FadersHorizontal size={96} className="hero-figure-art" />
                  <p className="text-small font-semibold text-ink-2">Countries by readiness band</p>
                  <BandDonut counts={counts} fills={bands.map((b) => b.fill)} />
                  <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2.5">
                    {bands.map((b, i) => (
                      <li key={b.label} className="inline-flex items-center gap-1.5 text-caption text-ink-2">
                        <span aria-hidden className="size-2" style={{ background: b.fill }} />{b.label} <b className="num">{counts[i]}</b>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            <div className="hero-figure">
              <Stack size={96} className="hero-figure-art" />
              <p className="hero-figure-n num">{pillars.length}</p>
              <p className="mt-2 text-small text-muted">Weighted pillars</p>
              <hr className="my-6 border-line" />
              <ul className="grid gap-6">
                {weighted.map((p) => {
                  const pi = pillars.indexOf(p);
                  return (
                    <li key={p.pillar_id}>
                      <span aria-hidden className="block h-1 max-w-full" style={{ width: `${(p.weight! / maxW) * 120}px`, background: pillarColour(pi) }} />
                      <span className="mt-2 block text-caption text-muted">{p.name}<span className="sr-only">: {Math.round(p.weight! * 100)}% weight</span></span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      </div>
      </div>
    </section>
    </>
  );
}

/** The band split as a 96px ring, segments in band colours with a hairline gap. Decorative:
 *  the legend beside it gives every count as text. */
function BandDonut({ counts, fills }: { counts: number[]; fills: string[] }) {
  const total = counts.reduce((t, n) => t + n, 0);
  const r = 38, c = 2 * Math.PI * r, gap = counts.filter((n) => n > 0).length > 1 ? 2 : 0;
  const lens = counts.map((n) => (n / total) * c);
  const segs = lens.map((len, i) => ({ i, len, start: lens.slice(0, i).reduce((t, x) => t + x, 0) })).filter((s) => s.len > 0);
  return (
    <svg aria-hidden width={96} height={96} viewBox="0 0 96 96" className="mx-auto mt-4 block -rotate-90">
      {segs.map((s) => (
        <circle key={s.i} cx={48} cy={48} r={r} fill="none" stroke={fills[s.i]} strokeWidth={20}
          strokeDasharray={`${Math.max(s.len - gap, 0)} ${c}`} strokeDashoffset={-s.start} />
      ))}
    </svg>
  );
}
