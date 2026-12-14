import { HomePage } from "@/components/public/HomePage";
import { heroCompare } from "@/lib/hero-compare";

export default function Landing() {
  // Version 5 (the hero comparison's GRA look) is the home page, at the client's choice 2026-12-14;
  // the comparison build keeps its "Original" here
  return <HomePage hero={heroCompare() ? "original" : "gra"} />;
}
