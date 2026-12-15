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
      <div className="i2-sec-head">
        <h2 id="contact-h" className="gra-h text-heading-s font-bold leading-tight tracking-tight">Contact Us</h2>
      </div>
      {/* Ideation 2: each partner as a card — role tag and logo, the name, then email and
          website as ruled rows */}
      <ul className="contact-list grid md:grid-cols-2">
        {CONTACTS.map((c) => (
          <li key={c.id} className="contact-item">
            <div className="contact-top">
              <span className="contact-role">{c.role}</span>
              {/* the logo is decorative here: the name follows as text. GRA's only (no Crisil
                  logo, 2026-12-11) */}
              {c.id === "gra" && <span className="contact-logo"><Image src="/logos/gra-logo.png" alt="" width={105} height={40} className="hero-logo-gra" /></span>}
            </div>
            <p className="contact-name">{c.name}</p>
            <dl className="contact-rows">
              <div className="contact-row">
                <dt>Email</dt>
                <dd>
                  {c.email
                    ? <a href={`mailto:${c.email}`} className="contact-link">{c.email}</a>
                    : <span className="italic text-muted">To be confirmed</span>}
                </dd>
              </div>
              <div className="contact-row">
                <dt>Website</dt>
                <dd>
                  <a href={c.site.href} target="_blank" rel="noopener noreferrer" className="contact-link">
                    {c.site.label}<ArrowUpRight size={13} className="contact-arrow" /><span className="sr-only"> (opens in a new tab)</span>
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
