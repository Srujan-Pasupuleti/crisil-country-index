"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "@/components/ui/icons";
import { Streaks } from "@/components/i2/Streaks";

/** The closing card on every public page: the methodology introduction on a dark,
 *  inset surface (no site footer: the embedding host provides its own). Not shown on
 *  /methodology, which needs no link to itself; that page carries the full disclaimer.
 *  The home pages ("/" and the hero comparison's /hero/*) render their own (`home`), so the
 *  partner contacts can follow it (HomePage, ContactStrip); the layout's copy skips them.
 *  usePathname is safe here — unlike useSearchParams it does not push the markup out
 *  of the static HTML. */
export function ClosingSection({ home = false }: { home?: boolean }) {
  const path = usePathname();
  if (path.startsWith("/methodology")) return null;
  if (!home && (path === "/" || path === "/v1" || path.startsWith("/hero/"))) return null;
  return (
    // design refresh 2026-12-14: a full-width dark band (no inset card), content in the page column
    <div className="closing-outer" data-home={home ? "" : undefined}>
      <section aria-labelledby="method-h" className="closing">
        <div aria-hidden className="closing-grid" />
        <div aria-hidden className="closing-glow" />
        {/* Ideation 2: three.js light streaks across the band */}
        <Streaks />
        <div className="wrap relative flex flex-col gap-6 py-[clamp(3rem,7vw,5.5rem)] md:flex-row md:items-center md:justify-between md:gap-10">
          <div className="min-w-0 max-w-[620px]">
            <h2 id="method-h" className="gra-rule text-heading-m font-bold leading-tight tracking-tight sm:text-heading-l text-white">How the <span className="i2-kw">scores</span> are built</h2>
            <p className="mt-2 text-body leading-relaxed text-[var(--ink-2)]">Understand the framework, scoring approach and evidence behind the Country Index.</p>
          </div>
          <Link href="/methodology" className="hero-btn hero-btn-primary closing-cta shrink-0 self-start !h-12 md:self-auto">Explore methodology<span className="box" aria-hidden><ArrowUpRight size={16} /></span></Link>
        </div>
      </section>
    </div>
  );
}
