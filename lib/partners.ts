/** Who stands behind the tracker (user requests 2026-12-02): the Global Renewables Alliance
 *  produces and owns it; Crisil compiles the data; strategic stakeholders join as partners and
 *  collaborators. One list, used by the hero lock-up, the Partners section and Contact Us.
 *  The four roles use the wording of Energy Institute's Statistical Review credits.
 *
 *  Logos: put the file in public/logos/ (SVG or a transparent PNG, about 4:1), set `src` and
 *  drop `dummy`. A dummy with no `src` draws a grey box with `label` in it (PartnerLogoImage).
 *
 *  The stakeholder slots are grey placeholder boxes until the real logos arrive (the example
 *  logos of real organisations used in the local mock-up were removed 2026-12-03 so the site
 *  can deploy; scripts/deploy-preview.sh still blocks any logo marked as an example). */
export type PartnerLogo = { name: string; src?: string; href?: string; dummy?: boolean; label?: string; example?: boolean; textOnly?: boolean };
export type PartnerGroup = { role: string; logos: PartnerLogo[] };

export const GRA_LOGO: PartnerLogo = { name: "Global Renewables Alliance", src: "/logos/gra-logo.png", href: "https://globalrenewablesalliance.org/" };
// No Crisil logo anywhere (client request 2026-12-11): in the Partners section its slot is a
// neutral grey "COMPANY LOGO" box; the hero and Contact Us show no logo for it.
export const CRISIL_LOGO: PartnerLogo = { name: "Crisil", dummy: true, label: "COMPANY LOGO" };

export const OWNER = { name: GRA_LOGO.name, role: "Produced by" } as const;
export const PRODUCER = { name: CRISIL_LOGO.name, role: "Data compilation by" } as const;

/** In display order: left column then right, row by row (2 × 2 from md). */
export const PARTNER_GROUPS: PartnerGroup[] = [
  { role: OWNER.role, logos: [GRA_LOGO] },
  { role: "In partnership with", logos: [{ name: "Partner", dummy: true, label: "PARTNER LOGO" }] },
  { role: "In collaboration with", logos: [
    { name: "Collaborator 1", dummy: true, label: "COLLABORATOR LOGO" },
    { name: "Collaborator 2", dummy: true, label: "COLLABORATOR LOGO" },
  ] },
  { role: PRODUCER.role, logos: [CRISIL_LOGO] },
];
