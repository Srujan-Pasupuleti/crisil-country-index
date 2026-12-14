"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { bandFor, fmtScore, formatAsOf } from "@/lib/bands";
import { flagOf } from "@/lib/flag";
import { COMPOSITE, compareRanks, ranksOn } from "@/lib/ranking";
import { PILLAR_COLOURS } from "@/components/ui/WeightPie";
import { TickBar } from "@/components/ui/TickBar";
import { ArcGauge } from "@/components/ui/ArcGauge";
import { useExplorer } from "./ExplorerContext";

/** True once the element has scrolled into view (and stays true): starts the load animations. */
function useInView<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [state, setState] = useState<"idle" | "armed" | "in">("idle");
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches || typeof IntersectionObserver === "undefined") { setState("in"); return; }
    setState("armed");
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setState("in"); io.disconnect(); } }, { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, state] as const;
}

/** A number that counts up to its value (700 ms, easing out) when `run` turns on or the value
 *  changes. Shows the value itself without motion (server render, reduced motion). */
function useCountUp(target: number | null, run: boolean) {
  const [v, setV] = useState(target);
  const from = useRef(0);
  useEffect(() => {
    if (target == null || !run || matchMedia("(prefers-reduced-motion: reduce)").matches) { setV(target); return; }
    const start = performance.now(), a = from.current, d = 700;
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / d), e = 1 - Math.pow(1 - k, 3);
      setV(a + (target - a) * e);
      if (k < 1) raf = requestAnimationFrame(tick); else from.current = target;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, run]);
  return v;
}

function CountUp({ value, run, armed }: { value: number | null; run: boolean; armed: boolean }) {
  const v = useCountUp(value, run);
  return <>{armed ? fmtScore(0) : v != null ? fmtScore(v) : "—"}</>;
}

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
  const [rootRef, view] = useInView<HTMLDivElement>();
  const run = view === "in", armed = view === "armed";
  // each pillar's index median, marked on its tick bar
  const medians = useMemo(() => {
    const m = new Map<string, number>();
    for (const p of pillars) {
      const xs = countries.map((x) => x.scores[p.pillar_id]).filter((x): x is number => x != null).sort((a, b) => a - b);
      if (xs.length) m.set(p.pillar_id, xs.length % 2 ? xs[(xs.length - 1) / 2] : (xs[xs.length / 2 - 1] + xs[xs.length / 2]) / 2);
    }
    return m;
  }, [pillars, countries]);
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
    // design system v2 (2026-12-14): one framed instrument panel, as on sarvam.ai: the countries
    // as a segmented row of tabs along the top, the chosen country's name, ranks and tick gauge,
    // then one hairline row per pillar with a tick bar; numbers count up and the panel rises in
    // when the section scrolls into view
    <div ref={rootRef} className="cl explore-reveal" data-view={view}>
      <p className="cl-lead">Choose a country to see its overall score, readiness level and how it performs on each pillar.</p>
      <div className="ip cl-panel">
        <nav aria-label="Assessed countries" className="cl-tabs">
          {list.map((x) => {
            const v = x.composite_score, b = v != null ? bandFor(v, meta.score_bands) : null, f = flagOf(x.iso_code);
            return (
              <button key={x.country_id} type="button" className="cl-tab" aria-pressed={x.country_id === c.country_id} onClick={() => setChosen(x.country_id)}
                aria-label={`${x.name}${ranks.has(x.country_id) ? `, rank ${ranks.get(x.country_id)}` : ""}${v != null && b ? `, overall score ${fmtScore(v)}, ${b.label}` : ""}`}>
                <span className="cl-tab-rank mono">{ranks.has(x.country_id) ? String(ranks.get(x.country_id)).padStart(2, "0") : "—"}</span>
                <span className="cl-tab-name">{f && <span aria-hidden>{f} </span>}{x.name}</span>
                {v != null && b && <span className="cl-tab-score num"><span aria-hidden className="cl-dot" style={{ background: b.fill }} />{fmtScore(v)}</span>}
              </button>
            );
          })}
        </nav>

        <div className="cl-body" aria-live="polite">
          <div className="cl-summary">
            <p className="cl-k mono">Overall score{rank ? ` · ${String(rank).padStart(2, "0")} of ${String(n).padStart(2, "0")}` : ""}</p>
            <h3 className="cl-name" key={c.country_id}>{flag && <span aria-hidden>{flag} </span>}{c.name}</h3>
            <dl className="cl-facts">
              <div><dt className="mono">Current rank</dt><dd className="num">{rank ? `${rank} of ${n}` : "Not ranked"}</dd></div>
              <div><dt className="mono">Previous ranking</dt><dd className="num">{prevText(c.country_id) ?? "Not ranked"}</dd></div>
              {best && worst && best !== worst && <>
                <div><dt className="mono">Strongest pillar</dt><dd>{best.name}</dd></div>
                <div><dt className="mono">Most room to improve</dt><dd>{worst.name}</dd></div>
              </>}
            </dl>
            <Link href={`/country/${c.slug}`} className="pill-btn">Open the {c.name} scorecard <span aria-hidden>→</span></Link>
          </div>
          <ArcGauge key={`${c.country_id}-${run}`} value={armed ? meta.score_min : comp} bands={meta.score_bands} min={meta.score_min} max={meta.score_max}
            display={<CountUp value={comp} run={run} armed={armed} />}
            label={comp != null && compBand ? `Overall score ${fmtScore(comp)} out of ${meta.score_max}, ${compBand.label}` : "No overall score"} />
        </div>

        <ol className="cl-pillars">
          {ordered.map((p, i) => {
            const v = c.scores[p.pillar_id], b = v != null ? bandFor(v, meta.score_bands) : null, w = fmtWeight(p.weight), md = medians.get(p.pillar_id) ?? null;
            return (
              <li key={p.pillar_id} className="cl-row" style={{ "--d": i } as React.CSSProperties}>
                <div className="cl-row-name">
                  <span aria-hidden className="cl-key" style={{ background: PILLAR_COLOURS[i % PILLAR_COLOURS.length] }} />
                  <span>{p.name}<span className="cl-row-meta mono">{w ? `Weight ${w}` : ""}{md != null ? ` · Median ${fmtScore(md)}` : ""}</span></span>
                </div>
                <TickBar key={`${c.country_id}-${run}`} value={armed ? 0 : v} colour={b?.fill} marker={md} height={26} ticks={56} />
                <div className="cl-row-score">
                  <span className="num"><CountUp value={v} run={run} armed={armed} /></span>
                  <span className="cl-level mono">{b && <span aria-hidden className="cl-dot" style={{ background: b.fill }} />}{b ? b.label : "No score"}</span>
                </div>
              </li>
            );
          })}
        </ol>
        <p className="cl-foot mono"><span aria-hidden className="cl-median-key" />Taller tick: index median.{" "}
          {previous ? `Previous ranking compares overall ranks with the ${formatAsOf(previous.as_of)} assessment.` : "Previous ranking will appear once an earlier assessment period has been published."}</p>
      </div>
    </div>
  );
}

