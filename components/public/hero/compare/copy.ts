import { countWord } from "@/lib/bands";

/** The index's topic, from its published name, as the original hero does:
 *  "24/7 Carbon-Free Electricity Readiness Index" → "24/7 carbon-free electricity". */
export const subjectOf = (indexName: string) =>
  indexName.replace(/\s+index\s*$/i, "").trim().replace(/\s+readiness$/i, "").toLowerCase();

export const numberWord = countWord;

/** The month after a reporting period: "2026-11" → "2026-12" (the next monthly edition). */
export function nextPeriod(asOf: string) {
  const [y, m] = asOf.split("-").map(Number);
  return m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, "0")}`;
}
