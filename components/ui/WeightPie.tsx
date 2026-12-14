/* Pillar colours and the indicator weight pie, shared by the methodology page and the
 * indicator headings on the country page and the explorer's score drawer. */

/** Categorical palette for pillars from GRA's colours (2026-12-02): blue, light orange, cyan,
 *  yellow, then orange for a fifth pillar — by the pillar's position in display order, never by
 *  name, so a new pillar is a spreadsheet row, not a code change. No greens or teal: green is
 *  reserved for the readiness bands (lib/bands.ts), so a pillar is never mistaken for a level.
 *  (Charcoal is left out: it disappears on the dark theme's navy.) */
// GRA secondary colours, user's choice 2026-12-14: blue, orange, green, cyan (yellow for a fifth)
export const PILLAR_COLOURS = ["#0069b3", "#ff6300", "#18ad2b", "#00bcf3", "#f2c900"];
/** The same colours for large text on light backgrounds (the hero's 24px bold weights): the
 *  light ones darkened so each clears 3:1 on white, the large-text contrast floor
 *  (orange → #c24a00, green → #12841f, cyan → #00789f, yellow → #9a7f00). */
export const PILLAR_INK = ["#0069b3", "#c24a00", "#12841f", "#00789f", "#9a7f00"];
export const pillarInk = (index: number) => PILLAR_INK[((index % PILLAR_INK.length) + PILLAR_INK.length) % PILLAR_INK.length];
export const pillarColour = (index: number) => PILLAR_COLOURS[((index % PILLAR_COLOURS.length) + PILLAR_COLOURS.length) % PILLAR_COLOURS.length];

/** An indicator's share of its pillar as a small pie on a faded disc of the pillar's colour
 *  (Figma 35:72330, 95:74992). The slice runs clockwise from 12 o'clock, starting at `start`
 *  (a share of 1; the methodology page passes the weights before it, so a pillar's pies read
 *  as one pie split across its rows). Decorative: the weight is always also given as text. */
export function WeightPie({ share, start = 0, colour, size = 16 }: { share: number; start?: number; colour: string; size?: number }) {
  const s = Math.min(Math.max(share, 0), 1);
  const pt = (f: number) => { const a = f * 2 * Math.PI; return `${(8 + 8 * Math.sin(a)).toFixed(3)} ${(8 - 8 * Math.cos(a)).toFixed(3)}`; };
  return (
    <svg aria-hidden width={size} height={size} viewBox="0 0 16 16" className="shrink-0">
      <circle cx={8} cy={8} r={8} fill={colour} opacity={0.2} />
      {s >= 0.999 ? <circle cx={8} cy={8} r={8} fill={colour} />
        : s > 0 && <path d={`M8 8L${pt(start)}A8 8 0 ${s > 0.5 ? 1 : 0} 1 ${pt(start + s)}Z`} fill={colour} />}
    </svg>
  );
}

/** Where each indicator's slice starts in its pillar's pie: the sum of the weights before it. */
export const pieStarts = (ks: { weight: number }[]) => ks.map((_, i) => ks.slice(0, i).reduce((t, k) => t + k.weight, 0));
