import { HERO_TOPIC } from "./hero/topic";
import { PartnerLogoImage } from "./PartnerLogoImage";
import { FlowLines } from "@/components/i2/FlowLines";
import { OWNER, PARTNER_GROUPS, PRODUCER } from "@/lib/partners";

/** Partners, near the end of the home page (user requests 2026-12-02, after Energy Institute's
 *  Statistical Review credits): one line saying whose tracker it is, then four groups in a
 *  2 × 2 grid — Produced by (GRA), In partnership with, In collaboration with (strategic
 *  stakeholders), Data compilation by (Crisil) — each a centred heading over its logos
 *  (lib/partners.ts). Logos sit on white tiles in the dark theme, so dark lettering reads. */
export function PartnersSection() {
  return (
    <section aria-labelledby="partners-h" className="wrap pb-[clamp(2rem,4vw,3rem)]">
      <FlowLines variant={1} count={10} className="i2-flow-p" />
      <div className="partners-box">
        {/* Ideation 2: heading and its line side by side, then the groups as cards */}
        <div className="i2-sec-head">
          <h2 id="partners-h" className="gra-h text-heading-s font-bold leading-tight tracking-tight">Partners</h2>
          <p className="text-body leading-relaxed text-ink-2">
            The {HERO_TOPIC} is a {OWNER.name} tracker. {PRODUCER.name} compiles the data and produces the index.
          </p>
        </div>
        <div className="partners-grid mt-10">
          {PARTNER_GROUPS.map((g) => (
            <div key={g.role} className="partner-group">
              <h3 className="partner-role">{g.role}</h3>
              <ul className="partner-logos">
                {g.logos.map((l) => (
                  <li key={l.name} className="partner-tile">
                    {l.href
                      ? <a href={l.href} target="_blank" rel="noopener noreferrer" className="partner-link">
                          <PartnerLogoImage logo={l} alt={`${l.dummy ? `${l.name} logo (placeholder)` : l.name} (opens in a new tab)`} />
                        </a>
                      : <PartnerLogoImage logo={l} />}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
