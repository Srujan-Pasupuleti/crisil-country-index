import { dashRanges, fmtKpi } from "@/lib/bands";
import { ArrowUpRight } from "@/components/ui/icons";
import { RouteTable } from "./RouteTable";
import { WeightPie, PILLAR_COLOURS, pieStarts } from "@/components/ui/WeightPie";
import type { KpiDef, KpiLevel, KpiScore } from "@/lib/types";

/* The evidence behind a pillar score: its KPIs, each with its weight, its score on the KPI
 * scale (1–5) and the level that score names (Low / Moderate / High), the finding and
 * rationale, and its sources. A KPI assessed per procurement route shows every route's
 * score and finding, each route's rationale opening under its row (RouteTable). A KPI that wasn't assessed
 * says so — it is left out of the pillar score, never counted as zero.
 * No hooks of its own (RouteTable is the one client piece), so the country page and the
 * score drawer can both use it. */

export type KpiView = { def: KpiDef; score: KpiScore | null };

const levelOf = (levels: KpiLevel[], s: number | null) => (s == null ? null : levels.find((l) => l.score === s)?.label ?? null);
/** What a KPI score is called: the level it names (Low / Moderate / High) when it is exactly a
 *  defined level of a single judgement; "route average" for a by-route KPI; else nothing. */
export const kpiScoreLabel = (levels: KpiLevel[], byRoute: boolean, s: number | null) => (byRoute ? (s == null ? null : "route average") : levelOf(levels, s));
const share = (w: number) => `${Math.round(w * 1000) / 10}%`;

/** `min` is the bottom of the KPI scale (default: its lowest defined level). */
export function KpiBreakdown({ kpis, levels, max, min, compact = false, colour = PILLAR_COLOURS[0] }: { kpis: KpiView[]; levels: KpiLevel[]; max: number; min?: number; compact?: boolean; colour?: string }) {
  if (!kpis.length) return <p className="text-ui text-muted">No KPI detail is published for this pillar.</p>;
  // each slice starts where the previous indicator's ended, so the pies read as one pie
  // of the pillar split across its rows (as on the methodology page)
  const starts = pieStarts(kpis.map((k) => k.def));
  return (
    <ol className="kpi-list">
      {kpis.map(({ def, score }, i) => {
        const s = score?.score ?? null;
        // a defined level names a judgement, not an average that happens to land on it
        const label = def.by_route ? null : levelOf(levels, s);
        const showGroup = def.group && def.group !== kpis[i - 1]?.def.group;
        return (
          <li key={def.kpi_id} className="kpi-item">
            {showGroup && <p className="kpi-group">{def.group}</p>}
            {/* heading (Figma 95:74992): name; weight as a pie in the pillar's colour and a
                percentage, then "Assessed for each procurement route" where it applies; the
                score on the right with what it is (a level, or "Route average") */}
            <div className="flex items-center gap-4">
              <div className="min-w-0 flex-1 py-px">
                <h5 className="text-small font-semibold leading-[19.5px] text-ink">{def.name}</h5>
                <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-caption leading-[18px] text-muted">
                  <span className="inline-flex items-center gap-1 font-semibold text-ink num">
                    <WeightPie share={def.weight} start={starts[i]} colour={colour} size={14} />{share(def.weight)} of the pillar
                  </span>
                  {def.by_route && <><span aria-hidden className="h-[13px] w-px bg-line" /><span>Assessed for each procurement route</span></>}
                </p>
              </div>
              <p className="w-[120px] shrink-0 text-right">
                {s == null ? <span className="text-small font-semibold text-muted">Not assessed</span> : (
                  <>
                    <span className="flex items-baseline justify-end gap-0.5 whitespace-nowrap font-semibold num">
                      <span className="text-heading-s leading-[27.5px] tracking-[-0.3px] text-ink">{fmtKpi(s)}</span>
                      <span className="text-body leading-[22.5px] text-muted">/{max}</span>
                    </span>
                    <span className="block text-caption leading-[18px] text-muted first-letter:uppercase">{label ?? (def.by_route ? "route average" : "")}</span>
                  </>
                )}
              </p>
            </div>

            {!compact && def.description && <p className="mt-2 text-small leading-relaxed text-muted">{def.description}</p>}

            {score?.routes ? (
              <RouteTable name={def.name} routes={score.routes} />
            ) : (score?.finding || score?.rationale) ? (
              // the assessment itself (finding and rationale), set apart in a card from the
              // indicator's description and its scale; tinted with the pillar's colour
              <p className="kpi-finding mt-3 whitespace-pre-line text-ui leading-relaxed text-ink-2" style={{ "--tint": colour } as React.CSSProperties}>
                {score.finding && <strong className="font-semibold text-ink">{score.finding}. </strong>}{score.rationale}
              </p>
            ) : null}

            {!compact && s != null && (def.anchors.high || def.anchors.low) && (
              <ScoringScale def={def} score={score} levels={levels} min={min ?? Math.min(...levels.map((l) => l.score))} max={max} />
            )}

            {score && score.references.length > 0 && (
              <>
              {/* same small label as "Scoring scale", so the list reads as citations */}
              <p className="mt-3 text-caption font-semibold text-muted">Sources</p>
              {/* square badges (white, grey border) that flow side by side and wrap */}
              <ul className="mt-2 flex flex-wrap gap-2">
                {score.references.map((ref, i) => (
                  <li key={i} className="max-w-full">
                    {/* with a URL the whole badge is the link (no underline); without one, plain text */}
                    {ref.url ? (
                      <a href={ref.url} target="_blank" rel="noopener noreferrer" className="src-badge src-badge-link">
                        <span className="text-link">{ref.title || ref.url}</span>
                        {ref.publisher && <span className="text-muted"> · {ref.publisher}</span>}
                        <ArrowUpRight size={12} className="ml-1 inline-block align-[-1px] text-link" /><span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    ) : (
                      <span className="src-badge">
                        <span className="text-ink-2">{ref.title}</span>
                        {ref.publisher && <span className="text-muted"> · {ref.publisher}</span>}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
              </>
            )}
          </li>
        );
      })}
    </ol>
  );
}

/** An indicator's scoring anchors as one step per score on the scale, high to low (5 High, 4,
 *  3 Moderate, 2, 1 Low; user request 2026-11-27, as on the methodology page), each with its
 *  score chip, its level name where it has one, and what it means. The workbook defines
 *  anchors only for the named levels, so the scores between them show "—" until it does.
 *  The step a single judgement sits on is labelled "This score" (not highlighted); a by-route
 *  indicator instead marks each step with how many routes scored it. A score that is no step
 *  (not a whole number) is said in words under the steps. Text only, never colour. */
function ScoringScale({ def, score, levels, min, max }: { def: KpiView["def"]; score: KpiScore | null; levels: KpiLevel[]; min: number; max: number }) {
  const lv = [...levels].sort((a, b) => b.score - a.score);
  // the anchors are named high / moderate / low: map them onto the top, middle and bottom level
  const anchorFor = (i: number) => (i === 0 ? def.anchors.high : i === lv.length - 1 ? def.anchors.low : lv.length === 3 ? def.anchors.moderate : "");
  // every whole score on the scale (just the named levels on a long scale)
  const scores = max - min <= 6 ? Array.from({ length: max - min + 1 }, (_, i) => max - i) : lv.map((l) => l.score);
  const steps = scores.map((n) => { const i = lv.findIndex((l) => l.score === n); return { score: n, label: i >= 0 ? lv[i].label : "", text: i >= 0 ? anchorFor(i) : "" }; });
  const routeScores = def.by_route ? (score?.routes ?? []).map((r) => r.score).filter((x): x is number => x != null) : [];
  const single = def.by_route ? null : score?.score ?? null;
  const countAt = (n: number) => routeScores.filter((x) => x === n).length;
  const offLevel = def.by_route ? routeScores.filter((x) => !steps.some((st) => st.score === x)).length : 0;
  const between = single != null && !steps.some((st) => st.score === single)
    ? (() => { const above = steps.filter((st) => st.score > single).at(-1); const below = steps.find((st) => st.score < single); return above && below ? `${below.label || below.score} and ${above.label || above.score}` : null; })()
    : null;
  return (
    <div className="kpi-scale-wrap mt-3">
      <p className="text-caption font-semibold text-muted">Scoring scale</p>
      <ul className="kpi-scale" style={{ "--steps": steps.length } as React.CSSProperties}>
        {steps.map((st) => {
          // label only a single judgement's step; routes spread over levels, so they get counts
          const on = !def.by_route && single === st.score;
          const n = countAt(st.score);
          return (
            <li key={st.score}>
              <span className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                <span className="inline-flex items-center gap-1.5 text-caption font-semibold text-ink">
                  <span className={`lvl lvl-${st.score}`}>{st.score}</span>{st.label}{!st.label && <span className="sr-only">: between the named levels</span>}
                </span>
                {on && <span className="whitespace-nowrap text-caption font-semibold text-ink">This score</span>}
                {def.by_route && n > 0 && <span className="text-caption font-semibold text-ink num">{n} route{n === 1 ? "" : "s"}</span>}
              </span>
              <span className="mt-4 block text-caption leading-relaxed text-ink-2 first-letter:uppercase">{dashRanges(st.text) || "—"}</span>
            </li>
          );
        })}
      </ul>
      {between && <p className="mt-1.5 text-caption text-muted num">Scored {fmtKpi(single!)}: between {between}.</p>}
      {offLevel > 0 && <p className="mt-1.5 text-caption text-muted num">{offLevel} route{offLevel === 1 ? "" : "s"} scored between the steps.</p>}
    </div>
  );
}
