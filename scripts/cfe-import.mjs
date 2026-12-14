// One-off conversion of the client's working assessment sheet (a country tab plus a
// "Scoring methodology" tab) into the framework data shape
// (lib/cfe/types.ts). Its output pre-fills the upload template; from then on analysts edit
// the template, not this layout.
//
//   node scripts/cfe-import.mjs "<crisil workbook>.xlsx" [out.json] [--base <framework.json>] [--as-of YYYY-MM]
//
// Every tab except "Scoring methodology" / "Framework" is one country (tab name = country
// name in .data/cfe/import-settings.json). With --base, the site's wording (index name,
// intro, methodology texts, levels, bands), routes and countries come from that framework
// (e.g. the live version), and only pillars' weight rationales, KPIs, scores and sources
// come from the workbook.
//
// The output contains client data: it is written under .data/ (git-ignored) by default.
// Conversion rules, applied verbatim from the sheet unless noted:
//   - KPI rows = rows with a weight in column B below a pillar row (pillar weight in B).
//   - By-route KPIs: score pairs in F/G, H/I, J/K, L/M, N/O, P/Q (route names in row 2).
//   - Other KPIs: text in E, score in R.
//   - A score of 0 means the route is "Not available" in that market and counts as 0 in the
//     route average, as in Crisil's own formulas (from the 1 Dec 2026 findings workbook).
//   - Text instead of a score ("Not applicable", "NA") means no score: left out of averages.
//   - "Finding – rationale" text is split at the first " - " or ": " when the lead is short.
//   - Sources (column U): one per line, "Publisher - title or URL".
import ExcelJS from "exceljs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const argv = process.argv.slice(2);
const opt = (k) => { const i = argv.indexOf(k); if (i < 0) return null; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const baseArg = opt("--base"), asOfArg = opt("--as-of");
const [input, outArg] = argv;
if (!input) { console.error('Usage: node scripts/cfe-import.mjs "<workbook>.xlsx" [out.json]'); process.exit(1); }
const out = outArg ?? path.join(".data", "cfe", "framework.json");

const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile(input);

const text = (v) => {
  if (v == null) return "";
  if (typeof v === "object") {
    if ("richText" in v) return v.richText.map((r) => r.text).join("");
    if ("result" in v) return text(v.result);
    if ("text" in v) return String(v.text);
  }
  return String(v);
};
const clean = (s) => text(s).replace(/\r/g, "").replace(/[ \t]+\n/g, "\n").replace(/\s+$/g, "").trim();
const num = (v) => { const t = text(v).trim(); if (t === "") return null; const n = Number(t); return Number.isFinite(n) ? n : null; };
const slug = (s) => s.toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");

/** "Available and viable - An established route…" → finding + rationale. */
function split(s) {
  const m = s.match(/^(.{3,70}?)(?:\s+[-–]\s+|:\s+)([\s\S]+)$/);
  if (m && !/[.!?]$/.test(m[1])) return { finding: m[1].trim(), rationale: m[2].trim() };
  // a short verdict on its own ("Available", "Not applicable") is the finding
  if (s && s.length <= 40 && !/[.!?]$/.test(s)) return { finding: s.trim(), rationale: "" };
  return { finding: "", rationale: s };
}

/** "5 = broad suite…; 3 = several…; 1 = very limited" → anchors. */
function anchors(s) {
  const a = { high: "", moderate: "", low: "" };
  for (const m of s.matchAll(/([135])\s*=\s*([^;]+?)(?=;?\s*[135]\s*=|$)/g)) a[{ 5: "high", 3: "moderate", 1: "low" }[m[1]]] = m[2].trim().replace(/[;.]$/, "").trim();
  return a;
}

/** Column U: one source per link. "Label - 1. https://…" starts a group; numbered lines that
 *  follow ("2. https://…") keep that label; several links on one line become several sources.
 *  Links to files on someone's own computer (file:///…) are not published: only the
 *  document's name is kept, without the link or the path. */
function sources(cell) {
  const out = [];
  let label = "";
  for (const raw of clean(cell).split("\n").map((l) => l.trim()).filter(Boolean)) {
    const m = raw.match(/^(.*?)\s+[-–]\s+(.*)$/);
    let rest = raw;
    if (m && !/^\d+\.?$/.test(m[1].trim()) && !/^(https?|file):/.test(m[1].trim())) { label = m[1].trim(); rest = m[2]; }
    else if (!/^\d+\.\s/.test(raw) && !/^(https?|file):/.test(raw)) { label = ""; }
    rest = rest.replace(/^\d+\.\s*/, "").trim();
    const links = rest.match(/(https?|file):\/\/[^\s,]+/g) ?? [];
    if (!links.length) { if (rest) out.push({ title: rest.replace(/[,;]+$/, ""), publisher: label, url: "", published_date: null }); continue; }
    for (let url of links) {
      url = url.replace(/[,;]+$/, "");
      if (url.startsWith("file:")) {
        const name = decodeURIComponent(url.split("/").pop() || "").trim();
        out.push({ title: name || "Document", publisher: label, url: "", published_date: null });
        continue;
      }
      let host = url; try { host = new URL(url).hostname.replace(/^www\./, ""); } catch {}
      out.push({ title: host, publisher: label, url, published_date: null });
    }
  }
  return out;
}

// pillar weight rationales, in order
const method = wb.getWorksheet("Scoring methodology");
const rationales = [];
method.eachRow((row, i) => { if (i > 1 && clean(row.getCell(1).value)) rationales.push({ name: clean(row.getCell(1).value), weight: num(row.getCell(2).value), text: clean(row.getCell(3).value) }); });

const sheets = wb.worksheets.filter((w) => !["Framework", "Scoring methodology"].includes(w.name.trim()));
const sheet = sheets[0];
const ROUTE_COLS = [["F", "G"], ["H", "I"], ["J", "K"], ["L", "M"], ["N", "O"], ["P", "Q"]];
const routes = ROUTE_COLS.map(([c], i) => {
  const name = clean(sheet.getCell(`${c}2`).value).replace(/\s*\(.*?\)\s*$/, "");
  return { route_id: slug(name), name, display_order: i + 1 };
});

// Engagement-specific settings (markets, index name, methodology wording) are client
// material: they live in git-ignored .data/cfe/import-settings.json, not in this script.
const settings = JSON.parse(await readFile(path.join(".data", "cfe", "import-settings.json"), "utf8").catch(() => "{}"));
const COUNTRIES = (settings.countries ?? []).map((c, i) => ({ ...c, display_order: i + 1, summary: "" }));
const pillars = [], kpis = [], assessments = [], srcs = [];
for (const [si, sheet] of sheets.entries()) {
const countryName = sheet.name.trim();
const country = COUNTRIES.find((c) => c.name === countryName);
if (!country) throw new Error(`Sheet "${countryName}" isn’t in .data/cfe/import-settings.json countries`);
const first = si === 0; // pillars and KPIs are defined by the first country tab; the others must match
let pillar = null, group = null, pi = 0, ki = 0;
for (let r = 2; r <= sheet.rowCount; r++) {
  const a = clean(sheet.getCell(`A${r}`).value), b = num(sheet.getCell(`B${r}`).value);
  if (!a) continue;
  if (/^[IVX]+\.\s/.test(a)) {
    const name = a.replace(/^[IVX]+\.\s*/, "").trim();
    if (!first) { pillar = pillars[pi++]; if (!pillar || pillar.pillar_id !== slug(name)) throw new Error(`${countryName}: pillar "${name}" doesn’t match the first tab`); group = null; continue; }
    const why = rationales.find((x) => x.name.toLowerCase() === name.toLowerCase());
    pillar = { pillar_id: slug(name), name, description: "", weight: b, weight_rationale: why?.text ?? "", display_order: pillars.length + 1 };
    pillars.push(pillar); pi++; group = null; continue;
  }
  if (/^\d+\.\s/.test(a)) { group = a.replace(/^\d+\.\s*/, "").trim(); continue; }
  if (b == null || !pillar) continue;
  const name = a.replace(/\*+$/, "").trim();
  let kpi;
  if (first) {
    const byRoute = ROUTE_COLS.some(([d, s]) => num(sheet.getCell(`${s}${r}`).value) != null || clean(sheet.getCell(`${d}${r}`).value) !== "");
    const an = anchors(clean(sheet.getCell(`D${r}`).value));
    kpi = { kpi_id: slug(name), pillar_id: pillar.pillar_id, name, group, description: clean(sheet.getCell(`C${r}`).value), weight: b,
      anchor_high: an.high, anchor_moderate: an.moderate, anchor_low: an.low, by_route: byRoute, display_order: kpis.length + 1 };
    kpis.push(kpi); ki++;
  } else {
    kpi = kpis.find((k) => k.kpi_id === slug(name));
    if (!kpi) throw new Error(`${countryName}: KPI "${name}" isn’t on the first tab`);
    if (Math.abs(kpi.weight - b) > 1e-9) throw new Error(`${countryName}: KPI "${name}" has weight ${b}, first tab has ${kpi.weight}`);
  }
  const byRoute = kpi.by_route;
  if (byRoute) {
    ROUTE_COLS.forEach(([d, s], i) => {
      const score = num(sheet.getCell(`${s}${r}`).value);
      assessments.push({ country_id: country.country_id, kpi_id: kpi.kpi_id, route_id: routes[i].route_id, score, ...split(clean(sheet.getCell(`${d}${r}`).value)) });
    });
  } else {
    const score = num(sheet.getCell(`R${r}`).value);
    assessments.push({ country_id: country.country_id, kpi_id: kpi.kpi_id, route_id: null, score, ...split(clean(sheet.getCell(`E${r}`).value)) });
  }
  for (const s of sources(sheet.getCell(`U${r}`).value)) srcs.push({ country_id: country.country_id, kpi_id: kpi.kpi_id, route_id: null, ...s });
}
}

const pillarList = pillars.map((p) => `${p.name} (${p.weight}%)`).join(", ");
const routeList = routes.map((x) => x.name).join(", ");
const fill = (t) => (t ?? "").replaceAll("{pillars}", pillarList).replaceAll("{routes}", routeList);
const m = settings.meta ?? {};
const framework = {
  meta: {
    index_name: m.index_name ?? "Country Index", as_of: m.as_of ?? new Date().toISOString().slice(0, 7),
    intro: fill(m.intro), disclaimer: m.disclaimer ?? "This index is not a credit rating.",
    methodology: { framework: fill(m.methodology?.framework), scoring: fill(m.methodology?.scoring), sources: fill(m.methodology?.sources), assumptions: fill(m.methodology?.assumptions) },
    scale_min: 1, scale_max: 5,
    levels: m.levels ?? [{ score: 1, label: "Low" }, { score: 3, label: "Moderate" }, { score: 5, label: "High" }],
    bands: m.bands ?? [{ min: 0, max: 39, label: "Low" }, { min: 40, max: 69, label: "Moderate" }, { min: 70, max: 100, label: "High" }],
    show_composite: true,
    sample: false,
  },
  pillars, kpis, routes, countries: COUNTRIES, assessments, sources: srcs,
};

if (baseArg) {
  const base = JSON.parse(await readFile(baseArg, "utf8"));
  framework.meta = { ...base.meta, as_of: asOfArg ?? base.meta.as_of, sample: false };
  // keep the site's route ids and names (the sheet's headers vary by tab, e.g. "RECs")
  if (base.routes.length !== routes.length) throw new Error("Route count differs from the base framework");
  const idMap = Object.fromEntries(routes.map((x, i) => [x.route_id, base.routes[i].route_id]));
  framework.routes = base.routes;
  for (const a of framework.assessments) if (a.route_id) a.route_id = idMap[a.route_id];
  framework.countries = base.countries;
  // pillar names and descriptions as the site shows them; weights and rationales from the sheet
  framework.pillars = framework.pillars.map((p) => { const b = base.pillars.find((x) => x.pillar_id === p.pillar_id); return b ? { ...p, name: b.name, description: b.description || p.description } : p; });
} else if (asOfArg) framework.meta.as_of = asOfArg;

await mkdir(path.dirname(out), { recursive: true });
await writeFile(out, JSON.stringify(framework, null, 2) + "\n");
console.log(`${sheets.map((x) => x.name.trim()).join(", ")}: ${pillars.length} pillars, ${kpis.length} KPIs (${kpis.filter((k) => k.by_route).length} by route), ${assessments.length} assessments, ${srcs.length} sources → ${out}`);
