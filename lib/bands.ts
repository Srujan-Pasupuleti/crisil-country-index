import type { ScoreBand } from "./types";

/* Score → band. Thresholds and labels always come from meta.score_bands (the
 * workbook); only the colour ramp lives here, so a brand kit or a different number
 * of bands needs no component changes. TODO(decision): score format — numeric
 * 0–100 in five bands is the CONTEXT §5 default; a 1–5 scale is a workbook edit.
 *
 * Ramp: one calm five-step sequence, the same in both themes — mist sage → soft green →
 * sage green → muted teal → deep teal. Lightness strictly decreases so order reads without
 * hue; nothing is a saturated lime or a bright blue. Each step names the text colour that
 * passes WCAG AA on it (dark ink on the three light steps ≥5:1; white on the two deep steps ≥5.8:1). The maps keep Limited
 * apart from the sea and from unassessed land by hue, coastlines and a hatch, not by
 * changing the band. Not red-to-green, per TECH_SPEC §10. */
// 2026-11-26: every step deepened (previously #DCE8D6 #B5D4A0 #86B988 #378176 #17645E) so the
// bands read more clearly on white; the middle band now meets 3:1 against white (WCAG 1.4.11).
// 2026-11-27: each fill is a CSS variable with the ramp colour as its fallback, so one page can
// restyle the bands in CSS alone (the hero comparison's Version 5, globals.css). Nothing else
// defines --band-1…5, so every other page shows exactly these colours. A restyle must keep
// each step's lightness side, so the ink named here stays readable on it.
// 2026-12-02: GRA greens only (light lime → GRA green → deep forest), so a green always means a
// readiness level. (Since 2026-12-14 the third pillar is GRA green (#95c11f since 2026-12-15), at the user's
// choice, so green is no longer exclusive to readiness levels.) With three bands
// the site shows steps 1, 3, 5. Since 2026-12-14 (user's choice): Low light orange #f79424
// (charcoal 5.4:1), Moderate yellow #f2c900 (7.7:1), High GRA green #95c11f (5.6:1, since 2026-12-15); all
// charcoal text. The levels now read by hue (orange → yellow → green), not by lightness.
const RAMP = [
  { fill: "var(--band-1, #f79424)", ink: "#353535" },
  { fill: "var(--band-2, #f5ae12)", ink: "#353535" },
  { fill: "var(--band-3, #f2c900)", ink: "#353535" },
  { fill: "var(--band-4, #bfc831)", ink: "#353535" },
  { fill: "var(--band-5, #95c11f)", ink: "#353535" },
] as const;

export type Band = ScoreBand & { index: number; fill: string; ink: string };

export function bandColour(index: number, count: number) {
  const step = count <= 1 ? 0 : Math.round((index * (RAMP.length - 1)) / (count - 1));
  return RAMP[step];
}

export function bandFor(score: number, bands: ScoreBand[]): Band {
  // Bands use whole-number edges (e.g. 0-39, 40-59). A decimal composite such as
  // 39.6 falls in the gap, so it is compared against the next band's minimum.
  let index = bands.findIndex((b, i) => score >= b.min && (i === bands.length - 1 || score < bands[i + 1].min));
  if (index === -1) index = score < bands[0].min ? 0 : bands.length - 1;
  return { ...bands[index], index, ...bandColour(index, bands.length) };
}

export function allBands(bands: ScoreBand[]): Band[] {
  return bands.map((b, i) => ({ ...b, index: i, ...bandColour(i, bands.length) }));
}

/** Scores (0–100) are shown as whole numbers everywhere on the public site; ranks, bands and
 *  comparisons still use the exact score. */
export const fmtScore = (n: number) => String(Math.round(n));
/** Pillar scores are shown as points out of the pillar's share of the overall score (user,
 *  2026-12-18): a pillar weighted 30% scores out of 30, so the pillars add up to the overall
 *  score out of 100 (India: 23/30 on policy and regulation). Scores are stored 0–100 per pillar
 *  (bands, colours and bars still use that); these convert for display. Without a weight a
 *  pillar keeps the full scale. */
export const pillarOutOf = (weight: number | null | undefined, max: number) => (weight != null ? Math.round(weight * max) : max);
export const pillarPoints = (v: number, weight: number | null | undefined) => (weight != null ? v * weight : v);
/** KPI scores (the 1–5 scale, often a route average such as 4.2) keep one decimal. */
export const fmtKpi = (n: number) => { const r = Math.round(n * 10) / 10; return Number.isInteger(r) ? String(r) : r.toFixed(1); };

export function formatAsOf(asOf: string) {
  const [y, m] = asOf.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
}

/** The reporting period, short: "2026-11" → "Nov 2026" (en-US, so September is "Sep"). */
export function formatAsOfShort(asOf: string) {
  const [y, m] = asOf.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
}

/** Counts in running text are written as words up to nine ("three readiness bands");
 *  labels and stats keep digits ("4 pillars"). */
const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
export const countWord = (n: number) => (Number.isInteger(n) && n >= 0 && n < WORDS.length ? WORDS[n] : String(n));

/** Number ranges typed with a hyphen in workbook text ("3-5%") are shown with an en dash ("3–5%"). */
export const dashRanges = (t: string) => (t ? t.replace(/(\d)\s?-\s?(\d)/g, "$1–$2") : t);
