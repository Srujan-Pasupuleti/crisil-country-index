import type { Metadata } from "next";
import { HomePage } from "@/components/public/HomePage";
import { heroCompare } from "@/lib/hero-compare";

/** Version 1 of the home page, kept beside Version 3 (2026-12-03): the Country Explorer with
 *  the Asia-Pacific map, as it was before the client asked for the map to be replaced. */
export const metadata: Metadata = { robots: { index: false } };

export default function LandingV1() {
  return <HomePage explorer="map" hero={heroCompare() ? "original" : "gra"} />;
}
