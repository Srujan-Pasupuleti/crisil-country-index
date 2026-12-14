"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { bandFor, fmtScore, formatAsOf } from "@/lib/bands";
import { flagOf } from "@/lib/flag";
import { COMPOSITE, compareRanks, ranksOn } from "@/lib/ranking";
import { PILLAR_COLOURS } from "@/components/ui/WeightPie";
import { TickBar } from "@/components/ui/TickBar";
import { ArcGauge } from "@/components/ui/ArcGauge";
import { useExplorer } from "./ExplorerContext";

/** Version 3 of the Country Explorer (client request 2026-12-03: "remove the map and just show
 *  the data of the respective country"; option B of the four mock-ups). A list of the assessed
 *  countries in composite rank order — rank, flag, name, previous ranking and composite chip —
 *  beside a detail panel for the chosen one: composite score and band, rank now and previous
 *  ranking, a tile per pillar (score, band bar, weight), its strongest pillar and the one with
 *  most room to improve, and a link to the full country page. The first country is chosen on
 *  load. Built from the site's tokens and chips only (globals.css "Version 3 explorer").
 *  The map version is kept: ExploreWorkspace layout="map" (the /v1 page). */
export function CountryListView() {
  const { summary } = useExplorer();
  const { meta, pillars, countries, previous } = summary;
  const ordered = useMemo(() => [...pillars].sort((a, b) => a.display_order - b.display_order), [pillars]);
  const ranks = useMemo(() => ranksOn(countries, COMPOSITE), [countries]);
  const changes = useMemo(() => compareRanks(countries, previous, COMPOSITE), [countries, previous]);
  const list = useMemo(() => [...countries].sort((a, b) => (ranks.get(a.country_id) ?? 1e9) - (ranks.get(b.country_id) ?? 1e9) || a.name.localeCompare(b.name)), [countries, ranks]);
  const [chosen, setChosen] = useState<string | null>(list[0]?.country_id ?? null);
  const c = list.find((x) => x.country_id === chosen) ?? list[0];
  const n = ranks.size;
  const weighted = ordered.filter((p) => p.weight != null);
  const asShare = weighted.length > 0 && Math.abs(weighted.reduce((t, p) => t + p.weight!, 0) - 1) < 0.001;
  const fmtWeight = (w: number | null) => (w == null ? null : asShare ? `${Math.round(w * 1000) / 10}%` : String(w));
  const prevText = (id: string) => { const ch = changes.get(id); return ch && ch.previous != null ? `${ch.previous} of ${ch.previousOf}` : null; };
  if (!c) return null;

  const comp = c.composite_score;
  const compBand = comp != null ? bandFor(comp, meta.score_bands) : null;
  const scored = ordered.filter((p) => c.scores[p.pillar_id] != null);
  const best = scored.reduce<typeof scored[number] | null>((m, p) => (!m || c.scores[p.pillar_id] > c.scores[m.pillar_id] ? p : m), null);
  const worst = scored.reduce<typeof scored[number] | null>((m, p) => (!m || c.scores[p.pillar_id] < c.scores[m.pillar_id] ? p : m), null);
  const flag = flagOf(c.iso_code);
  const rank = ranks.get(c.country_id);

  return (
    <div className="cl explore-reveal">
      <p className="cl-lead">Choose a country to see its overall score, readiness level and how it performs on each pillar.</p>
      <div className="cl-split">
        <nav aria-label="Assessed countries">
          <p className="cl-label">Country rankings</p>
          <ul className="cl-opts">
            {list.map((x) => {
              const v = x.composite_score, b = v != null ? bandFor(v, meta.score_bands) : null, f = flagOf(x.iso_code), p = prevText(x.country_id);
              return (
                <li key={x.country_id}>
                  <button type="button" className="cl-opt" aria-pressed={x.country_id === c.country_id} onClick={() => setChosen(x.country_id)}>
                    <span className="cl-rank num" style={{ fontSize: "var(--fs-small)", fontWeight: 600, color: "var(--muted)", minWidth: 24 }}>{ranks.has(x.country_id) ? `#${ranks.get(x.country_id)}` : "—"}</span>
                    <span className="cl-opt-name">{f && <span aria-hidden>{f} </span>}{x.name}
                      <span className="cl-opt-prev">Previous: {p ?? "Not ranked"}</span></span>
                    {v != null && b && <span className="rank-score num" style={{ "--chip": b.fill, "--chip-ink": b.ink } as React.CSSProperties}
                      aria-label={`overall score ${fmtScore(v)}, ${b.label}`}>{fmtScore(v)}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="cl-detail" aria-live="polite">
          {/* design refresh 2026-12-14: the overall score as a tick gauge beside the name and ranks */}
          <div className="cl-head">
            <div className="min-w-0">
              <p className="cl-label">{rank ? `#${rank} of ${n} · ` : ""}Overall Score</p>
              <h3 className="cl-name">{flag && <span aria-hidden>{flag} </span>}{c.name}</h3>
              <dl className="cl-prev">
                <dt>Current rank</dt><dd className="num" style={{ fontSize: "inherit", fontWeight: 600 }}>{rank ? `${rank} of ${n}` : "Not ranked"}</dd>
                <dt>Previous ranking</dt><dd className={prevText(c.country_id) ? "num" : "cl-none"}>{prevText(c.country_id) ?? "Not ranked"}</dd>
              </dl>
            </div>
            <ArcGauge key={c.country_id} value={comp} bands={meta.score_bands} min={meta.score_min} max={meta.score_max}
              label={comp != null && compBand ? `Overall score ${fmtScore(comp)} out of ${meta.score_max}, ${compBand.label}` : "No overall score"} />
          </div>
          <div className="cl-tiles">
            {ordered.map((p, i) => {
              const v = c.scores[p.pillar_id], b = v != null ? bandFor(v, meta.score_bands) : null, w = fmtWeight(p.weight);
              return (
                <div key={p.pillar_id} className="cl-tile">
                  <p className="cl-tile-name" style={{ fontSize: 16, lineHeight: 1.35, fontWeight: 600, color: "var(--ink)" }}><span aria-hidden className="cl-key" style={{ background: PILLAR_COLOURS[i % PILLAR_COLOURS.length] }} />{p.name}</p>
                  <p className="cl-tile-score num" style={{ fontSize: 28, lineHeight: 1, margin: "8px 0 10px", letterSpacing: "-0.02em" }}>{v != null ? fmtScore(v) : "—"}</p>
                  <TickBar key={c.country_id} value={v} colour={b?.fill} />
                  {/* under the bar: weight on the left, readiness level at the right end */}
                  <div className="cl-bar-under" style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12, marginTop: 8 }}>
                    <span className="cl-meta" style={{ marginTop: 0 }}>{w ? `Weight ${w}` : ""}</span>
                    <span className="cl-bar-level" style={{ marginLeft: "auto", textAlign: "right" }}>{b ? b.label : "No score"}</span>
                  </div>
                </div>
              );
            })}
          </div>
          {best && worst && best !== worst && (
            <dl className="cl-notes">
              <div><dt>Strongest pillar</dt><dd>{best.name} ({fmtScore(c.scores[best.pillar_id])})</dd></div>
              <div><dt>Most room to improve</dt><dd>{worst.name} ({fmtScore(c.scores[worst.pillar_id])})</dd></div>
            </dl>
          )}
          <Link href={`/country/${c.slug}`} className="cl-link">Open the full {c.name} profile <span aria-hidden>→</span></Link>
        </div>
      </div>
      <p className="cl-foot">{previous ? `Previous ranking compares overall ranks with the ${formatAsOf(previous.as_of)} assessment.` : "Previous ranking will appear once an earlier assessment period has been published."}</p>
    </div>
  );
}

