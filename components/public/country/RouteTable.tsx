"use client";
import { useId, useState } from "react";
import { ChevronDown } from "@/components/ui/icons";
import type { KpiScore } from "@/lib/types";

type Route = NonNullable<KpiScore["routes"]>[number];

/* A by-route KPI's routes: score and finding per route, and — one click away, under the row it
 * explains — that route's rationale. Each route name with a rationale is a button
 * (aria-expanded) that shows or hides a full-width row beneath it; routes without one are
 * plain text. Clicking anywhere on the row also toggles it, as a larger target. */
export function RouteTable({ name, routes }: { name: string; routes: Route[] }) {
  const base = useId();
  const [open, setOpen] = useState<Set<string>>(() => new Set());
  const toggle = (id: string) => setOpen((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const any = routes.some((r) => r.rationale);

  return (
    <table className="route-table mt-3 w-full text-small">
      <caption className="sr-only">{name}: score by procurement route{any ? ", with each route's rationale" : ""}</caption>
      <thead><tr><th scope="col">Route</th><th scope="col">Score</th><th scope="col">Finding</th></tr></thead>
      {routes.map((r) => {
        const has = !!r.rationale;
        const isOpen = has && open.has(r.route_id);
        const panel = `${base}-${r.route_id}`;
        return (
          <tbody key={r.route_id} className="route-group" data-open={isOpen || undefined}>
            <tr className={has ? "route-row" : undefined} onClick={has ? (e) => { if (!(e.target as HTMLElement).closest("button")) toggle(r.route_id); } : undefined}>
              <th scope="row" className="font-semibold text-ink">
                {has ? (
                  <button type="button" className="route-toggle" aria-expanded={isOpen} aria-controls={panel} onClick={() => toggle(r.route_id)}>
                    <ChevronDown size={14} className="route-caret" />{r.name}
                  </button>
                ) : <span className="route-plain">{r.name}</span>}
              </th>
              <td className="num">{r.score == null ? <span className="text-muted">—</span> : <span className={`lvl lvl-${r.score}`}>{r.score}</span>}</td>
              <td className="text-ink-2">{r.finding || <span className="text-muted">—</span>}</td>
            </tr>
            {has && (
              <tr id={panel} className="route-why-row" hidden={!isOpen}>
                <td colSpan={3}><p className="whitespace-pre-line leading-relaxed text-ink-2">{r.rationale}</p></td>
              </tr>
            )}
          </tbody>
        );
      })}
    </table>
  );
}
