import type { Metadata } from "next";
import { OWNER, PRODUCER } from "@/lib/partners";
import { UPDATE_NOTE, lastUpdatedLine } from "@/lib/updates";
import { PILLAR_COLOURS, WeightPie, pieStarts } from "@/components/ui/WeightPie";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { getSiteSnapshot } from "@/lib/preview";
import { showSampleNotice } from "@/lib/data";
import { allBands, formatAsOfShort, countWord, dashRanges, pillarOutOf } from "@/lib/bands";
import { Prose } from "@/components/public/Prose";
import { NotPublished } from "@/components/public/NotPublished";
import { SectionNav } from "@/components/public/methodology/SectionNav";
import { HERO_TOPIC } from "@/components/public/hero/topic";
import { CountryStickyBar } from "@/components/public/country/CountryStickyBar";
import { ScaleStrip, stripSteps } from "@/components/public/ScaleStrip";
import { Bank, Caret, ChevronRight, Database, Leaf, FadersHorizontal, FileCheck, Files, GlobeGrid, Info, Scales, Search, Stack } from "@/components/ui/icons";

/* The page's sections, in order (Figma: Crisil, node 16:72019). The left-hand tabs and the
 * sections below are both built from this list, so they can't drift apart. */
const SECTIONS = [
  { id: "corporate-sourcing", label: "Corporate Sourcing", key: "Sourcing" },
  { id: "about", label: "About the index", key: "index" },
  { id: "scoring", label: "How scores are calculated", key: "scores" },
  { id: "bands", label: "Readiness bands", key: "bands" },
  { id: "kpis", label: "Indicators & scoring anchors", key: "Indicators" },
  { id: "sources", label: "Data sources", key: "sources" },
  { id: "assumptions", label: "Assumptions & limitations", key: "limitations" },
] as const;

/** Ideation 2 (2026-12-15): section headings are regular weight in navy with one key word in the
 *  brand blue (`key`, a word of the label; empty = none). */
function withKey(label: string, key: string): ReactNode {
  const i = key ? label.indexOf(key) : -1;
  return i < 0 ? label : <>{label.slice(0, i)}<span className="i2-kw">{key}</span>{label.slice(i + key.length)}</>;
}
type SectionId = (typeof SECTIONS)[number]["id"];

/* Methodology. The narrative comes from the published snapshot (meta.methodology.framework,
 * meta.intro, meta.disclaimer) — except "How scores are calculated", "Data sources" and
 * "Assumptions & limitations", whose wording is fixed below (ScoreSteps, SOURCE_KINDS,
 * ASSUMPTIONS; agreed 2026-11-26; the published meta.methodology.scoring, .sources and
 * .assumptions texts are no longer shown). Pillars, weights, the scale, levels and
 * the readiness bands come from the same configuration the rest of the site uses.
 * Where a field is empty the page says so instead of filling the gap. */

export async function generateMetadata(): Promise<Metadata> {
  const p = await getSiteSnapshot();
  return { title: p ? `Methodology · ${p.meta.index_name}` : "Methodology" };
}

export default async function MethodologyPage() {
  const p = await getSiteSnapshot();
  if (!p) return <NotPublished />;
  const { meta } = p;
  const pillars = [...p.pillars].sort((a, b) => a.display_order - b.display_order);
  const bands = allBands(meta.score_bands);
  const periodShort = formatAsOfShort(meta.as_of); // compact labels: "Nov 2026"; sentences keep "November 2026"
  const sample = showSampleNotice(meta);
  const weighted = pillars.filter((x) => x.weight != null);
  const span = meta.score_max - meta.score_min;

  return (
    <article className="pb-16">
      {/* Same header as the country pages (user request 2026-12-18): the dark hero with its grid,
       * then the compact navy bar pinned at the top once the title has scrolled away. */}
      <CountryStickyBar name="Methodology" flag={null} titleId="method-title" crumb={{ href: "/", label: HERO_TOPIC }}
        meta={[`Reporting period ${periodShort}`, "Updated monthly", ...(sample ? ["Sample data — not a Crisil assessment"] : [])]} />
      <header className="country-hero">
        <div aria-hidden className="country-hero-grid" />
        <div className="wrap relative py-8 lg:py-10">
          <nav aria-label="Breadcrumb" className="text-small">
            <ol className="flex flex-wrap items-center gap-2 text-[rgb(255_255_255/0.6)]">
              <li><Link href="/" className="tap transition-colors hover:text-white">{HERO_TOPIC}</Link></li>
              <li aria-hidden>/</li>
              <li aria-current="page" className="text-[rgb(255_255_255/0.9)]">Methodology</li>
            </ol>
          </nav>
          <h1 id="method-title" className="mt-5 text-title font-semibold leading-[1.05] tracking-[-0.03em] text-white">Methodology</h1>
          <p className="mt-2 text-small text-[rgb(255_255_255/0.6)] num">
            {/* "Updated monthly" replaced the Updates & reporting period section (2026-11-26) */}
            {/* the update dates are in "About the index" (2026-12-14: said once) */}
            Reporting period {periodShort}<span aria-hidden> · </span>Updated monthly<span aria-hidden> · </span>{pillars.length} pillars<span aria-hidden> · </span>Scale {meta.score_min}–{meta.score_max}
            {sample && <><span aria-hidden> · </span>Sample data — not a Crisil assessment</>}
          </p>
          <p className="mt-5 text-body leading-relaxed text-[rgb(255_255_255/0.8)]">
            Understand how countries are assessed, how scores are assigned and the evidence behind the Country Index.
          </p>
        </div>
      </header>

      <div className="wrap">
      <div className="method-layout pt-10">
        <SectionNav items={[...SECTIONS]} />
        <div className="min-w-0">
        {/* What corporate sourcing is, before the index itself (user request 2026-12-14).
         * PLACEHOLDER text: replace with the client's wording. */}
        <Section id="corporate-sourcing">
          <p className="text-body leading-[1.75] text-ink-2">
            Corporate sourcing is how businesses buy renewable and carbon-free electricity for their operations, through routes such as power purchase agreements, green tariffs and certificates. Placeholder text: the final description of corporate sourcing will be added here.
          </p>
        </Section>

        <Section id="about">
          {/* One description only: the framework text when published, else the intro. The pillars
           * and their weights are shown once, in the donut + list below. */}
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-start", columnGap: "40px", rowGap: "32px" }}>
            <div className="min-w-0" style={{ flex: "1 1 360px" }}>
              {meta.methodology.framework.trim()
                ? <Published text={withoutWeights(meta.methodology.framework)} what="framework description" />
                : meta.intro ? <p className="text-lead leading-[1.75] text-ink-2">{withoutWeights(meta.intro)}</p> : <Missing what="framework description" />}
              {/* who stands behind it (lib/partners.ts) */}
              <p className="mt-4 text-body leading-relaxed text-ink-2">The index is a {OWNER.name} tracker. {PRODUCER.name} compiles the data and produces the index.</p>
              {/* how current it is: after what the index is and who is behind it */}
              <p className="mt-4 text-body leading-relaxed text-ink-2">{UPDATE_NOTE}{lastUpdatedLine(meta) && <> {lastUpdatedLine(meta)}.</>}</p>
            </div>
            {pillars.length === 0 ? <Missing what="pillar definitions" /> : (
              <div style={{ flex: "0 1 auto", minWidth: 0, display: "flex", flexWrap: "wrap", alignItems: "flex-start" /* top, so opening a rationale never moves the donut (2026-12-18) */, gap: "20px" }}>
                {weighted.length > 0 && <WeightDonut pillars={pillars} />}
                {/* each pillar's weight rationale opens under its row, like a procurement route's
                 * rationale on the country pages (artifact comment 2026-12-18); rows without one
                 * stay plain */}
                {/* as wide as the longest pillar name needs (one line) and no wider, so the points sit
                 * close to the names and the text beside gets the rest (2026-12-18) */}
                <ol className="weight-list" style={{ flex: "0 1 auto", minWidth: 0 }}>
                  {pillars.map((x, i) => {
                    const row = (
                      <>
                        <span aria-hidden className="weight-swatch" style={{ background: PILLAR_COLOURS[i % PILLAR_COLOURS.length] }} />
                        <span className="min-w-0" style={{ flex: 1 }}>
                          <span className="weight-name block text-body font-semibold text-ink">{x.name}</span>
                          {x.description && <span className="mt-1 block text-ui leading-relaxed text-ink-2">{x.description}</span>}
                        </span>
                        {weighted.length > 0 && (
                          <span className="text-body font-semibold text-ink num" style={{ flexShrink: 0 }}>
                            {/* the pillar's maximum points out of the overall score's 100 (2026-12-18: "not weightages
                             * but a score out of 100") */}
                            {x.weight == null ? <span className="text-muted">—</span> : <>{pillarOutOf(x.weight, meta.score_max)}<span className="text-ui font-normal text-muted"> pts</span><span className="sr-only"> out of {meta.score_max}</span></>}
                          </span>
                        )}
                      </>
                    );
                    return (
                      <li key={x.pillar_id} className="border-line" style={{ borderTopWidth: i > 0 ? 1 : 0 }}>
                        {x.weight_rationale ? (
                          <details className="weight-item" name="pillar-weight">{/* one open at a time (shared name: exclusive accordion) */}
                            <summary className="weight-row">
                              <ChevronRight size={14} className="weight-caret" />{row}
                            </summary>
                            <p className="weight-why text-ui leading-relaxed text-ink-2"><span className="sr-only">Why this share: </span>{x.weight_rationale}</p>
                          </details>
                        ) : <div className="weight-row">{row}</div>}
                      </li>
                    );
                  })}
                </ol>
              </div>
            )}
          </div>
          {/* Figma 131:75615: what "carbon-free electricity" means, under the description.
           * Fixed wording, like the other methodology notes. */}
          <p className="cfe-note">
            <Leaf size={24} className="shrink-0 text-[#95c11f]" />
            <span className="text-small leading-[19.5px] text-ink-2">
              <strong className="mr-1 font-semibold">Carbon-free Electricity:</strong>
              Carbon-free electricity (CFE) is electrical power generated from sources that produce no carbon dioxide emissions during operation. Unlike “renewable energy,” which focuses on naturally replenished sources, carbon-free electricity includes both renewables and other zero-carbon or low-carbon firm sources.
            </span>
          </p>
        </Section>

        <Section id="scoring">
          <ScoreSteps p={p} />
        </Section>

        <Section id="bands">
          <p className="text-body leading-[1.75] text-ink-2 num">
            {meta.show_composite
              ? <>The overall score runs from {meta.score_min} to {meta.score_max}. Each pillar scores out of its share of that total ({joinList(weighted.map((x) => `${x.name} ${pillarOutOf(x.weight, meta.score_max)}`))}), so the pillar scores add up to the overall score. A score falls into one of {countWord(bands.length)} readiness bands by its share of the maximum:</>
              : <>Pillar scores run from {meta.score_min} to {meta.score_max} and fall into {countWord(bands.length)} readiness bands.</>}
          </p>
          {/* Figma 24:72075: one block per band, widths in proportion to each band's range, the
           * band's own fill with its ink (dark on light bands, white on deep ones) */}
          <ul className="mt-4 flex gap-1">
            {bands.map((b) => (
              <li key={b.label} className="flex h-14 min-w-0 flex-col justify-center px-3"
                style={{ flex: `${span > 0 ? b.max - b.min + 1 : 1} 1 0%`, background: b.fill, color: b.ink }}>
                <span className="truncate text-ui font-semibold leading-[21px]">{b.label}</span>
                <span className="truncate text-caption leading-[18px] num">{b.min}–{b.max}{meta.show_composite && weighted.length > 0 ? "%" : ""}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="kpis">
          {/* Figma 142:78165 (2026-11-27): the indicator scale at a glance (ScaleStrip: 1 2 3 4 5,
           * the named levels labelled), the "per route" note, then one collapsible card per pillar
           * (name with its indicator count, its share of the composite as a highlighted bar), a
           * header row with the anchored levels (5 (High), 3 (Moderate), 1 (Low)), and each
           * indicator as its own collapsible row: its share of the pillar with a small pie, then
           * what each anchored level means. The scores between (4, 2) have no column (user
           * request, same day): the strip says they exist. Pillars and indicators start open.
           * Everything comes from the framework data. */}
          {!p.framework ? <Missing what="indicator definitions" /> : (() => {
            const fw = p.framework;
            const lv = [...fw.levels].sort((a, b) => b.score - a.score);
            // the anchored levels, highest first, matched to the workbook's high/moderate/low texts
            const anchored = lv.length === 3 ? lv
              : [{ score: fw.scale.max, label: "" }, { score: Math.round((fw.scale.max + fw.scale.min) / 2), label: "" }, { score: fw.scale.min, label: "" }];
            const KEYS = ["high", "moderate", "low"] as const;
            // one column per anchored level, highest first
            const cols = anchored.map((l) => l.score).map((score) => {
              const i = anchored.findIndex((l) => l.score === score);
              return { score, head: i >= 0 && anchored[i].label ? `${score} (${anchored[i].label})` : String(score), key: i >= 0 ? KEYS[i] : null };
            });
            const grid = { "--cols": cols.length } as CSSProperties;
            return (
              <div className="flex flex-col gap-8">
                {/* no note: "How scores are calculated" already says how the scale works (2026-12-14) */}
                <ScaleStrip steps={stripSteps(fw.scale.min, fw.scale.max, fw.levels)} inline note={false} />
                {fw.kpis.some((k) => k.by_route) && (
                  <p className="score-note !mt-0">
                    <Info size={20} className="shrink-0 text-muted" />
                    <span className="text-small leading-[19.5px]"><strong className="mr-1.5 font-semibold">Note:</strong>Indicators marked “per route” are scored for each corporate procurement route and averaged.</span>
                  </p>
                )}
                {pillars.map((pl, pi) => {
                  const ks = fw.kpis.filter((k) => k.pillar_id === pl.pillar_id);
                  if (!ks.length) return null;
                  const colour = PILLAR_COLOURS[pi % PILLAR_COLOURS.length];
                  const starts = pieStarts(ks);
                  return (
                    // collapsible, open by default; the caret on the left of the heading toggles it
                    <details key={pl.pillar_id} open className="method-acc border border-line p-4 md:p-6"
                      // white to a 6% tint of the pillar's colour from halfway down
                      style={{ background: `linear-gradient(to bottom, var(--bg) 50%, color-mix(in srgb, ${colour} 6%, var(--bg)))` }}>
                      <summary className="flex flex-wrap items-center gap-x-4 gap-y-2">
                        <h3 className="flex min-w-0 basis-full items-center gap-2 text-body font-semibold leading-[1.5] text-ink md:basis-0 md:flex-1">
                          <Caret size={16} className="method-acc-caret shrink-0 text-muted" />
                          <span>{pl.name} <span className="num">({ks.length})</span><span className="sr-only"> indicators</span></span>
                        </h3>
                        {pl.weight != null && (
                          <div className="flex shrink-0 items-center gap-2">
                            {weighted.length > 1 && <PillarShareBar pillars={pillars} current={pi} />}
                            <p className="text-small leading-[1.5] text-ink-2 num">{pillarOutOf(pl.weight, meta.score_max)} of the overall {meta.score_max} points</p>
                          </div>
                        )}
                      </summary>
                      <div className="mt-6" style={grid}>
                        {/* the scores as column heads (md and up); each anchor also names its score,
                         * visibly on phones and for screen readers everywhere */}
                        <div aria-hidden className="hidden border-b border-line-strong bg-[color-mix(in_srgb,var(--ink)_3%,transparent)] md:grid md:grid-cols-[repeat(var(--cols),minmax(0,1fr))]">
                          {cols.map((c) => <span key={c.score} className="px-4 py-2 text-small uppercase leading-[1.625] text-muted num">{c.head}</span>)}
                        </div>
                        <ul>
                          {ks.map((k, ki) => (
                            <li key={k.kpi_id} className="border-b border-line last:border-b-0">
                              {/* each indicator collapsible too, open by default */}
                              <details open className="method-kpi">
                                {/* phones: the weight goes under the name, so the name keeps the width */}
                                <summary className="flex flex-wrap items-center gap-x-2 gap-y-1 py-2.5 md:flex-nowrap md:pr-4">
                                  <span className="flex min-w-0 flex-1 items-center gap-2">
                                    <Caret size={16} className="method-kpi-caret shrink-0 text-muted" />
                                    <span className="min-w-0 text-small leading-[1.5]">
                                      <span className="font-semibold text-ink">{k.name}</span>
                                      {k.by_route && <span className="ml-1.5 whitespace-nowrap text-caption leading-[1.5] text-muted">(per route)</span>}
                                    </span>
                                  </span>
                                  <span className="flex shrink-0 basis-full items-center gap-1.5 whitespace-nowrap pl-6 text-small leading-[1.5] text-ink-2 num md:basis-auto md:pl-0">
                                    <WeightPie share={k.weight} start={starts[ki]} colour={colour} size={14} />
                                    {Math.round(k.weight * 100)}% of the pillar
                                  </span>
                                </summary>
                                <dl className="grid gap-2 pb-4 pl-6 md:grid-cols-[repeat(var(--cols),minmax(0,1fr))] md:gap-0 md:pb-0 md:pl-0">
                                  {cols.map((c) => (
                                    <div key={c.score} className="grid grid-cols-[104px_minmax(0,1fr)] gap-3 md:block md:p-4">
                                      <dt className="text-caption uppercase leading-[1.5] text-muted md:sr-only">{c.head}</dt>
                                      <dd className="text-caption leading-[1.5] text-ink-2 first-letter:uppercase">{(c.key && dashRanges(k.anchors[c.key])) || "—"}</dd>
                                    </div>
                                  ))}
                                </dl>
                              </details>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </details>
                  );
                })}
              </div>
            );
          })()}
        </Section>

        <Section id="sources">
          {/* Figma 25:72144: the three kinds of source as cards, then a note. Fixed wording,
           * like the scoring steps; the published meta.methodology.sources text is not shown. */}
          <ul className="grid gap-4 md:grid-cols-3 md:gap-8">
            {SOURCE_KINDS.map(({ Icon, title, text }) => (
              <li key={title} className="score-step">
                <Icon size={32} className="text-teal" />
                <h3 className="mt-4 text-body font-semibold leading-[1.5] text-ink">{title}</h3>
                <p className="mt-2 text-small leading-[19.5px] text-ink-2">{text}</p>
              </li>
            ))}
          </ul>
          <p className="score-note">
            <Info size={20} className="shrink-0 text-muted" />
            <span className="text-small leading-[19.5px]"><strong className="mr-1.5 font-semibold">Note:</strong>The specific sources behind each score are listed with its rationale on every country profile.</span>
          </p>
        </Section>

        <Section id="assumptions">
          {/* Figma 27:72234: three rows, icon beside title and text, a divider between rows.
           * Fixed wording (agreed 2026-11-26); meta.methodology.assumptions is not shown. */}
          <ul>
            {ASSUMPTIONS.map(({ Icon, title, text }) => (
              <li key={title} className="flex items-center gap-5 border-b border-line py-6 last:border-b-0">
                <Icon size={32} className="shrink-0 text-teal" />
                <div className="min-w-0">
                  <h3 className="text-body font-semibold leading-[1.5] text-ink">{title}</h3>
                  <p className="mt-1 text-body leading-[1.5] text-ink-2">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </Section>

        {/* the Disclaimer section was removed (artifact comment 2026-12-18): meta.disclaimer is
         * not shown anywhere now; put a section back here if the client wants it */}
        </div>
      </div>
      </div>
    </article>
  );
}

/** One section: heading (24px Bold, GRA blue, lime rule), 24px, content; 80px between sections. The
 *  heading takes focus when its tab is clicked (tabIndex -1), so keyboard and screen-reader
 *  users land where the page scrolled to. */
function Section({ id, children }: { id: SectionId; children: ReactNode }) {
  const sec = SECTIONS.find((s) => s.id === id)!;
  const title = withKey(sec.label, sec.key);
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="method-section py-10 first:pt-0">
      {/* GRA's section heading: bold blue with a short lime rule under it (globals.css .gra-h), in
          place of the grey full-width divider between sections */}
      <h2 id={`${id}-h`} tabIndex={-1} className="gra-h text-heading-m font-bold leading-tight tracking-tight outline-none">{title}</h2>
      <div className="mt-6 min-w-0">{children}</div>
    </section>
  );
}

/* How scores are calculated, as steps (Figma 8:71): indicator → pillar → composite, then a
 * note on indicators that could not be assessed. The wording is fixed here (it used to be the
 * published meta.methodology.scoring text, which this page no longer shows); every number
 * comes from the data: the indicator scale and its anchored levels, and the 0–100 range.
 * Editions that don't publish a composite drop that step and say so. Per-route scoring is
 * explained in the Indicators section; pillars being made of weighted indicators in About. */
function ScoreSteps({ p }: { p: NonNullable<Awaited<ReturnType<typeof getSiteSnapshot>>> }) {
  const { meta } = p;
  const scale = p.framework?.scale;
  const levels = [...(p.framework?.levels ?? [])].sort((a, b) => a.score - b.score);
  // the descriptions cover the named levels; the scale runs through every whole score
  const anchors = levels.length ? `, with descriptions for ${joinList(levels.map((l) => `${l.score} (${l.label})`))}` : "";
  const steps = [
    { Icon: FadersHorizontal, title: "Indicator scores",
      text: scale ? `Each indicator is scored in whole numbers from ${scale.min} to ${scale.max}${anchors}; the scores between them fall between those descriptions. A score of 0 means the route or measure is not available in that market and counts as 0; routes that do not apply are left out.` : "Each indicator is scored against defined anchors." },
    { Icon: Stack, title: "Pillar scores", text: meta.show_composite
      ? `A pillar score is the weighted average of its indicator scores, expressed in points out of the pillar's share of the overall ${meta.score_max} (for example, out of 30 for a pillar worth 30).`
      : `A pillar score is the weighted average of its indicator scores, expressed on a scale of ${meta.score_max}.` },
    ...(meta.show_composite ? [{ Icon: GlobeGrid, title: "Overall Score", text: `The overall score is the sum of the pillar scores, out of ${meta.score_max}.` }] : []),
  ];
  return (
    <div>
      <ol className="score-steps">
        {steps.map(({ Icon, title, text }, i) => (
          <li key={title} className="score-step-wrap">
            {i > 0 && <ChevronRight size={24} className="score-step-arrow" />}
            <div className="score-step">
              <Icon size={32} className="text-teal" />
              <div className="mt-4">
                <h3 className="text-body font-semibold leading-[1.5] text-ink">{title}</h3>
                <p className="mt-2 text-small leading-[19.5px] text-ink-2 num">{text}</p>
              </div>
            </div>
          </li>
        ))}
      </ol>
      {!meta.show_composite && <p className="mt-4 text-body leading-[1.5] text-ink-2">Overall Scores are not published for this edition; countries are compared pillar by pillar.</p>}
      <p className="score-note">
        <Info size={20} className="shrink-0 text-muted" />
        <span className="text-small leading-[19.5px]"><strong className="mr-1.5 font-semibold">Note:</strong>Indicators that cannot be assessed are excluded, and the remaining indicator weights are proportionately adjusted.</span>
      </p>
    </div>
  );
}

/** The kinds of source behind the scores (Figma 25:72144). */
const SOURCE_KINDS = [
  { Icon: Files, title: "Policies & regulations", text: "Official policies, legislation and regulatory frameworks." },
  { Icon: Bank, title: "Government & regulator portals", text: "Officially published data and market information." },
  { Icon: Database, title: "Public registries", text: "Publicly disclosed commitments, such as RE100 & SBTi target dashboard." },
];

/** Assumptions and limitations (Figma 27:72234; wording agreed 2026-11-26). */
const ASSUMPTIONS = [
  { Icon: FileCheck, title: "Implemented policies only", text: "Only formally announced policies that are currently in practice are considered." },
  { Icon: Scales, title: "Fair treatment of missing data", text: "Countries are not automatically penalised when comparable data is not publicly available; credible data or suitable proxies are used instead." },
  { Icon: Search, title: "Evidence-based assessment", text: "Every score is based on available credible data, while data transparency is scored separately, in its own pillar." },
];

/** "1 (Low), 3 (Moderate) and 5 (High)". */
function joinList(xs: string[]) {
  return xs.length <= 1 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`;
}

function Published({ text, what, className = "" }: { text: string; what: string; className?: string }) {
  return text.trim() ? <Prose text={text} skipLeadingHeading fullWidth className={className} /> : <Missing what={what} />;
}

function Missing({ what }: { what: string }) {
  return <p className="text-body text-muted">Not yet published for this edition: {what}.</p>;
}

/** A pillar's share of the composite: all pillar weights as one 200px bar, this pillar in
 *  full colour and the others faded (Figma 35:72330). Decorative; the text says the number. */
function PillarShareBar({ pillars, current }: { pillars: { pillar_id: string; weight: number | null }[]; current: number }) {
  return (
    <span aria-hidden className="flex h-1.5 w-[200px] max-w-[40vw]">
      {pillars.map((x, i) => (
        <span key={x.pillar_id} style={{ flex: `${x.weight ?? 0} 1 0%`, background: PILLAR_COLOURS[i % PILLAR_COLOURS.length],
          opacity: i === current ? 1 : 0.2, boxShadow: "inset 0 0 0 0.5px var(--bg)" }} />
      ))}
    </span>
  );
}

/** Pillar weights as a donut. Weights that don't sum to 1 are shown as shares of their total. */
function WeightDonut({ pillars }: { pillars: { pillar_id: string; name: string; weight: number | null }[] }) {
  const total = pillars.reduce((t, x) => t + (x.weight ?? 0), 0);
  if (total <= 0) return null;
  const size = 184, stroke = 28, r = (size - stroke) / 2, c = 2 * Math.PI * r, gap = 2;
  // each segment starts where the previous ones end
  const lens = pillars.map((x) => ((x.weight ?? 0) / total) * c);
  const starts = lens.map((_, i) => lens.slice(0, i).reduce((t, l) => t + l, 0));
  return (
    <figure style={{ flex: "0 0 auto", margin: 0 }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img"
        aria-label={`Pillar weights: ${pillars.map((x) => `${x.name} ${Math.round(((x.weight ?? 0) / total) * 1000) / 10}%`).join(", ")}`}>
        <g transform={`rotate(-90 ${size / 2} ${size / 2})`}>
          {pillars.map((x, i) => (
            <circle key={x.pillar_id} cx={size / 2} cy={size / 2} r={r} fill="none" stroke={PILLAR_COLOURS[i % PILLAR_COLOURS.length]}
              strokeWidth={stroke} strokeDasharray={`${Math.max(lens[i] - gap, 0)} ${c}`} strokeDashoffset={-starts[i]} />
          ))}
        </g>
        <text x="50%" y="47%" textAnchor="middle" style={{ fill: "var(--ink)", fontSize: 24, fontWeight: 600 }}>{pillars.length}</text>
        <text x="50%" y="59%" textAnchor="middle" style={{ fill: "var(--muted)", fontSize: 12 }}>pillars</text>
      </svg>
    </figure>
  );
}

/** The pillar weights are shown in the donut beside this text, so bracketed percentages
 *  like "(30%)" are removed from the published description here to avoid repeating them
 *  (and to keep text and chart from disagreeing if weights change). */
function withoutWeights(text: string) {
  return text.replace(/\s*\(\s*\d+(?:\.\d+)?\s*%\s*\)/g, "");
}
