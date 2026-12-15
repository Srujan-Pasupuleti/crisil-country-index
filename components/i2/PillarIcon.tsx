/** Ideation 2 (user request 2026-12-15): an icon for each pillar in place of the colour square on
 *  the explorer's pillar cards, drawn in the Phosphor style of components/ui/icons.tsx (32px grid,
 *  2px stroke) and tinted with the pillar's colour.
 *  Pillars are data, so no pillar is named here: the icon is picked from words in the pillar's own
 *  name (policy/regulation → scales, market/procurement → rising chart, data/transparency →
 *  database, 24/7 / CFE / carbon / electricity → lightning). A pillar whose name matches none of
 *  them gets a neutral grid icon, so a new pillar never breaks; add a rule here to give it its own. */
const base = { width: 18, height: 18, viewBox: "0 0 32 32", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

const Scales = () => (<svg {...base}><path d="M16 5v22M10 27h12M6 10l10-2 10 2" /><path d="M6 10 2 19c0 2.2 1.8 3.5 4 3.5s4-1.3 4-3.5L6 10Z" /><path d="M26 10l-4 9c0 2.2 1.8 3.5 4 3.5s4-1.3 4-3.5l-4-9Z" /></svg>); // Scales
const ChartUp = () => (<svg {...base}><path d="M28 26H4V6" /><path d="M27 11l-9 8-6-5-8 7" /><path d="M21 11h6v6" /></svg>); // ChartLineUp
const Database = () => (<svg {...base}><ellipse cx="16" cy="9" rx="11" ry="5" /><path d="M5 9v14c0 2.8 4.9 5 11 5s11-2.2 11-5V9" /><path d="M5 16c0 2.8 4.9 5 11 5s11-2.2 11-5" /></svg>); // Database
const Lightning = () => (<svg {...base}><path d="M19 3 7 18h9l-3 11 12-16h-9l3-10Z" /></svg>); // Lightning
const Grid = () => (<svg {...base}><rect x="5" y="5" width="9" height="9" rx="1.5" /><rect x="18" y="5" width="9" height="9" rx="1.5" /><rect x="5" y="18" width="9" height="9" rx="1.5" /><rect x="18" y="18" width="9" height="9" rx="1.5" /></svg>); // SquaresFour

const RULES: [RegExp, () => React.JSX.Element][] = [
  [/24\s*\/\s*7|\bcfe\b|carbon|electric|grid|clean/i, Lightning],
  [/polic|regulat|govern|legal|law/i, Scales],
  [/data|transparen|disclos|report/i, Database],
  [/market|procure|demand|invest|price/i, ChartUp],
];

export function PillarIcon({ name, colour }: { name: string; colour: string }) {
  const Icon = RULES.find(([re]) => re.test(name))?.[1] ?? Grid;
  return (
    <span aria-hidden className="i2-pillar-icon" style={{ "--c": colour } as React.CSSProperties}>
      <Icon />
    </span>
  );
}
