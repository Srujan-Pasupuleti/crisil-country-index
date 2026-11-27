// Small inline icon set (no icon dependency). Decorative: aria-hidden by default.
// Paths are Phosphor icons (Regular weight, stroke format, 32px grid), copied from the
// project's Figma file (Crisil → Icons page) on 2026-11-26. Each comment names the Phosphor
// icon so a replacement can be found there. Component names are unchanged.
type P = { size?: number; className?: string };
const base = (size = 18) => ({ width: size, height: size, viewBox: "0 0 32 32", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true });
/** Filled dots inside an otherwise stroked icon. */
const dot = { fill: "currentColor", stroke: "none" };

export const ArrowUpRight = ({ size, className }: P) => (<svg {...base(size)} className={className}><path d="M8 24 24 8M11 8h13v13" /></svg>); // ArrowUpRight
export const ArrowRight = ({ size, className }: P) => (<svg {...base(size)} className={className}><path d="M5 16h22M18 7l9 9-9 9" /></svg>); // ArrowRight
export const ArrowUp = ({ size, className }: P) => (<svg {...base(size)} className={className}><path d="M16 27V5M7 14l9-9 9 9" /></svg>); // ArrowUp
export const ArrowDown = ({ size, className }: P) => (<svg {...base(size)} className={className}><path d="M16 5v22M7 18l9 9 9-9" /></svg>); // ArrowDown
export const ArrowLeft = ({ size, className }: P) => (<svg {...base(size)} className={className}><path d="M27 16H5M14 7l-9 9 9 9" /></svg>); // ArrowLeft
export const Search = ({ size, className }: P) => (<svg {...base(size)} className={className}><circle cx="14" cy="14" r="10" /><path d="M21.07 21.07 28 28" /></svg>); // MagnifyingGlass
export const Close = ({ size, className }: P) => (<svg {...base(size)} className={className}><path d="M25 7 7 25M25 25 7 7" /></svg>); // X
export const Sun = ({ size, className }: P) => (<svg {...base(size)} className={className}><circle cx="16" cy="16" r="7" /><path d="M16 5V2M8 8 6 6M8 24l-2 2M24 8l2-2M24 24l2 2M5 16H2M16 27v3M27 16h3" /></svg>); // Sun
export const Moon = ({ size, className }: P) => (<svg {...base(size)} className={className}><path d="M13.514 3.514a12 12 0 0 0 14.972 14.972A12 12 0 1 1 13.514 3.514Z" /></svg>); // Moon
export const Plus = ({ size, className }: P) => (<svg {...base(size)} className={className}><path d="M5 16h22M16 5v22" /></svg>); // Plus
export const Minus = ({ size, className }: P) => (<svg {...base(size)} className={className}><path d="M5 16h22" /></svg>); // Minus
export const Reset = ({ size, className }: P) => (<svg {...base(size)} className={className}><path d="M3 7v6h6" /><path d="M8.449 24A11 11 0 1 0 8.221 8.221L3 13" /></svg>); // ArrowCounterClockwise
export const ChevronDown = ({ size, className }: P) => (<svg {...base(size)} className={className}><path d="M26 12 16 22 6 12" /></svg>); // CaretDown
/** Up and down arrows side by side (sort). `active` strengthens one and fades the other. */
export const SortArrows = ({ size, className, active }: P & { active?: "up" | "down" }) => ( // ArrowsDownUp
  <svg {...base(size)} className={className}>
    <path d="M14 22l-4 4-4-4M10 6v20" opacity={active === "up" ? 0.32 : 1} />
    <path d="M18 10l4-4 4 4M22 26V6" opacity={active === "down" ? 0.32 : 1} />
  </svg>
);
export const ChevronLeft = ({ size, className }: P) => (<svg {...base(size)} className={className}><path d="M20 26 10 16 20 6" /></svg>); // CaretLeft
export const Sort = ({ size, className }: P) => (<svg {...base(size)} className={className}><path d="M14 22l-4 4-4-4M10 6v20M18 10l4-4 4 4M22 26V6" /></svg>); // ArrowsDownUp
export const Crosshair = ({ size, className }: P) => (<svg {...base(size)} className={className}><circle cx="16" cy="16" r="11" /><circle cx="16" cy="16" r="4" /><path d="M16 29v-4M16 3v4M3 16h4M29 16h-4" /></svg>); // Crosshair
export const Expand = ({ size, className }: P) => (<svg {...base(size)} className={className}><path d="M20 6h6v6M18 14l8-8M12 26H6v-6M14 18l-8 8" /></svg>); // ArrowsOutSimple
export const Collapse = ({ size, className }: P) => (<svg {...base(size)} className={className}><path d="M18 8v6h6M26 6l-8 8M8 18h6v6M6 26l8-8" /></svg>); // ArrowsInSimple
export const PanelRight = ({ size, className }: P) => (<svg {...base(size)} className={className}><rect x="4" y="6" width="24" height="20" rx="1" /><path d="M21 6v20" /></svg>); // SidebarSimple, mirrored (panel on the right)
export const GlobeIcon = ({ size, className }: P) => (<svg {...base(size)} className={className}><circle cx="16" cy="16" r="12" /><path d="M4 16h24" /><path d="M21 16c0 8-5 12-5 12s-5-4-5-12 5-12 5-12 5 4 5 12Z" /></svg>); // GlobeSimple
export const MapIcon = ({ size, className }: P) => (<svg {...base(size)} className={className}><path d="M12 23V5M20 9v18" /><path d="M12 23 4 25V7l8-2 8 4 8-2v18l-8 2-8-4Z" /></svg>); // MapTrifold
export const Check = ({ size, className }: P) => (<svg {...base(size)} className={className}><path d="m5 18 7 7L28 9" /></svg>); // Check

// admin console
export const LayoutGrid = ({ size, className }: P) => (<svg {...base(size)} className={className}><rect x="6" y="6" width="8" height="8" rx="1" /><rect x="18" y="6" width="8" height="8" rx="1" /><rect x="6" y="18" width="8" height="8" rx="1" /><rect x="18" y="18" width="8" height="8" rx="1" /></svg>); // SquaresFour
export const UploadIcon = ({ size, className }: P) => (<svg {...base(size)} className={className}><path d="M16 18V4M27 18v8H5v-8M11 9l5-5 5 5" /></svg>); // UploadSimple
export const History = ({ size, className }: P) => (<svg {...base(size)} className={className}><path d="M16 10v6l5 3M9 13H4V8" /><path d="M8.45 24A11 11 0 1 0 8.22 8.22C6.75 9.71 5.54 11.12 4 13" /></svg>); // ClockCounterClockwise
export const Menu = ({ size, className }: P) => (<svg {...base(size)} className={className}><path d="M5 16h22M5 8h22M5 24h22" /></svg>); // List
export const More = ({ size, className }: P) => (<svg {...base(size)} className={className}><circle cx="7.5" cy="16" r="1.5" {...dot} /><circle cx="16" cy="16" r="1.5" {...dot} /><circle cx="24.5" cy="16" r="1.5" {...dot} /></svg>); // DotsThree
export const Download = ({ size, className }: P) => (<svg {...base(size)} className={className}><path d="M16 18V4M27 18v8H5v-8M21 13l-5 5-5-5" /></svg>); // DownloadSimple
export const Eye = ({ size, className }: P) => (<svg {...base(size)} className={className}><path d="M16 7C6 7 2 16 2 16s4 9 14 9 14-9 14-9-4-9-14-9Z" /><circle cx="16" cy="16" r="5" /></svg>); // Eye
export const EyeOff = ({ size, className }: P) => (<svg {...base(size)} className={className}><path d="m6 5 20 22" /><path d="M19.364 19.7a5 5 0 0 1-6.728-7.4M16.941 11.089a5 5 0 0 1 4.038 4.441" /><path d="M26.076 21.138C28.801 18.698 30 16 30 16s-4-9-14-9a15.4 15.4 0 0 0-2.585.21M9.25 8.575C4.154 11.155 2 16 2 16s4 9 14 9c2.343.019 4.657-.521 6.75-1.575" /></svg>); // EyeSlash
export const Restore = ({ size, className }: P) => (<svg {...base(size)} className={className}><path d="M10 17 4 11l6-6" /><path d="M10 25h11a7 7 0 0 0 0-14H4" /></svg>); // ArrowUUpLeft
export const Publish = ({ size, className }: P) => (<svg {...base(size)} className={className}><path d="M16 28V9M7 18l9-9 9 9M5 5h22" /></svg>); // ArrowLineUp
export const FileSheet = ({ size, className }: P) => (<svg {...base(size)} className={className}><path d="M18.5 26H15v-7" /><path d="M6 14V5a1 1 0 0 1 1-1h12l7 7v3M19 4v7h7" /><path d="m6 19 5 7M11 19l-5 7" /><path d="M25.49 19.2s-3.68-.97-3.98 1.38c-.3 2.35 4.8 1.26 4.47 3.84-.31 2.39-3.97 1.37-3.97 1.37" /></svg>); // FileXls
export const Alert = ({ size, className }: P) => (<svg {...base(size)} className={className}><path d="M17.8 5.03 28.73 24c.77 1.34-.22 3-1.8 3H5.07c-1.58 0-2.57-1.66-1.8-3L14.2 5.03c.79-1.37 2.81-1.37 3.6 0Z" /><path d="M16 18v-5" /><circle cx="16" cy="22.5" r="1.5" {...dot} /></svg>); // Warning
export const CircleX = ({ size, className }: P) => (<svg {...base(size)} className={className}><circle cx="16" cy="16" r="12" /><path d="m20 12-8 8M12 12l8 8" /></svg>); // XCircle
export const LogOut = ({ size, className }: P) => (<svg {...base(size)} className={className}><path d="M14 5H6v22h8M14 16h14M23 11l5 5-5 5" /></svg>); // SignOut

// methodology: how scores are calculated (Figma 8:71). Regular weight unless noted.
export const FadersHorizontal = ({ size, className }: P) => (<svg {...base(size)} className={className}><path d="M23 10h4M5 10h14M15 22h12M5 22h6M19 7v6M11 19v6" /></svg>); // FadersHorizontal
export const Stack = ({ size, className }: P) => (<svg {...base(size)} className={className}><path d="m4 22 12 7 12-7M4 16l12 7 12-7" /><path d="m4 10 12 7 12-7-12-7-12 7Z" /></svg>); // Stack
export const GlobeGrid = ({ size, className }: P) => (<svg {...base(size)} className={className}><circle cx="16" cy="16" r="12" /><path d="M21 16c0 8-5 12-5 12s-5-4-5-12 5-12 5-12 5 4 5 12Z" /><path d="M4.68 12h22.64M4.68 20h22.64" /></svg>); // Globe
/** Light weight (1.5px stroke on a 24px grid), as in the design's step arrows. */
export const ChevronRight = ({ size, className }: P) => (<svg {...base(size)} viewBox="0 0 24 24" strokeWidth={1.5} className={className}><path d="M9 4.5 16.5 12 9 19.5" /></svg>); // CaretRight, Light
/** Light weight (1.5px stroke on a 20px grid). */
export const Info = ({ size, className }: P) => (<svg {...base(size)} viewBox="0 0 20 20" strokeWidth={1.5} className={className}><circle cx="10" cy="10" r="7.5" /><path d="M9.375 9.375a.625.625 0 0 1 .625.625v3.125a.625.625 0 0 0 .625.625" /><circle cx="9.688" cy="6.563" r=".781" {...dot} /></svg>); // Info, Light

// methodology: data sources (Figma 25:72144). Regular weight.
export const Files = ({ size, className }: P) => (<svg {...base(size)} className={className}><path d="M21 28H7a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1h10l5 5v14a1 1 0 0 1-1 1Z" /><path d="M10 8V5a1 1 0 0 1 1-1h10l5 5v14a1 1 0 0 1-1 1h-3M11 19h6M11 23h6" /></svg>); // Files
export const Bank = ({ size, className }: P) => (<svg {...base(size)} className={className}><path d="M3 12h26L16 4 3 12Z" /><path d="M7 12v10M13 12v10M19 12v10M25 12v10M4 22h24M2 26h28" /></svg>); // Bank
export const Database = ({ size, className }: P) => (<svg {...base(size)} className={className}><ellipse cx="16" cy="10" rx="11" ry="6" /><path d="M5 10v6c0 3.31 4.93 6 11 6s11-2.69 11-6v-6M5 16v6c0 3.31 4.93 6 11 6s11-2.69 11-6v-6" /></svg>); // Database

// methodology: assumptions & limitations (Figma 27:72234). Regular weight.
export const FileCheck = ({ size, className }: P) => (<svg {...base(size)} className={className}><path d="M25 28H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h12l7 7v16a1 1 0 0 1-1 1Z" /><path d="M19 4v7h7M11.5 19l3 3 6-6" /></svg>); // FileCheck
export const Scales = ({ size, className }: P) => (<svg {...base(size)} className={className}><path d="M16 5v22M13 27h6M7 11l18-4" /><path d="M3 21c0 2.21 2.5 3 4 3s4-.79 4-3L7 11l-4 10ZM21 17c0 2.21 2.5 3 4 3s4-.79 4-3l-4-10-4 10Z" /></svg>); // Scales
