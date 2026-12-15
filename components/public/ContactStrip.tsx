import Image from "next/image";
import { ArrowUpRight } from "@/components/ui/icons";
import { HERO_TOPIC } from "./hero/topic";
import { FlowLines } from "@/components/i2/FlowLines";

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

/** Ideation 2 (2026-12-15, user: "I don't like the footer"): Contact Us is the page's footer, a
 *  full-width navy band: the heading with a "Back to top" link, the two organisations in two
 *  columns (role, logo on a white chip, name, email and website as ruled rows), and the index's
 *  name as a large faint wordmark along the bottom edge (decorative). */
export function ContactStrip() {
  return (
    <section aria-labelledby="contact-h" className="i2-footer">
      <FlowLines variant={2} count={12} className="i2-flow-f" />
      <div className="wrap">
        <div className="i2-foot-top">
          <h2 id="contact-h" className="i2-foot-h">Contact Us</h2>
          <a href="#hero" className="i2-totop">Back to top <span aria-hidden>↑</span></a>
        </div>
        <ul className="i2-foot-contacts">
          {CONTACTS.map((c) => (
            <li key={c.id} className="i2-foot-item">
              <div className="i2-foot-who">
                <span className="i2-foot-role">{c.role}</span>
                {/* decorative: the name follows as text. GRA's only (no Crisil logo, 2026-12-11) */}
                {c.id === "gra" && <span className="i2-foot-logo"><Image src="/logos/gra-logo.png" alt="" width={105} height={40} className="hero-logo-gra" /></span>}
              </div>
              <p className="i2-foot-name">{c.name}</p>
              <dl className="i2-foot-rows">
                <div className="i2-foot-row">
                  <dt>Email</dt>
                  <dd>
                    {c.email
                      ? <a href={`mailto:${c.email}`} className="i2-foot-link">{c.email}</a>
                      : <span className="italic">To be confirmed</span>}
                  </dd>
                </div>
                <div className="i2-foot-row">
                  <dt>Website</dt>
                  <dd>
                    <a href={c.site.href} target="_blank" rel="noopener noreferrer" className="i2-foot-link">
                      {c.site.label}<ArrowUpRight size={13} className="i2-foot-arrow" /><span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </dd>
                </div>
              </dl>
            </li>
          ))}
        </ul>
      </div>
      <p aria-hidden className="i2-wordmark">{HERO_TOPIC}</p>
    </section>
  );
}
