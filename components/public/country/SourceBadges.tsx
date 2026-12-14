import { ArrowUpRight } from "@/components/ui/icons";
import type { KpiScore } from "@/lib/types";

type Ref = KpiScore["references"][number];

/** Source badges: square (white, grey border), side by side, wrapping. With a URL the whole
 *  badge is the link (no underline); without one, plain text.
 *
 *  Telling sources apart (2026-12-11): the findings sheet often gives only a bare link, so a
 *  badge reads "website · route" and several different documents on one website look identical
 *  (four powermin.gov.in PDFs for Rooftop solar). Badges that would read the same are numbered
 *  — "Document 1", "Document 2" … — until the sheet gives each source a title. Inside a route's
 *  drop-down the route name is left out (`hideRoute`): the reader is already on that route. */
export function SourceBadges({ refs, hideRoute = false }: { refs: Ref[]; hideRoute?: boolean }) {
  const shown = (r: Ref) => `${r.title || r.url}|${hideRoute ? "" : r.publisher ?? ""}`;
  const counts = new Map<string, number>();
  for (const r of refs) counts.set(shown(r), (counts.get(shown(r)) ?? 0) + 1);
  const seen = new Map<string, number>();
  const numberOf = (r: Ref) => {
    if ((counts.get(shown(r)) ?? 0) < 2) return null;
    const n = (seen.get(shown(r)) ?? 0) + 1;
    seen.set(shown(r), n);
    return n;
  };

  return (
    <ul className="mt-2 flex flex-wrap gap-2">
      {refs.map((ref, i) => {
        const n = numberOf(ref);
        const extra = [hideRoute ? null : ref.publisher, n != null ? `Document ${n}` : null].filter(Boolean).join(" · ");
        return (
          <li key={i} className="max-w-full">
            {ref.url ? (
              <a href={ref.url} target="_blank" rel="noopener noreferrer" className="src-badge src-badge-link">
                <span className="text-link">{ref.title || ref.url}</span>
                {extra && <span className="text-muted"> · {extra}</span>}
                <ArrowUpRight size={12} className="ml-1 inline-block align-[-1px] text-link" /><span className="sr-only"> (opens in a new tab)</span>
              </a>
            ) : (
              <span className="src-badge">
                <span className="text-ink-2">{ref.title}</span>
                {extra && <span className="text-muted"> · {extra}</span>}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
