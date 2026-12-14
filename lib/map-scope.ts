/** Which map the homepage shows (2026-12-02). "apac": a flat map framed on Asia-Pacific — with
 *  only three countries assessed (all in the region) a world view looked mostly empty. "world":
 *  the original globe + flat world map, with the hero globe carried down into the explorer on
 *  scroll. Switch back to "world" once the index covers other regions; nothing else changes. */
export const MAP_SCOPE: "apac" | "world" = "apac";

/** The Asia-Pacific frame (Mercator, so shapes are true): the map is centred on 110°E and fitted so this outline (India to
 *  the Pacific, Japan to New Zealand) fills the viewer; land beyond it still shows to the
 *  viewer's edges, so there is no empty sea. */
export const APAC_REGION = {
  center: 110,
  frame: [[62, 46], [160, 46], [62, -42], [160, -42], [110, 48], [110, -44]] as [number, number][],
};
export type MapRegion = typeof APAC_REGION;
