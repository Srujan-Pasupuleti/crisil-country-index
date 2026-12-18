/** Who stands behind the tracker (user requests 2026-12-02): the Global Renewables Alliance
 *  produces and owns it; Crisil compiles the data; strategic stakeholders join as partners and
 *  collaborators. One list, used by the hero lock-up, the Partners section and Contact Us.
 *  The roles use the wording of Energy Institute's Statistical Review credits.
 *
 *  Logos: put the file in public/logos/ (SVG or a transparent PNG, about 4:1), set `src` and
 *  drop `dummy`. `srcDark`: a white version shown on the dark theme, with no plate. A dummy with no `src` draws a grey box with `label` in it (PartnerLogoImage).
 *
 *  The stakeholder slots are grey placeholder boxes until the real logos arrive (the example
 *  logos of real organisations used in the local mock-up were removed 2026-12-03 so the site
 *  can deploy; scripts/deploy-preview.sh still blocks any logo marked as an example). */
export type PartnerLogo = { name: string; src?: string; h?: number; href?: string; dummy?: boolean; label?: string; example?: boolean; textOnly?: boolean; srcDark?: string };
export type PartnerGroup = { role: string; logos: PartnerLogo[] };

export const GRA_LOGO: PartnerLogo = { name: "Global Renewables Alliance", src: "/logos/gra-logo.png", href: "https://globalrenewablesalliance.org/" };
// No Crisil logo anywhere (client request 2026-12-11): in the Partners section its slot is a
// neutral grey "COMPANY LOGO" box; the hero and Contact Us show no logo for it.
export const CRISIL_LOGO: PartnerLogo = { name: "Crisil", dummy: true, label: "COMPANY LOGO" };

export const OWNER = { name: GRA_LOGO.name, role: "Produced by" } as const;
export const PRODUCER = { name: CRISIL_LOGO.name, role: "Data compilation by" } as const;

/** In display order. Three groups since 2026-12-18 (user: keep only Produced by, In collaboration
 *  with and Data compilation by; "In partnership with" removed). */
export const PARTNER_GROUPS: PartnerGroup[] = [
  { role: OWNER.role, logos: [GRA_LOGO] },
  // the collaborators' logos, supplied by the user 2026-12-18 (white backgrounds made transparent,
  // trimmed, 120px tall); `h` sizes each by area so wide and compact marks look equally weighted
  { role: "In collaboration with", logos: [
    { name: "EnergyTag", src: "/logos/energytag.png", srcDark: "/logos/energytag-white.png", h: 56 },
    { name: "Equatorise", src: "/logos/equatorise.png", srcDark: "/logos/equatorise-white.png", h: 46 },
    { name: "Institute for Energy Economics and Financial Analysis", src: "/logos/ieefa.png", srcDark: "/logos/ieefa-white.png", h: 42 },
    { name: "TransitionZero", src: "/logos/transitionzero.png", srcDark: "/logos/transitionzero-white.png", h: 38 },
  ] },
  { role: PRODUCER.role, logos: [CRISIL_LOGO] },
];
