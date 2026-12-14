import type { CSSProperties } from "react";

export type StripStep = { score: number; label: string };

/** Every whole score on the indicator scale, low to high, with the named levels' labels
 *  (1 Low, 2, 3 Moderate, 4, 5 High). A long scale keeps just the named levels. */
export function stripSteps(min: number, max: number, levels: { score: number; label: string }[]): StripStep[] {
  const named = new Map(levels.map((l) => [l.score, l.label]));
  const scores = max - min <= 6 ? Array.from({ length: max - min + 1 }, (_, i) => min + i) : [...named.keys()].sort((a, b) => a - b);
  return scores.map((score) => ({ score, label: named.get(score) ?? "" }));
}

const list = (xs: string[], last: string) => (xs.length <= 1 ? xs.join("") : `${xs.slice(0, -1).join(", ")} ${last} ${xs[xs.length - 1]}`);

/** The indicator scale at a glance (user request 2026-11-27): the anchor descriptions cover
 *  only the named levels (5 High, 3 Moderate, 1 Low), so this shows that the scale runs through
 *  every whole score: numbered chips joined by a line, high to low (5 4 3 2 1, the order of
 *  the table columns and sheet cards it sits above), the named levels labelled under theirs,
 *  and one line saying the scale runs in whole numbers and which levels are described (user
 *  request: no clause about 4 and 2; the strip shows them). Used above the methodology's
 *  indicator tables (`inline`: the line on the left, the strip on the right, stacked on narrow
 *  screens) and in each scoring-scale sheet (stacked). No hooks, so server and client
 *  components can both use it. */
export function ScaleStrip({ steps, inline = false, className = "", note = true }: { steps: StripStep[]; inline?: boolean; className?: string; note?: boolean }) {
  if (steps.length < 2) return null;
  const lo = steps[0].score, hi = steps[steps.length - 1].score;
  const named = steps.filter((s) => s.label).reverse();
  const between = steps.filter((s) => !s.label).reverse();
  return (
    <div className={`scale-strip ${inline ? "is-inline" : ""} ${className}`}>
      <ol aria-label={`Indicator scale, every whole score from ${hi} (highest) to ${lo} (lowest)`} className="scale-strip-steps" style={{ "--n": steps.length } as CSSProperties}>
        {[...steps].reverse().map((s) => (
          <li key={s.score}>
            <span className={`lvl lvl-${s.score}`}>{s.score}</span>
            <span className="scale-strip-label">{s.label}</span>
          </li>
        ))}
      </ol>
      {note && between.length > 0 && named.length > 0 && (
        <p className="scale-strip-note text-caption leading-[1.5] text-muted num">
          Scored in whole numbers from {lo} to {hi}. Descriptions are given for {list(named.map((s) => `${s.score} (${s.label})`), "and")}.
        </p>
      )}
    </div>
  );
}
