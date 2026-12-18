"use client";
import { useEffect, useId, useState } from "react";
import { FittedTickBar, TickBar } from "@/components/ui/TickBar";
import { fmtScore, pillarPoints } from "@/lib/bands";
import { ArrowUpRight, ChevronDown } from "@/components/ui/icons";
import type { KpiLevel } from "@/lib/types";
import { KpiBreakdown, type KpiView } from "./KpiBreakdown";
import { pillarColour } from "@/components/ui/WeightPie";

export type PillarRow = {
  id: string; name: string; description: string;
  score: number | null; median: number | null;   // 0–100, as stored (bars, bands)
  /** shown as points out of the pillar's share of the overall score (2026-12-18): `weight` is
   *  the pillar's share (0–1), `outOf` its maximum (30 for a 30% pillar) */
  weight: number | null; outOf: number;
  band: { label: string; min: number; max: number; fill: string; ink: string } | null;
  rationale: string;
  references: { title: string; publisher: string; date: string | null; url: string | null }[];
  kpis?: KpiView[];                    // framework data: the KPI evidence behind the score
};
export type KpiScale = { levels: KpiLevel[]; min?: number; max: number };
type Band = { label: string; min: number; max: number; fill: string; ink?: string };

/** a 0–100 value as the points shown for this pillar */
const pts = (r: PillarRow, v: number) => pillarPoints(v, r.weight);
const diffOf = (r: PillarRow) => (r.score != null && r.median != null ? Math.round(pts(r, r.score)) - Math.round(pts(r, r.median)) : null); // from the whole numbers shown
const signed = (d: number) => `${d > 0 ? "+" : d < 0 ? "−" : "±"}${fmtScore(Math.abs(d))}`;

/** Pillar performance and its assessments in one place. The chart is the navigation:
 *  every pillar is a row (name, score, bar on the workbook scale, a marker at that
 *  pillar's own index median); choosing one shows its score, band, benchmark, the
 *  published rationale and sources beside the chart — no scrolling, no accordions.
 *  Below md the rows expand in place instead. The first scored pillar starts selected;
 *  a #pillar-id in the address selects that one. Text is shown exactly as published. */
export function PillarExplorer({ rows, min, max, legend, kpiScale }: { rows: PillarRow[]; min: number; max: number; legend: Band[]; kpiScale?: KpiScale }) {
  const uid = useId();
  const first = (rows.find((r) => r.score != null) ?? rows[0])?.id ?? null;
  const [selected, setSelected] = useState<string | null>(first);
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set());
  const [tip, setTip] = useState<string | null>(null);
  const pct = (v: number) => Math.min(100, Math.max(0, ((v - min) / (max - min)) * 100));
  const current = rows.find((r) => r.id === selected) ?? null;

  // one-off sync from the URL after hydration; selects (and expands on phones), never scrolls
  useEffect(() => {
    const h = decodeURIComponent(window.location.hash.slice(1));
    if (!h || !rows.some((r) => r.id === h)) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSelected(h);
    setExpanded(new Set([h]));
  }, [rows]);

  const choose = (id: string) => { setSelected(id); window.history.replaceState(null, "", `#${id}`); };
  const toggle = (id: string) => setExpanded((o) => { const n = new Set(o); if (n.has(id)) n.delete(id); else n.add(id); return n; });

  const label = (r: PillarRow) => r.score == null || !r.band ? `${r.name}: not scored`
    : `${r.name}: ${fmtScore(pts(r, r.score))} out of ${r.outOf}, ${r.band.label}${r.median != null ? `; index median ${fmtScore(pts(r, r.median))}, ${signed(diffOf(r)!)}` : ""}`;

  // the row's visual content (Figma "Frame 166"): name and score, then a thin bar filled to
  // the score in the band's colour, with a 2px ink line at the pillar's index median.
  const rowBody = (r: PillarRow) => (
    <>
      <span className="flex items-center gap-3 font-semibold" style={{ fontSize: 14, lineHeight: "20px" }}>
        <span className="min-w-0 flex-1 text-ink">{r.name}</span>
        {r.score != null
          ? <span className="flex shrink-0 items-baseline gap-0.5 whitespace-nowrap num"><span className="text-ink">{fmtScore(pts(r, r.score))}</span><span className="text-muted">/{r.outOf}</span></span>
          : <span className="shrink-0 font-normal text-muted">Not scored</span>}
      </span>
      {/* design refresh 2026-12-14: ticks in place of the thin bar; the taller ink tick is the index median */}
      <TickBar className="mt-2" value={r.score} max={max} colour={r.band?.fill} marker={r.median} height={14} ticks={40} />
    </>
  );

  const tooltip = (r: PillarRow) => r.score != null && r.band && (
    <div aria-hidden className="pillar-tip pointer-events-none absolute left-4 top-[calc(100%-4px)] z-20 whitespace-nowrap rounded-[4px] border border-line bg-raised px-3 py-2 text-caption shadow-soft">
      <span className="font-semibold text-ink">{r.name}</span>
      <span className="mt-0.5 block text-ink-2 num">
        {fmtScore(pts(r, r.score))}/{r.outOf} · {r.band.label}
        {r.median != null && <> · median {fmtScore(pts(r, r.median))} · <span className="font-semibold text-ink">{signed(diffOf(r)!)}</span></>}
      </span>
    </div>
  );

  return (
    <section id="performance" aria-labelledby="perf-h" className="scroll-mt-24 rule-green border-t py-10">
      <h2 id="perf-h" className="gra-h text-heading-s font-bold tracking-[-0.02em]">Pillar performance</h2>
      <p className="mt-1 text-ui text-muted">Explore each pillar&rsquo;s performance, rationale and supporting evidence.</p>

      {/* ── md and up: chart (navigation) left, the selected pillar's assessment right ── */}
      <div className="mt-6 hidden gap-8 md:grid lg:gap-12" style={{ gridTemplateColumns: "340px minmax(0, 1fr)" }}>
        {/* stays in view below the pinned country bar while the detail scrolls */}
        <div className="pillar-nav">
          <ul className="grid gap-1" onMouseLeave={() => setTip(null)}>
            {rows.map((r) => {
              const active = r.id === selected;
              return (
                <li key={r.id} className="relative">
                  <button type="button" aria-pressed={active} aria-controls={`${uid}-panel`} aria-label={label(r)}
                    onClick={() => choose(r.id)} onMouseEnter={() => setTip(r.id)} onFocus={() => setTip(r.id)} onBlur={() => setTip(null)}
                    className={`pillar-row group block w-full text-left ${active ? "is-active" : ""}`}>
                    {rowBody(r)}
                  </button>
                  {tip === r.id && tooltip(r)}
                </li>
              );
            })}
          </ul>
          <Legend bands={legend} />
        </div>

        <div id={`${uid}-panel`} className="pillar-panel min-w-0">
          {current ? <Detail key={current.id} r={current} max={max} kpiScale={kpiScale} colour={pillarColour(rows.indexOf(current))} /> : <p className="text-ui text-muted">No pillars are published.</p>}
        </div>
      </div>

      {/* ── phones: each row expands in place ── */}
      <ul className="mt-5 grid gap-1 md:hidden">
        {rows.map((r) => {
          const open = expanded.has(r.id);
          return (
            <li key={r.id} className={`pillar-m ${open ? "is-open" : ""}`}>
              <button type="button" aria-expanded={open} aria-controls={`${uid}-m-${r.id}`} aria-label={label(r)} onClick={() => toggle(r.id)}
                className="group flex w-full items-center gap-3 px-5 py-4 text-left">
                <span className="min-w-0 flex-1">{rowBody(r)}</span>
                <ChevronDown size={16} className={`shrink-0 text-muted transition-transform duration-200 motion-reduce:transition-none ${open ? "rotate-180" : ""}`} />
              </button>
              {open && <div id={`${uid}-m-${r.id}`} className="border-t border-line px-4 pb-5 pt-4"><Detail r={r} max={max} kpiScale={kpiScale} colour={pillarColour(rows.indexOf(r))} compact /></div>}
            </li>
          );
        })}
      </ul>
      <div className="md:hidden"><Legend bands={legend} /></div>
    </section>
  );
}

/** One pillar's assessment: identity, score and band, benchmark, rationale, sources. */
function Detail({ r, max, kpiScale, colour, compact = false }: { r: PillarRow; max: number; kpiScale?: KpiScale; colour: string; compact?: boolean }) {
  const d = diffOf(r);
  return (
    <div className="pillar-detail">
      {!compact && (
        <>
          <h3 className="text-heading-s font-semibold leading-tight tracking-[-0.015em] text-ink">{r.name}</h3>
          {r.description && <p className="mt-1.5 max-w-[60ch] text-ui leading-relaxed text-muted">{r.description}</p>}
        </>
      )}
      {compact && r.description && <p className="text-small leading-relaxed text-muted">{r.description}</p>}

      {/* score and band, a bar to the band's colour, then the benchmark (Figma "Frame 167").
          The bar is decorative: the numeral and band label carry the score. */}
      <div className={`w-full ${compact ? "mt-3" : "mt-5"}`}>
        {r.score != null && r.band ? (
          <>
            <p className="flex items-end justify-between gap-4">
              <span className="flex items-baseline gap-0.5 whitespace-nowrap font-semibold num">
                <span className="text-title leading-[1.1] tracking-[-0.025em] text-ink">{fmtScore(pts(r, r.score))}</span>
                <span className="text-heading-s tracking-[-0.015em] text-muted">/{r.outOf}</span>
              </span>
              <span className="band-chip" style={{ background: r.band.fill, color: r.band.ink }}>{r.band.label}</span>
            </p>
            {/* the same 3px strips on about the same pitch as the pillar list's bars (user, 2026-12-18):
                the same pitch too, so the wider bar simply has more ticks */}
            <div className="mt-3"><FittedTickBar key={r.id} value={r.score} max={max} colour={r.band.fill} marker={r.median} height={26} /></div>
            <p className="mt-2 flex flex-wrap gap-x-2 text-ui leading-[21px] text-muted num">
              <span>Index median:</span>
              {r.median != null && d != null
                ? <span className="inline-flex flex-wrap gap-x-1.5"><span className="font-semibold text-ink">{fmtScore(pts(r, r.median))}</span><span>({d === 0 ? "level with the median" : `${signed(d)} vs median`})</span></span>
                : <span>not available</span>}
            </p>
          </>
        ) : <p className="text-ui text-muted">No score is published for this pillar.</p>}
      </div>

      {r.kpis && kpiScale ? (
        <>
          {/* 17px: between the pillar name (20px) and the indicator names (15px) */}
          <h4 className="mt-6 text-lead font-semibold leading-snug tracking-[-0.01em] text-ink">Indicators <span className="num">({r.kpis.length})</span></h4>
          <div className="mt-3"><KpiBreakdown kpis={r.kpis} levels={kpiScale.levels} min={kpiScale.min} max={kpiScale.max} compact={compact} scale colour={colour} /></div>
        </>
      ) : <>
      <h4 className="label mt-6 text-muted">Assessment rationale</h4>
      {r.rationale
        ? <p className="mt-2 max-w-[70ch] whitespace-pre-line text-body leading-[1.75] text-ink-2">{r.rationale}</p>
        : <p className="mt-2 text-ui text-muted">No rationale has been published for this score.</p>}

      <h4 className="label mt-7 text-muted">Supporting sources{r.references.length > 0 && <span className="num"> · {r.references.length}</span>}</h4>
      {r.references.length === 0 ? <p className="mt-2 text-ui text-muted">No sources are listed for this score.</p> : (
        <ul className="mt-2 border-t border-line">
          {r.references.map((ref, i) => (
            <li key={i} className="border-b border-line py-3 text-ui leading-snug">
              {ref.url
                ? <a href={ref.url} target="_blank" rel="noopener noreferrer" className="group inline-flex items-start gap-1.5 font-semibold text-ink transition-colors hover:text-link">
                    <span className="underline decoration-transparent underline-offset-4 transition-[text-decoration-color] group-hover:decoration-current">{ref.title || ref.url}</span>
                    <ArrowUpRight size={14} className="mt-0.5 shrink-0 text-muted group-hover:text-link" /><span className="sr-only"> (opens in a new tab)</span>
                  </a>
                : <span className="font-semibold text-ink">{ref.title || "Untitled source"}</span>}
              <span className="mt-0.5 block text-caption text-muted">{[ref.publisher, ref.date].filter(Boolean).join(" · ") || "Publisher not stated"}</span>
            </li>
          ))}
        </ul>
      )}
      </>}
    </div>
  );
}

function Legend({ bands }: { bands: Band[] }) {
  return (
    // the median marker on its own line, the readiness bands together on the next (user request 2026-12-18)
    <div className="mt-4 grid gap-y-1.5 px-5 text-caption text-muted">
      <span className="inline-flex items-center gap-1.5"><span aria-hidden className="inline-block h-3 w-0.5 bg-ink" />Index median</span>
      <span className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5">
        {bands.map((b) => (
          <span key={b.label} className="inline-flex items-center gap-1.5">
            <span aria-hidden className="band-dot" style={{ "--chip": b.fill } as React.CSSProperties} />{b.label}
          </span>
        ))}
      </span>
    </div>
  );
}
