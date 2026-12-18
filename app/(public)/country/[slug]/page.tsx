import type { Metadata } from "next";
import { TickBar } from "@/components/ui/TickBar";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { countryDetail, getPublishedSnapshot, showSampleNotice, summarise } from "@/lib/data";
import { getSiteSnapshot } from "@/lib/preview";
import { allBands, bandFor, fmtScore, formatAsOf, formatAsOfShort } from "@/lib/bands";
import type { Reference } from "@/lib/types";
import { ArrowLeft, ArrowRight } from "@/components/ui/icons";
import { CountrySkeleton } from "@/components/public/country/CountrySkeleton";
import { flagOf } from "@/lib/flag";
import { PillarExplorer, type PillarRow } from "@/components/public/country/PillarExplorer";
import { CountryStickyBar } from "@/components/public/country/CountryStickyBar";
import { NotPublished } from "@/components/public/NotPublished";
import { CompositeHistogram, HISTOGRAM_MIN_COUNTRIES } from "@/components/public/country/CompositeHistogram";
import { nCountries } from "@/lib/plural";

/* Country profile. Everything here is derived from the published snapshot: pillar
 * order, band labels and edges, the scale, rank, medians and neighbours. Nothing is
 * keyed to a particular country or pillar. */

// Every published country is prerendered. With cacheComponents on, generateStaticParams
// must return at least one entry, so an unpublished index yields a placeholder slug
// that renders the "not published" state.
const UNPUBLISHED = "__unpublished";

/** Below this many countries "Closest pillar profiles" would list nearly everyone. */
const SIMILAR_MIN_COUNTRIES = 8;

export async function generateStaticParams() {
  const p = await getPublishedSnapshot();
  const slugs = p ? [...p.countries, ...(p.not_assessed ?? [])].map((c) => ({ slug: c.slug })) : [];
  return slugs.length ? slugs : [{ slug: UNPUBLISHED }];
}

export async function generateMetadata({ params }: PageProps<"/country/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = await getSiteSnapshot();
  const c = p?.countries.find((x) => x.slug === slug);
  const pending = p?.not_assessed?.find((x) => x.slug === slug);
  if (p && pending) return { title: `${pending.name} · ${p.meta.index_name}` };
  if (!p || !c) return { title: "Country not found" };
  return { title: `${c.name} · ${p.meta.index_name}`, description: c.summary.slice(0, 160) || undefined };
}

const median = (xs: number[]) => {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
const round1 = (n: number) => Math.round(n * 10) / 10;
const safeUrl = (u: string) => /^https?:\/\//i.test(u.trim()) ? u.trim() : null;
const fmtDate = (d: string | null) => {
  if (!d) return null;
  const t = new Date(d);
  return Number.isNaN(t.getTime()) ? d : t.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
};

// params are read inside <Suspense>, so a client navigation can paint the skeleton
// at once. Direct visits still get the fully prerendered page for every slug.
export default function CountryPage({ params }: PageProps<"/country/[slug]">) {
  return <Suspense fallback={<CountrySkeleton />}><CountryProfile params={params} /></Suspense>;
}

async function CountryProfile({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const snapshot = await getSiteSnapshot();
  if (!snapshot || slug === UNPUBLISHED) return <NotPublished />;
  const detail = countryDetail(snapshot, slug);
  const pending = snapshot.not_assessed?.find((x) => x.slug === slug);
  if (!detail && pending) return <NotYetAssessed name={pending.name} iso={pending.iso_code} />;
  if (!detail) notFound();

  const { meta, pillars, countries } = summarise(snapshot);
  const { country } = detail;
  const me = countries.find((c) => c.country_id === country.country_id)!;
  const scoreOf = new Map(detail.scores.map((s) => [s.pillar_id, s]));
  const scored = pillars.filter((p) => scoreOf.has(p.pillar_id));
  const showComposite = meta.show_composite && country.composite_score != null;
  const compositeBand = showComposite ? bandFor(country.composite_score!, meta.score_bands) : null;
  const medians = Object.fromEntries(pillars.map((p) => [p.pillar_id, median(countries.map((c) => c.scores[p.pillar_id]).filter((v) => v != null))]).filter(([, v]) => v != null).map(([k, v]) => [k, round1(v as number)]));
  const composites = countries.map((c) => c.composite_score).filter((v): v is number => v != null);
  const compositeMedian = composites.length ? round1(median(composites)!) : null;
  const below = showComposite ? composites.filter((v) => v < country.composite_score!).length : 0;

  // Strongest / weakest only when they are distinct and unambiguous.
  const sorted = [...scored].sort((a, b) => me.scores[b.pillar_id] - me.scores[a.pillar_id]);
  const top = sorted[0], bottom = sorted[sorted.length - 1];
  const distinct = sorted.length > 1 && me.scores[top.pillar_id] !== me.scores[bottom.pillar_id];
  const strongest = distinct && me.scores[sorted[1].pillar_id] !== me.scores[top.pillar_id] ? top : undefined;
  const weakest = distinct && me.scores[sorted[sorted.length - 2].pillar_id] !== me.scores[bottom.pillar_id] ? bottom : undefined;

  // One factual sentence from the published numbers; nothing else is said.
  const takeaway = (() => {
    const parts: string[] = [];
    if (showComposite && compositeMedian != null) {
      const d = Math.round(country.composite_score!) - Math.round(compositeMedian); // from the whole numbers shown
      parts.push(d === 0 ? `${country.name}'s overall score equals the index median` : `${country.name}'s overall score is ${fmtScore(Math.abs(d))} ${Math.abs(d) === 1 ? "point" : "points"} ${d > 0 ? "above" : "below"} the index median`);
    }
    if (strongest && weakest) parts.push(`its highest pillar is ${strongest.name} (${fmtScore(me.scores[strongest.pillar_id])}) and its lowest ${weakest.name} (${fmtScore(me.scores[weakest.pillar_id])})`);
    if (!parts.length) return scored.length ? `${country.name} has published scores on ${scored.length} of ${pillars.length} pillars.` : null;
    const t = parts.join("; ");
    return t.charAt(0).toUpperCase() + t.slice(1) + ".";
  })();

  // Navigation: neighbours in the composite ranking, and the closest pillar profiles.
  const at = countries.findIndex((c) => c.country_id === country.country_id);
  const prev = at > 0 ? countries[at - 1] : null;
  const next = at < countries.length - 1 ? countries[at + 1] : null;
  // closest pillar profiles only once there are enough countries for "closest" to mean
  // something; with a handful it would just list everyone else. A display heuristic.
  const similar = countries.length < SIMILAR_MIN_COUNTRIES ? [] : countries
    .filter((c) => c.country_id !== country.country_id)
    .map((c) => {
      const shared = scored.filter((p) => c.scores[p.pillar_id] != null);
      const d = shared.length ? Math.sqrt(shared.reduce((t, p) => t + (c.scores[p.pillar_id] - me.scores[p.pillar_id]) ** 2, 0) / shared.length) : Infinity;
      return { c, d };
    })
    .filter((x) => Number.isFinite(x.d))
    .sort((a, b) => a.d - b.d)
    .slice(0, 4);

  const rows: PillarRow[] = pillars.map((p) => {
    const sc = scoreOf.get(p.pillar_id);
    const b = sc ? bandFor(sc.score, meta.score_bands) : null;
    return {
      id: p.pillar_id, name: p.name, description: p.description ?? "",
      score: sc?.score ?? null, median: medians[p.pillar_id] ?? null,
      band: b ? { label: b.label, min: b.min, max: b.max, fill: b.fill, ink: b.ink } : null,
      rationale: sc?.rationale ?? "",
      references: (sc?.references ?? []).map((r: Reference) => ({ title: r.title, publisher: r.publisher, date: fmtDate(r.published_date), url: safeUrl(r.url) })),
      kpis: detail.kpis?.byPillar[p.pillar_id],
    };
  });
  const period = formatAsOf(meta.as_of);
  const periodShort = formatAsOfShort(meta.as_of); // compact labels: "Nov 2026"; sentences keep "November 2026"
  const sample = showSampleNotice(meta);
  const flag = flagOf(country.iso_code);

  return (
    <article>
      {/* the breadcrumb, name and meta line again, pinned once the header scrolls away */}
      <CountryStickyBar name={country.name} flag={flag}
        meta={[country.iso_code, ...(country.region ? [country.region] : []), `Reporting period ${periodShort}`, ...(sample ? ["Sample data — not a Crisil assessment"] : [])]} />
      {/* ── compact summary header: identity, the numbers, one line, actions; map card right ── */}
      <header className="country-hero">
        <div aria-hidden className="country-hero-grid" />
        <div className="wrap relative grid gap-8 py-8 lg:py-10">
          <div className="min-w-0">
            <nav aria-label="Breadcrumb" className="text-small">
              <ol className="flex flex-wrap items-center gap-2 text-[rgb(255_255_255/0.6)]">
                <li><Link href="/#map" className="tap transition-colors hover:text-white">Country scorecards</Link></li>
                <li aria-hidden>/</li>
                <li aria-current="page" className="text-[rgb(255_255_255/0.9)]">{country.name}</li>
              </ol>
            </nav>
            <div className="mt-5 flex items-center gap-3.5">
              {flag && <span aria-hidden className="country-flag">{flag}</span>}
              <h1 id="country-title" className="text-title font-semibold leading-[1.05] tracking-[-0.03em] text-white">{country.name}</h1>
            </div>
            <p className="mt-2 text-small text-[rgb(255_255_255/0.6)] num">
              <abbr title="ISO 3166-1 alpha-3 code" className="no-underline">{country.iso_code}</abbr>{country.region && <><span aria-hidden> · </span>{country.region}</>}<span aria-hidden> · </span>Reporting period {periodShort}
              {sample && <><span aria-hidden> · </span>Sample data — not a Crisil assessment</>}
            </p>

            {showComposite && compositeBand ? (
              /* composite score, a bar to the band's colour, then rank and median on one line.
                 The bar is decorative: the numeral and band label carry the score. */
              <dl className="score-block mt-6">
                <div className="score-block-main">
                  <dt>Overall Score</dt>
                  <dd className="mt-0.5">
                    <span className="flex items-end justify-between gap-4">
                      <span className="flex items-baseline gap-0.5 whitespace-nowrap font-semibold num">
                        <span className="text-title leading-[1.1] tracking-[-0.025em] text-white">{fmtScore(country.composite_score!)}</span>
                        <span className="text-heading-s tracking-[-0.015em] text-[rgb(255_255_255/0.7)]">/{meta.score_max}</span>
                      </span>
                      <span className="score-block-chip" style={{ "--chip": compositeBand.fill } as React.CSSProperties}>{compositeBand.label}</span>
                    </span>
                    <TickBar className="score-block-ticks mt-3" value={country.composite_score!} min={meta.score_min} max={meta.score_max} colour={compositeBand.fill} marker={compositeMedian ?? null} height={22} ticks={56} />
                  </dd>
                </div>
                <div className="score-block-stat">
                  <dt>Global rank:</dt>
                  <dd><Link href="/#rankings" className="tap transition-colors hover:text-[#95c11f]"><span className="font-semibold text-white">#{me.rank}</span> of {composites.length}</Link></dd>
                </div>
                {compositeMedian != null && (
                  <div className="score-block-stat">
                    <dt>Index median:</dt>
                    <dd className="font-semibold text-white">{fmtScore(compositeMedian)}</dd>
                  </div>
                )}
              </dl>
            ) : <p className="mt-6 text-ui text-[rgb(255_255_255/0.75)]">No overall score is published for {country.name}.</p>}

            {takeaway && <p className="mt-5 text-body leading-relaxed text-[rgb(255_255_255/0.8)]">{takeaway}</p>}

          </div>

          {/* the country silhouette and "View on map" were removed (client request 2026-12-03:
              no maps on the country page; the home page no longer has a map in Version 3) */}
        </div>
      </header>

      <div className="wrap">
        {/* ── against the index ── only once there are enough countries for the distribution
             to say something; below that the header's rank and median already say it all */}
        {showComposite && compositeBand && composites.length >= HISTOGRAM_MIN_COUNTRIES && (
          <section aria-labelledby="bench-h" className="py-10">
            <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
              <div>
                <h2 id="bench-h" className="gra-h text-heading-s font-bold tracking-[-0.02em]">Against the index</h2>
                <p className="mt-1 text-ui text-muted">Overall Scores of every country in the index.</p>
              </div>
              <p className="text-ui text-ink-2 num">Higher than <strong className="font-semibold text-ink">{Math.round((below / composites.length) * 100)}%</strong> of {nCountries(composites.length)}</p>
            </div>
            <div className="mt-6">
              <CompositeHistogram values={composites} score={country.composite_score!} median={compositeMedian} bands={meta.score_bands} min={meta.score_min} max={meta.score_max} countryName={country.name} />
            </div>
          </section>
        )}

        <PillarExplorer key={country.country_id} rows={rows} min={meta.score_min} max={meta.score_max} legend={allBands(meta.score_bands).map((b) => ({ label: b.label, min: b.min, max: b.max, fill: b.fill }))}
          kpiScale={detail.kpis ? { levels: detail.kpis.levels, max: detail.kpis.max } : undefined} />

        {/* ── policy recommendations (user request 2026-12-18): a placeholder until Crisil's
            recommendations arrive — heading, dummy text and four empty cards; same heading
            style as "Pillar performance" ── */}
        <section id="policy" aria-labelledby="policy-h" className="scroll-mt-24 rule-green border-t py-10">
          <h2 id="policy-h" className="gra-h text-heading-s font-bold tracking-[-0.02em]">Policy recommendations</h2>
          <p className="mt-1 text-ui text-muted">Placeholder text: recommended policy actions to strengthen this market&rsquo;s readiness for corporate renewable sourcing will be added here.</p>
          {/* empty placeholder cards: decorative until the content arrives */}
          <div className="policy-cards mt-6" aria-hidden>
            {[1, 2, 3, 4].map((n) => <div key={n} className="policy-card" />)}
          </div>
        </section>

        {/* ── continue exploring ── */}
        {/* just the previous / next country in the ranking; the heading is for screen readers only */}
        <section id="explore" aria-labelledby="explore-more-h" className="scroll-mt-4 pb-10">
          <h2 id="explore-more-h" className="sr-only">Continue exploring</h2>
          <nav aria-label="Ranked neighbours" className="grid gap-px border-y border-line sm:grid-cols-2">
            {prev ? (
              <Link href={`/country/${prev.slug}`} className="group flex items-center gap-3 py-4 pr-4 hover:bg-sunken/60">
                <ArrowLeft size={16} className="shrink-0 text-muted transition-transform group-hover:-translate-x-0.5" />
                <span><span className="block text-caption text-muted num">{meta.show_composite ? `Ranked above · #${prev.rank} of ${composites.length}` : "Previous"}</span><span className="block text-body font-semibold text-ink">{prev.name}</span></span>
              </Link>
            ) : <span className="hidden sm:block" />}
            {next && (
              <Link href={`/country/${next.slug}`} className="group flex items-center justify-end gap-3 py-4 pl-4 text-right hover:bg-sunken/60">
                <span><span className="block text-caption text-muted num">{meta.show_composite ? `Ranked below · #${next.rank} of ${composites.length}` : "Next"}</span><span className="block text-body font-semibold text-ink">{next.name}</span></span>
                <ArrowRight size={16} className="shrink-0 text-muted transition-transform group-hover:translate-x-0.5" />
              </Link>
            )}
          </nav>

          {similar.length > 0 && (
            <div className="mt-8">
              <h3 className="text-body font-semibold text-ink">Closest pillar profiles</h3>
              <p className="mt-1 text-small text-muted">Countries whose pillar scores differ least from {country.name}&apos;s on average.</p>
              <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
                {similar.map(({ c }) => (
                  <li key={c.country_id}>
                    <Link href={`/country/${c.slug}`} className="tap group inline-flex items-baseline gap-1.5 text-ui text-ink hover:text-link">
                      <span className="group-hover:underline group-hover:underline-offset-4">{c.name}</span>
                      {meta.show_composite && c.composite_score != null && <span className="text-caption text-muted num">{fmtScore(c.composite_score)}</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </div>
    </article>
  );
}

/** A country in the assessment scope without validated scores: says so, and nothing more —
 *  no scores, ranks or rationale are shown or inferred. */
function NotYetAssessed({ name, iso }: { name: string; iso: string }) {
  const flag = flagOf(iso);
  return (
    <section className="wrap grid min-h-[60vh] place-items-center py-24 text-center">
      <div>
        <p className="eyebrow">In the assessment scope</p>
        <h1 className="t-h2 mt-3 flex items-center justify-center gap-3 text-ink">{flag && <span aria-hidden className="text-[0.8em]">{flag}</span>}{name}</h1>
        <p className="t-lead mx-auto mt-4 max-w-[52ch] text-muted">{name}&apos;s assessment isn&apos;t available yet. Its scores, rankings and evidence will appear here once they are published.</p>
        <div className="mt-8 flex justify-center">
          <Link href="/#map" className="btn">Explore assessed countries<span className="box"><ArrowLeft size={16} /></span></Link>
        </div>
      </div>
    </section>
  );
}
