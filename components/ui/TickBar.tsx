import type { CSSProperties } from "react";

/** A score as a row of thin ticks (design refresh 2026-12-14, in place of plain filled bars):
 *  ticks up to the score are full height in the band's colour, the rest short and grey, and an
 *  optional marker tick (a benchmark such as the index median) stands taller in ink. Purely
 *  visual: the numeral and band label beside it carry the score, so it is aria-hidden.
 *  The ticks grow in one after another when the score changes (globals.css .tickbar; off under
 *  reduced motion). */
export function TickBar({ value, min = 0, max = 100, colour, ticks = 44, marker = null, height = 22, className = "" }: {
  value: number | null; min?: number; max?: number; colour?: string; ticks?: number;
  marker?: number | null; height?: number; className?: string;
}) {
  const frac = (v: number) => Math.min(Math.max((v - min) / (max - min || 1), 0), 1);
  const on = value == null ? 0 : Math.round(frac(value) * ticks);
  const m = marker == null ? -1 : Math.min(ticks - 1, Math.round(frac(marker) * ticks));
  return (
    <span aria-hidden className={`tickbar ${className}`} style={{ "--tb": colour ?? "var(--indicator)", "--tb-h": `${height}px`, "--tb-n": ticks } as CSSProperties}>
      {Array.from({ length: ticks }, (_, i) => (
        <i key={i} className={`${i < on ? "on" : ""}${i === on - 1 ? " cap" : ""}${i === m ? " mark" : ""}`} style={{ "--i": i } as CSSProperties} />
      ))}
    </span>
  );
}
