"use client";
import { useId, useState } from "react";
import { ChevronDown } from "@/components/ui/icons";
import type { KpiScore } from "@/lib/types";
import { SourceBadges } from "./SourceBadges";

type Route = NonNullable<KpiScore["routes"]>[number];
type Ref = KpiScore["references"][number];

/** Which route a source belongs to. The workbook labels each source line with the route it
 *  supports ("Rooftop solar: https://…" → publisher "Rooftop solar"); the labels don't always
 *  match the route names exactly, so they are compared loosely (case, plural "s") with a few
 *  known aliases. Unmatched sources still appear in the pillar's Sources section. */
const ALIASES: Record<string, string> = { "green power exchange": "green power trading", rec: "recs" };
const norm = (t: string) => { const x = t.toLowerCase().replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim(); return ALIASES[x] ?? x; };
const same = (label: string, route: string) => { const a = norm(label), b = norm(route); return a === b || a.replace(/s$/, "") === b.replace(/s$/, ""); };

/* A by-route KPI's routes: score and finding per route, and — one click away, under the row it
 * explains — that route's rationale and its sources (as well as in the pillar's Sources list). Each route name with a rationale is a button
 * (aria-expanded) that shows or hides a full-width row beneath it; routes without one are
 * plain text. Clicking anywhere on the row also toggles it, as a larger target. */
export function RouteTable({ name, routes, references = [] }: { name: string; routes: Route[]; references?: Ref[] }) {
  const base = useId();
  const [open, setOpen] = useState<Set<string>>(() => new Set());
  const toggle = (id: string) => setOpen((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  // each route's own sources (client request 2026-12-11), once per link
  const refsOf = (r: Route) => { const seen = new Set<string>(); return references.filter((x) => x.publisher && same(x.publisher, r.name) && !seen.has(x.url || x.title) && seen.add(x.url || x.title)); };
  const any = routes.some((r) => r.rationale || refsOf(r).length > 0);

  return (
    // the pillar-coloured line runs beside the table, with a 20px gap before the rows begin
    // (the row rules start after the gap, not at the line)
    <div className="route-wrap mt-3" style={{ borderLeft: "3px solid var(--tint, var(--indicator))", paddingLeft: 20 }}>
    <table className="route-table w-full text-small" style={{ borderLeft: 0 }}>
      <caption className="sr-only">{name}: score by procurement route{any ? ", with each route's rationale" : ""}</caption>
      <thead><tr><th scope="col" style={{ paddingLeft: 0 }}>Route</th><th scope="col">Score</th><th scope="col">Finding</th></tr></thead>
      {routes.map((r) => {
        const refs = refsOf(r);
        const has = !!r.rationale || refs.length > 0;
        const isOpen = has && open.has(r.route_id);
        const panel = `${base}-${r.route_id}`;
        return (
          <tbody key={r.route_id} className="route-group" data-open={isOpen || undefined}>
            <tr className={has ? "route-row" : undefined} onClick={has ? (e) => { if (!(e.target as HTMLElement).closest("button")) toggle(r.route_id); } : undefined}>
              <th scope="row" className="font-semibold text-ink" style={{ paddingLeft: 0 }}>
                {has ? (
                  <button type="button" className="route-toggle" aria-expanded={isOpen} aria-controls={panel} onClick={() => toggle(r.route_id)}>
                    <ChevronDown size={14} className="route-caret" />{r.name}
                  </button>
                ) : <span className={any ? "route-plain" : undefined}>{r.name}</span>} {/* indented only to line up with carets in the same table */}
              </th>
              <td className="num">{r.score == null ? <span className="text-muted">—</span> : <span className={`lvl lvl-${r.score}`}>{r.score}</span>}</td>
              <td className="text-ink-2">{r.finding || <span className="text-muted">—</span>}</td>
            </tr>
            {has && (
              <tr id={panel} className="route-why-row" hidden={!isOpen}>
                <td colSpan={3} style={{ paddingLeft: 20 }}>
                  {r.rationale && <p className="whitespace-pre-line leading-relaxed text-ink-2">{r.rationale}</p>}
                  {refs.length > 0 && <>
                    <p className={`${r.rationale ? "mt-3 " : ""}text-caption font-semibold text-muted`}>Sources</p>
                    <SourceBadges refs={refs} hideRoute />
                  </>}
                </td>
              </tr>
            )}
          </tbody>
        );
      })}
    </table>
    </div>
  );
}
