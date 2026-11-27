// The review step's change summary (lib/cfe/diff.ts): wording-only uploads must not review
// as "No changes" (2026-11-26: a reworded scoring paragraph showed as no changes).
import { test } from "node:test";
import assert from "node:assert/strict";
import { changeParts, diffFrameworks } from "../lib/cfe/diff.ts";
import { toPayload } from "../lib/cfe/compute.ts";
import { framework } from "./fixture.mjs";

const copy = () => structuredClone(framework);
const diff = (after) => diffFrameworks({ framework, payload: toPayload(framework), version: 5 }, { framework: after, payload: toPayload(after) });

test("an identical upload has no changes", () => {
  const c = diff(copy());
  assert.deepEqual(c.texts_reworded, []);
  assert.equal(c.pillars_reworded, 0);
  assert.equal(c.indicators_reworded, 0);
  assert.deepEqual(changeParts(c), []);
});

test("reworded methodology and site texts are named by where they appear", () => {
  const f = copy();
  f.meta.methodology.scoring = "Each pillar is made up of weighted indicators (KPIs) and each KPI is scored on a scale of 1 to 5.";
  f.meta.disclaimer = "Not a credit rating.";
  const c = diff(f);
  assert.deepEqual(c.texts_reworded, ["How scores are calculated", "Disclaimer"]);
  assert.equal(c.scores_changed, 0);
  assert.deepEqual(changeParts(c), ["Reworded: How scores are calculated, Disclaimer"]);
});

test("whitespace-only edits don't count (the page collapses them)", () => {
  const f = copy();
  f.meta.methodology.framework = `  ${framework.meta.methodology.framework}\n`;
  f.kpis[0].description = `${framework.kpis[0].description}   `;
  const c = diff(f);
  assert.deepEqual(c.texts_reworded, []);
  assert.equal(c.indicators_reworded, 0);
});

test("pillar and indicator wording changes are counted alongside score changes", () => {
  const f = copy();
  f.pillars[1].description = "Corporate demand for renewable electricity.";
  f.kpis[0].anchor_high = "broad suite of commercially viable routes";
  f.kpis[4].name = "Share of RE in total C&I consumption";
  f.assessments.find((a) => a.kpi_id === "m2").score = 5;
  const c = diff(f);
  assert.equal(c.pillars_reworded, 1);
  assert.equal(c.indicators_reworded, 2);
  assert.deepEqual(changeParts(c), ["1 score changed", "1 pillar reworded", "2 indicators reworded"]);
});

test("summaries stored before wording was tracked still read", () => {
  const old = { against_version: 4, scores_changed: 3, rationales_edited: 0, sources_added: 1, sources_removed: 0, countries_added: 0, countries_removed: 0, largest_moves: [] };
  assert.deepEqual(changeParts(old), ["3 scores changed", "1 source added"]);
});
