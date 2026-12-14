import Image from "next/image";
import { ArrowUpRight } from "@/components/ui/icons";

/** Contact details for the index's two partners, at the end of the home page, after the
 *  closing card (user request 2026-11-27: option 1 of the placements suggested; all five
 *  hero versions). One box holding the "Contact Us" heading and both partners side by side
 *  (stacked on phones), each with its logo, name, email and website.
 *  The details live here. The emails are dummies (user request, same day) on example.com, the
 *  domain reserved for examples, so no mail reaches a real inbox: replace them with the real
 *  addresses. `email: null` would show "To be confirmed".
 *  On the hero comparison build, email links stay usable (HomeOnlyLinks exempts mailto:),
 *  website links are turned off like every other link that leaves the home page. */
type Contact = { id: "gra" | "crisil"; name: string; role: string; email: string | null; site: { href: string; label: string } };
const CONTACTS: Contact[] = [
  { id: "gra", name: "Global Renewables Alliance", role: "Index owner", email: "contact.gra@example.com", site: { href: "https://globalrenewablesalliance.org/", label: "globalrenewablesalliance.org" } },
  { id: "crisil", name: "Crisil", role: "Data compilation", email: "contact.crisil@example.com", site: { href: "https://www.crisil.com/", label: "crisil.com" } },
];

export function ContactStrip() {
  return (
    <section aria-labelledby="contact-h" className="wrap pb-[clamp(2rem,4vw,3rem)]">
      <div className="contact-box">
      <p className="eyebrow mb-3"><span className="eyebrow-n">05</span>Get in touch</p>
      <h2 id="contact-h" className="gra-h text-heading-s font-bold leading-tight tracking-tight">Contact Us</h2>
      <ul className="contact-list mt-6 grid md:grid-cols-2">
        {CONTACTS.map((c) => (
          <li key={c.id} className="contact-item">
            {/* the logo is decorative here: the name follows as text */}
            {/* GRA's logo only (no Crisil logo, 2026-12-11); an empty slot keeps the names level */}
            <div className="contact-logo" style={{ minHeight: 40 }}>
              {c.id === "gra" && <Image src="/logos/gra-logo.png" alt="" width={105} height={40} className="hero-logo-gra" />}
            </div>
            <p className="mt-4 text-body font-semibold leading-snug text-ink">{c.name}</p>
            <p className="mt-0.5 text-small text-muted">{c.role}</p>
            <dl className="mt-3 grid gap-2 text-small leading-[1.5]">
              <div className="flex gap-3">
                <dt className="w-16 shrink-0 text-muted">Email</dt>
                <dd className="min-w-0 break-words">
                  {c.email
                    ? <a href={`mailto:${c.email}`} className="text-link underline decoration-1 underline-offset-4">{c.email}</a>
                    : <span className="italic text-muted">To be confirmed</span>}
                </dd>
              </div>
              <div className="flex gap-3">
                <dt className="w-16 shrink-0 text-muted">Website</dt>
                <dd className="min-w-0 break-words">
                  <a href={c.site.href} target="_blank" rel="noopener noreferrer" className="text-link underline decoration-1 underline-offset-4">
                    {c.site.label}<ArrowUpRight size={12} className="ml-1 inline-block align-[-1px]" /><span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </dd>
              </div>
            </dl>
          </li>
        ))}
      </ul>
      </div>
    </section>
  );
}
