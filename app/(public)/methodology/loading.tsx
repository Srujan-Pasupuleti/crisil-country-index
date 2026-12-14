import { Loading, Skel, SkelText } from "@/components/ui/Skeleton";

/* While the methodology renders on demand (only in preview — normally it is static): the
 * page's layout of section tabs, headings and paragraphs, nothing more. */
const TABS = ["Corporate Sourcing", "About the index", "How scores are calculated", "Readiness bands", "Indicators & scoring anchors", "Data sources", "Assumptions & limitations", "Disclaimer"];

export default function MethodologyLoading() {
  return (
    <Loading label="Loading methodology" className="wrap pb-16">
      {/* the fixed wording is shown as is; only what comes from the data is a placeholder */}
      <header className="rule-green border-b pb-10 pt-10 sm:pt-14">
        <Skel className="h-3.5 w-56" />
        <h1 className="gra-h no-rule mt-3 text-heading-m font-bold leading-tight tracking-tight sm:text-heading-l">Methodology</h1>
        <p className="mt-3 max-w-[60ch] text-lead leading-relaxed text-ink-2">
          Understand how countries are assessed, how scores are assigned and the evidence behind the Country Index.
        </p>
        <Skel className="mt-4 h-3.5 w-72 max-w-full" />
      </header>
      <div className="method-layout pt-10">
        <div className="method-nav" aria-hidden>
          <ul>{TABS.map((t, i) => <li key={t}><span className="method-tab" aria-current={i === 0 ? "location" : undefined}>{t}</span></li>)}</ul>
        </div>
        <div className="min-w-0">
          {[[100, 96, 88, 54], [100, 94, 70], [100, 98, 90, 82, 40]].map((lines, i) => (
            <div key={i} className="py-10 first:pt-0">
              <Skel className="h-6 w-56 max-w-full" />
              <SkelText className="mt-6 max-w-[72ch]" widths={lines} line="h-3.5" />
            </div>
          ))}
        </div>
      </div>
    </Loading>
  );
}
