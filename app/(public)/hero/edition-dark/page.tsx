import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { heroCompare } from "@/lib/hero-compare";
import { HomePage } from "@/components/public/HomePage";

/* The home page with a hero option (lib/hero-compare.ts). Only in the hero comparison build
 * (HERO_COMPARE=1); everywhere else this address is not found. */
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function HeroOption() {
  if (!heroCompare()) notFound();
  return <HomePage hero="edition-dark" />;
}
