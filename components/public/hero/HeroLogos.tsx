import Image from "next/image";

/** The partner lock-up at the top of every hero (user request 2026-11-27; Figma 146:78169 and
 *  152:78173), in place of the "Global country index" label and the sample-data badge: the
 *  Global Renewables Alliance logo and the Crisil logo side by side, 48px tall, a thin 32px rule
 *  between them. The Crisil logo is still a placeholder box: replace it here when the brand
 *  kit arrives.
 *  The GRA logo is the supplied PNG (public/logos/gra-logo.png: 1920×1080, opaque, white bands
 *  above and below the artwork): shown cropped to the artwork with object-fit (globals.css,
 *  "hero partner lock-up"), served resized by next/image, and multiplied onto light grounds so
 *  its white disappears. Its lettering is dark, so on the dark heroes the pair sits on a white
 *  plate (CSS, by hero and theme). */
export function HeroLogos({ className = "" }: { className?: string }) {
  return (
    <div className={`hero-logos ${className}`}>
      <Image src="/logos/gra-logo.png" alt="Global Renewables Alliance" width={126} height={48} loading="eager" className="hero-logo-gra" />
      <span aria-hidden className="hero-logos-rule" />
      <span role="img" aria-label="Crisil logo (placeholder)" className="hero-logo-crisil">CRISIL LOGO</span>
    </div>
  );
}
