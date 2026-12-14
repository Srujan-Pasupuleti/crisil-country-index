import ALPHA2 from "@/data/iso-alpha3-to-alpha2.json";

/** A country's flag emoji from its ISO alpha-3 code (a regional-indicator pair), or null.
 *  Decorative: the country's name always carries the meaning. */
/** Flags are turned off site-wide (client request 2026-12-11): every caller already handles a
 *  null flag, so returning null removes them from the list, panels, country pages and search.
 *  Set SHOW_FLAGS to true to bring them back. */
const SHOW_FLAGS = false;
export function flagOf(iso3: string): string | null {
  if (!SHOW_FLAGS) return null;
  const a2 = (ALPHA2 as Record<string, string>)[iso3];
  return a2 ? String.fromCodePoint(...[...a2].map((ch) => 0x1f1e6 + ch.charCodeAt(0) - 65)) : null;
}
