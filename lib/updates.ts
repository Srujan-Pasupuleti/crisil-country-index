import type { Meta } from "./types";

/** How fresh the published data is (client request 2026-12-11): the index is live but updated
 *  monthly, and every page says when it was last updated and up to which date its data were
 *  collected. Both dates come from the workbook's meta tab (last_updated, data_cutoff; optional). */
export const fmtDay = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
};

/** "Last updated on 2 Dec 2026, based on data collected up to 1 Dec 2026", or null without a date. */
export function lastUpdatedLine(meta: Pick<Meta, "last_updated" | "data_cutoff">): string | null {
  if (!meta.last_updated && !meta.data_cutoff) return null;
  const upd = meta.last_updated ? `Last updated on ${fmtDay(meta.last_updated)}` : null;
  const cut = meta.data_cutoff ? `data collected up to ${fmtDay(meta.data_cutoff)}` : null;
  return upd && cut ? `${upd}, based on ${cut}` : upd ?? `Based on ${cut}`;
}

/** The client's own wording (2026-12-11), kept as written: do not reword this note or the
 *  "Last updated on …, based on data collected up to …" line; only the dates change, from the workbook. */
export const UPDATE_NOTE = "The Index is live and updated monthly, so there may be a slight delay in capturing regulatory & market developments.";
