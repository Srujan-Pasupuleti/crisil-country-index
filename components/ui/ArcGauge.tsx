import type { CSSProperties, ReactNode } from "react";
import { bandFor, fmtScore } from "@/lib/bands";
import type { ScoreBand } from "@/lib/types";

/** An overall score as a half-circle of ticks (design refresh 2026-12-14): every tick takes the
 *  readiness level's colour for its stretch of the scale, ticks up to the score are full
 *  strength and longer, the rest faint, and the numeral sits in the middle with "/100" and the
 *  level under it. The ticks light up one after another when the score changes (globals.css
 *  .arc-gauge; off under reduced motion). Hovering a tick names its level. The numeral and
 *  label are real text, so the score never depends on colour. */
export function ArcGauge({ value, bands, min = 0, max = 100, ticks = 61, label, display }: {
  value: number | null; bands: ScoreBand[]; min?: number; max?: number; ticks?: number; label?: string;
  display?: ReactNode; // the numeral, e.g. a count-up; defaults to the score
}) {
  const W = 240, H = 136, cx = W / 2, cy = 124, r1 = 92, r2 = 112;
  const frac = value == null ? 0 : Math.min(Math.max((value - min) / (max - min || 1), 0), 1);
  const on = Math.round(frac * (ticks - 1));
  const band = value != null ? bandFor(value, bands) : null;
  // rounded, so the server's and the browser's trigonometry give the same markup
  const r2d = (n: number) => Math.round(n * 100) / 100;
  return (
    <figure className="arc-gauge" aria-label={label}>
      <svg viewBox={`0 0 ${W} ${H}`} role="presentation" aria-hidden>
        {Array.from({ length: ticks }, (_, i) => {
          const t = i / (ticks - 1), a = Math.PI * (1 - t), v = min + t * (max - min);
          const b = bandFor(v, bands);
          const lit = value != null && i <= on;
          const inner = lit ? r1 - 4 : r1 + 2, outer = i % 10 === 0 ? r2 + 5 : r2;
          return (
            <line key={i} x1={r2d(cx + inner * Math.cos(a))} y1={r2d(cy - inner * Math.sin(a))} x2={r2d(cx + outer * Math.cos(a))} y2={r2d(cy - outer * Math.sin(a))}
              className={lit ? "on" : ""} style={{ "--c": b.fill, "--i": i } as CSSProperties}>
              <title>{`${b.label}: ${b.min}–${b.max}`}</title>
            </line>
          );
        })}
      </svg>
      <figcaption>
        <span className="arc-gauge-n num">{display ?? (value != null ? fmtScore(value) : "—")}<small>/{max}</small></span>
        {band && <span className="arc-gauge-band"><span aria-hidden style={{ background: band.fill }} />{band.label}</span>}
      </figcaption>
    </figure>
  );
}
