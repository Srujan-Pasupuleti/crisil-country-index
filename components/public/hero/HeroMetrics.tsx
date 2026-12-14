"use client";
import { enterExplorer } from "./enter-explorer";

export type HeroMetricData = {
  count: number;      // countries assessed
  pillars: number;    // assessment pillars
  asOf: string;       // the published reporting period, formatted
};

/** Three index-wide metrics in the dark hero, kept quiet so the headline and globe lead:
 *  modest numerals, small muted labels, hairline dividers, no cards. Deliberately nothing
 *  about any one country — the hero speaks for the whole (global) index. */
export function HeroMetrics({ count, pillars, asOf }: HeroMetricData) {
  const cell = "relative flex min-w-0 flex-col items-center px-3 py-3 text-center sm:px-5";
  const value = "text-heading-m font-semibold leading-none tracking-tight text-[var(--h-ink)] num sm:text-heading-l";
  const label = "mt-2 text-caption tracking-wide text-[var(--h-muted)] sm:text-small";
  const hit = "hero-metric outline-none";

  return (
    <dl className="hero-glass grid grid-cols-2 sm:grid-cols-3">
      <div className={`${cell} border-r border-[var(--h-divider)]`}>
        <dt className="order-2"><span className={label}>{count === 1 ? "Country assessed" : "Countries assessed"}</span></dt>
        <dd className="order-1">
          <a href="#map" onClick={(e) => { e.preventDefault(); enterExplorer(); }} className={`${hit} ${value} block`}
            aria-label={`${count} ${count === 1 ? "country" : "countries"} assessed. Explore them on the map`}>{count}</a>
        </dd>
      </div>

      <div className={`${cell} border-[var(--h-divider)] sm:border-r`}>
        <dt className="order-2"><span className={label}>Assessment pillars</span></dt>
        <dd className="order-1">
          <a href="/methodology" className={`${hit} ${value} block`} aria-label={`${pillars} assessment pillars. Read the methodology`}>{pillars}</a>
        </dd>
      </div>

      {/* the data period: a figure beside the others from sm; on phones a small pill under them */}
      <div className={`${cell} hidden sm:flex`}>
        <dt className="order-2"><span className={label}>Data as of</span></dt>
        <dd className={`order-1 ${value} whitespace-nowrap`}>{asOf}</dd>
      </div>
      <div className="col-span-2 flex justify-center pt-4 sm:hidden">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--h-divider)] bg-[var(--h-chip)] px-3.5 py-1.5 text-caption leading-none">
          <dt className="text-[var(--h-muted)]">Data as of</dt>
          <dd className="font-semibold text-[var(--h-ink)] num">{asOf}</dd>
        </div>
      </div>
    </dl>
  );
}
