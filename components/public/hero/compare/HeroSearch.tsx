"use client";
import type { IndexSummary } from "@/lib/types";
import { CountryCombobox } from "@/components/public/CountryCombobox";
import { useExplorer } from "@/components/public/explorer/ExplorerContext";
import { enterExplorer } from "@/components/public/hero/enter-explorer";

/** The hero's country search: the site's combobox in its tall hero style, with a Search
 *  button. Choosing a country selects it in the Country Explorer below and scrolls there:
 *  the comparison build is about the home page only, so it does not open the profile
 *  (HomeOnlyLinks). If an option goes to the real site, decide whether it should. */
export function HeroSearch({ summary }: { summary: IndexSummary }) {
  const { select } = useExplorer();
  const options = summary.countries.map(({ country_id, name, slug, iso_code, composite_score, rank }) => ({ country_id, name, slug, iso_code, composite_score, rank }));
  return (
    <CountryCombobox countries={options} unavailable={summary.notAssessed} bands={summary.meta.score_bands} size="hero" submitLabel="Search"
      placeholder="Look up a country to see its readiness score..." onSelect={(c) => { select(c.country_id); enterExplorer(); }} />
  );
}
