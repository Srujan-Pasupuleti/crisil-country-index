/* Hero comparison mode: a review build that shows the original home page and the three
 * hero options from Figma ("Hero — current + refined") as four home pages, switched with a
 * segmented control in a bar above the page. Version 2 = "What we measure", 3 = "Edition
 * cover", 4 = "Edition cover" (dark), 5 = the original in the Global Renewables Alliance
 * website's design language (same hero, its look only: Hero `look="gra"`). Only on when HERO_COMPARE=1 (a separate review deployment); the real
 * site never shows the options, the switcher or the /hero/* pages. */
export const HERO_VARIANTS = [
  { id: "original", label: "Original", href: "/" },
  { id: "measure", label: "Version 2", href: "/hero/measure" },
  { id: "edition", label: "Version 3", href: "/hero/edition" },
  { id: "edition-dark", label: "Version 4", href: "/hero/edition-dark" },
  { id: "gra", label: "Version 5", href: "/hero/gra" },
] as const;
export type HeroVariant = (typeof HERO_VARIANTS)[number]["id"];

export const heroCompare = () => process.env.HERO_COMPARE === "1";
