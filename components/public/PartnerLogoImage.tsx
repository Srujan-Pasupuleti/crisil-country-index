import Image from "next/image";
import type { PartnerLogo } from "@/lib/partners";

/** One partner logo. A dummy (no file yet) is a grey box with its label (.logo-dummy); GRA's PNG
 *  is cropped to its artwork (.hero-logo-gra); other files are served as they are
 *  (unoptimized); `h` sets a logo's height when given. `alt=""` where the name is also given as text next to it. */
export function PartnerLogoImage({ logo, className = "", alt }: { logo: PartnerLogo; className?: string; alt?: string }) {
  const label = alt ?? (logo.dummy ? `${logo.name} logo (placeholder)` : logo.name);
  // credited by name only, no logo (Crisil): the name as text in the site's heading style
  if (logo.textOnly) return <span className={`partner-name ${className}`} style={{ fontSize: "var(--fs-heading-s)", fontWeight: 700, letterSpacing: "-0.01em", color: "var(--ink)" }}>{logo.name}</span>;
  if (!logo.src)
    return <span role={label ? "img" : undefined} aria-label={label || undefined} aria-hidden={label ? undefined : true} className={`logo-dummy ${className}`}>{logo.label ?? "LOGO"}</span>;
  // GRA: the white, transparent version stands in on the dark theme (as in the hero and footer); CSS shows one
  if (logo.src.includes("gra-logo")) return <>
    <Image src={logo.src} alt={label} width={158} height={60} className={`hero-logo-gra gra-on-light ${className}`} />
    <Image src="/logos/gra-logo-white.png" alt={label} width={158} height={60} className={`hero-logo-gra is-light gra-on-dark ${className}`} />
  </>;
  const style = logo.h ? { height: logo.h, width: "auto" } : undefined;
  // a white version for the dark theme, where given; CSS shows one of the two
  if (logo.srcDark) return <>
    <Image src={logo.src} alt={label} width={200} height={60} unoptimized className={`partner-logo logo-on-light ${className}`} style={style} />
    <Image src={logo.srcDark} alt={label} width={200} height={60} unoptimized className={`partner-logo logo-on-dark ${className}`} style={style} />
  </>;
  return <Image src={logo.src} alt={label} width={200} height={60} unoptimized className={`partner-logo ${className}`} style={style} />;
}
