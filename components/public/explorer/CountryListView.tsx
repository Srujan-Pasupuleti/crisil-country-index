"use client";
import { PillarIcon } from "@/components/i2/PillarIcon";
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
    // design refresh 2026-12-14 (user feedback): a grey band holding elevated white cards and one
    // navy feature card, bento-style, with load animations when the section comes into view
    <div ref={rootRef} className="cl explore-reveal" data-view={view}>
      <p className="cl-lead">Choose a country to see its overall score, readiness level and how it performs on each pillar.</p>
      <div className="cl-bento">
        <nav aria-label="Assessed countries" className="cl-card cl-list" style={{ "--d": 0 } as React.CSSProperties}>
          <ul className="cl-opts">
            {list.map((x) => {
              const v = x.composite_score, b = v != null ? bandFor(v, meta.score_bands) : null, f = flagOf(x.iso_code), p = prevText(x.country_id);
              return (
                <li key={x.country_id}>
                  <button type="button" className="cl-opt" aria-pressed={x.country_id === c.country_id} onClick={() => setChosen(x.country_id)}>
                    <span className="cl-rank num">{ranks.has(x.country_id) ? `#${ranks.get(x.country_id)}` : "—"}</span>
                    <span className="cl-opt-name">{f && <span aria-hidden>{f} </span>}{x.name}
                      {previous && <span className="cl-opt-prev">Previous: {p ?? "Not ranked"}</span>}</span>
                    {v != null && b && <span className="rank-score num" style={{ "--chip": b.fill, "--chip-ink": b.ink } as React.CSSProperties}
                      aria-label={`overall score ${fmtScore(v)}, ${b.label}`}>{fmtScore(v)}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
          {/* only once there is an earlier period to compare with (2026-12-14: no repeated "not ranked" notes) */}
          {previous && <p className="cl-foot">Previous ranking compares overall ranks with the {formatAsOf(previous.as_of)} assessment.</p>}
        </nav>

        <div className="cl-card cl-feature" aria-live="polite" style={{ "--d": 1 } as React.CSSProperties}>
          <div aria-hidden className="cl-feature-bg" />
          <div className="cl-head">
            <div className="min-w-0">
              <p className="cl-label">{rank ? `#${rank} of ${n} · ` : ""}Overall Score</p>
              <h3 className="cl-name" key={c.country_id}>{flag && <span aria-hidden>{flag} </span>}{c.name}</h3>
              {/* the previous period's overall score (user request 2026-12-18; was "Previous
                  ranking"): as published for that period, or "—" until an earlier assessment
                  period of the same kind (real vs sample) exists. Nothing is inferred. */}
              {(() => {
                const pv = previous?.countries.find((x) => x.country_id === c.country_id)?.composite_score ?? null;
                return (
                  <dl className="cl-prev">
                    <dt>Previous score</dt>
                    <dd className={pv != null ? "num" : "cl-none"} title={previous ? undefined : "No earlier assessment period has been published yet."}>
                      {pv != null ? <>{fmtScore(pv)}<span className="cl-prev-of">/{meta.score_max}</span></>
                        : previous ? "Not assessed"
                        : <><span aria-hidden>—</span><span className="sr-only">Not available: no earlier assessment period has been published yet.</span></>}
                    </dd>
                  </dl>
                );
              })()}
              <Link href={`/country/${c.slug}`} className="cl-cta">Open the full profile <span aria-hidden>→</span></Link>
            </div>
            <ArcGauge key={`${c.country_id}-${run}`} value={armed ? meta.score_min : comp} bands={meta.score_bands} min={meta.score_min} max={meta.score_max}
              display={<CountUp value={comp} run={run} armed={armed} />}
              label={comp != null && compBand ? `Overall score ${fmtScore(comp)} out of ${meta.score_max}, ${compBand.label}` : "No overall score"} />
          </div>
        </div>

        {ordered.map((p, i) => {
          const v = c.scores[p.pillar_id], b = v != null ? bandFor(v, meta.score_bands) : null, w = fmtWeight(p.weight), md = medians.get(p.pillar_id) ?? null;
          return (
            <div key={p.pillar_id} className="cl-card cl-tile" style={{ "--d": 2 + i } as React.CSSProperties}>
              <p className="cl-tile-name"><PillarIcon name={p.name} colour={PILLAR_COLOURS[i % PILLAR_COLOURS.length]} />{p.name}</p>
              <div className="cl-tile-row">
                <p className="cl-tile-score num"><CountUp value={v} run={run} armed={armed} /><span>/{meta.score_max}</span></p>
                <span className="cl-bar-level">{b && <span aria-hidden className="cl-band-dot" style={{ background: b.fill }} />}{b ? b.label : "No score"}</span>
              </div>
              <TickBar key={`${c.country_id}-${run}`} value={armed ? 0 : v} colour={b?.fill} marker={md} height={30} ticks={40} />
              <div className="cl-bar-under">
                <span className="cl-meta">{w ? `Weight ${w}` : ""}</span>
                {md != null && <span className="cl-meta"><span aria-hidden className="cl-median-key" />Index median {fmtScore(md)}</span>}
              </div>
            </div>
          );
        })}

        {/* strongest / most room to improve removed 2026-12-14: the pillar cards above show it */}
      </div>
    </div>
  );
}

