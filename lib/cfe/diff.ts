import type { ChangeSummary } from "@/lib/admin/types";
import type { Payload } from "@/lib/types";
import type { FMeta, Framework } from "./types";

/** Site-wide published texts, labelled by where they appear, so a wording-only upload
 *  doesn't review as "No changes". */
const TEXTS: [label: string, get: (m: FMeta) => string][] = [
  ["Index name", (m) => m.index_name],
  ["Introduction", (m) => m.intro],
  ["About the index", (m) => m.methodology.framework],
  ["How scores are calculated", (m) => m.methodology.scoring],
  ["Data sources", (m) => m.methodology.sources],
  ["Assumptions and limitations", (m) => m.methodology.assumptions],
  ["Disclaimer", (m) => m.disclaimer],
];

/** Compared as rendered: runs of whitespace collapse on the page, so they don't count. */
const norm = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").trim();
function reworded<T>(a: T, b: T, fields: (keyof T)[]) {
  return fields.some((k) => norm(a[k] as string | null) !== norm(b[k] as string | null));
}

/** Pillars or KPIs present in both versions (matched by ID) whose wording changed. */
function countReworded<T>(before: T[], after: T[], id: keyof T, fields: (keyof T)[]) {
  const prev = new Map(before.map((x) => [x[id], x]));
  return after.filter((x) => { const b = prev.get(x[id]); return b != null && reworded(b, x, fields); }).length;
}

/* What an upload changes against the version that is live (FLOW §2: "the diff is the most
 * important thing on this screen"). Counts individual judgements (a route score is one),
 * and lists the largest movements in the scores people actually see: pillar scores, 0–100. */
export function diffFrameworks(before: { framework: Framework; payload: Payload; version: number | null }, after: { framework: Framework; payload: Payload }): ChangeSummary {
  const key = (a: { country_id: string; kpi_id: string; route_id: string | null }) => `${a.country_id}|${a.kpi_id}|${a.route_id ?? ""}`;
  const prev = new Map(before.framework.assessments.map((a) => [key(a), a]));
  let scores = 0, rationales = 0;
  for (const a of after.framework.assessments) {
    const b = prev.get(key(a));
    if (!b) { if (a.score != null) scores++; continue; }
    if (b.score !== a.score) scores++;
    if (b.rationale !== a.rationale || b.finding !== a.finding) rationales++;
  }
  const src = (f: Framework) => new Set(f.sources.map((s) => `${s.country_id}|${s.kpi_id}|${s.url || s.title}`));
  const s0 = src(before.framework), s1 = src(after.framework);
  const shown = (p: Payload) => new Set(p.countries.map((c) => c.country_id));
  const c0 = shown(before.payload), c1 = shown(after.payload);

  const name = (p: Payload, id: string) => p.countries.find((c) => c.country_id === id)?.name ?? id;
  const pillarName = (id: string) => after.payload.pillars.find((p) => p.pillar_id === id)?.name ?? before.payload.pillars.find((p) => p.pillar_id === id)?.name ?? id;
  const old = new Map(before.payload.scores.map((s) => [`${s.country_id}|${s.pillar_id}`, s.score]));
  const moves = after.payload.scores
    .filter((s) => old.has(`${s.country_id}|${s.pillar_id}`) && old.get(`${s.country_id}|${s.pillar_id}`) !== s.score)
    .map((s) => ({ country: name(after.payload, s.country_id), pillar: pillarName(s.pillar_id), before: old.get(`${s.country_id}|${s.pillar_id}`)!, after: s.score }))
    .sort((a, b) => Math.abs(b.after - b.before) - Math.abs(a.after - a.before))
    .slice(0, 6);

  return {
    against_version: before.version,
    scores_changed: scores,
    rationales_edited: rationales,
    sources_added: [...s1].filter((x) => !s0.has(x)).length,
    sources_removed: [...s0].filter((x) => !s1.has(x)).length,
    countries_added: [...c1].filter((x) => !c0.has(x)).length,
    countries_removed: [...c0].filter((x) => !c1.has(x)).length,
    largest_moves: moves,
    texts_reworded: TEXTS.filter(([, get]) => norm(get(before.framework.meta)) !== norm(get(after.framework.meta))).map(([label]) => label),
    pillars_reworded: countReworded(before.framework.pillars, after.framework.pillars, "pillar_id", ["name", "description", "weight_rationale"]),
    indicators_reworded: countReworded(before.framework.kpis, after.framework.kpis, "kpi_id", ["name", "group", "description", "anchor_high", "anchor_moderate", "anchor_low"]),
  };
}

/** The summary as short phrases ("4 scores changed", "Reworded: Disclaimer"); empty when
 *  nothing changed. Shared by the version page and the publish confirmation. */
export function changeParts(c: ChangeSummary): string[] {
  const counts = ([
    [c.scores_changed, "score changed", "scores changed"], [c.rationales_edited, "rationale edited", "rationales edited"],
    [c.sources_added, "source added", "sources added"], [c.sources_removed, "source removed", "sources removed"],
    [c.countries_added, "country added", "countries added"], [c.countries_removed, "country removed", "countries removed"],
    [c.pillars_reworded ?? 0, "pillar reworded", "pillars reworded"], [c.indicators_reworded ?? 0, "indicator reworded", "indicators reworded"],
  ] as const).filter(([n]) => n > 0).map(([n, one, many]) => `${n} ${n === 1 ? one : many}`);
  const texts = c.texts_reworded ?? [];
  return texts.length ? [...counts, `Reworded: ${texts.join(", ")}`] : counts;
}
