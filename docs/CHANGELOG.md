# Change log

Every change to the site, newest first: made in a Claude Code session, in the other
Claude chat, or by hand. Each entry says when, where it was made, what changed and why,
and the main files. Code and wording only: no client data (scores, workbook contents).

To catch edits nobody has logged yet: `scripts/changes.sh` lists files changed since the
log was last brought up to date (`scripts/changes.sh diff` for the full diff). After
logging them, run `scripts/changes.sh mark`.

## 2026-12-18 · Claude chat session

- **Country page: no green line under the header.** The pillar section right below the dark header lost its green top rule (user request). `components/public/country/PillarExplorer.tsx`.

- **Preview: theme carried in the file name.** The real viewer dropped the `?theme=` query too, so each preview page now also has dark and light twins (`<page>--dark.html`, `--light.html`); links go to the twin of the theme on screen, which hands it to the theme script. Plain names follow the system setting. Preview only. `scripts/artifact-preview/export.py`.

- **Preview: theme carried in the page address.** The artifact viewer loads each page fresh, so neither storage nor `window.name` survived; the preview's link handler now adds `?theme=dark|light` and hands it to the theme script before it runs (localStorage, else `window.__themeHint`). The earlier `window.name` backup was removed: the viewer keeps its own data there. Preview only. `scripts/artifact-preview/export.py`.

- **Theme kept between pages in the preview.** The switch also stores the choice on the tab (`window.name`), read before first paint when localStorage has nothing; the artifact preview's frame didn't keep localStorage between pages, so every page fell back to light. `app/layout.tsx`, `ThemeToggle.tsx`.

- **Dark theme: white EnergyTag and TransitionZero logos.** Made from the coloured files (every pixel white, transparency kept), so all four collaborators show white with no plate in dark mode. `public/logos/*-white.png`, `lib/partners.ts`.

- **Dark theme: white Equatorise and IEEFA logos.** Supplied by the user; trimmed and sized like the coloured versions (`public/logos/*-white.png`), shown with no plate in dark mode via a new `srcDark` field. `lib/partners.ts`, `components/public/PartnerLogoImage.tsx`, `app/globals.css`.

- **Dark theme: white GRA logo in Partners.** The partners section shows the white, transparent GRA logo with no plate in dark mode, matching the hero and footer. `components/public/PartnerLogoImage.tsx`, `app/globals.css`.

- **Dark theme: arrows and hover text on white buttons visible.** The arrow box on the primary buttons ("Explore methodology", hero CTA), and the hero outline button and back-to-top on hover, used the text colour that is near-white in dark mode; they now use navy. `app/globals.css`.

- **Country scorecards card: the divider beside the country list runs the full height** (user: the line stopped part-way). The list now stretches to the card's height on desktop. `app/globals.css`.

- **Light/dark switch is back, with a dark design for Ideation 2** (user request; it was hidden when Ideation 2 went light-only). The floating switch (bottom right) is restored in the public layout; the pre-paint script again uses the saved choice, else the system setting, instead of forcing light. New block "Ideation 2 — dark theme" at the end of globals.css: navy grounds (#060923 family), cards a step up, white-at-low-opacity lines, white headings with light-blue key words, the hero panel deepening to navy-blue at its foot, partner logos on white plates; the hero, the methodology band and the footer stay as they were. `app/(public)/layout.tsx`, `app/layout.tsx`, `app/globals.css`, CLAUDE.md.

- **Hero capsule a size up** (user request): text 10→11.5px, figures 13→15px, info icon 13→16px, roomier padding; phones a step up too. `app/globals.css`, `components/i2/HeroI2.tsx`.

- **Hero capsule moved outside the hero section** (user: still cut while scrolling — the section after the hero slid over it, because the hero section is its own stacking context). It now sits beside the section in the wrapper, so nothing covers it before it fades. `components/i2/HeroI2.tsx`, `app/globals.css`.

- **Hero: no edge while scrolling, capsule never cut** (user: an edge appeared briefly and cut the capsule). The capsule moved outside the panel, so the panel's scroll clip can't cut it; the hero has no ground of its own and the wrapper behind it is one gradient ending on the sky colour the next section starts with, so the fade has nothing to meet with a step. `components/i2/HeroI2.tsx`, `app/globals.css`.

- **Hero: the capsule sits over the bottom fade** (user: it was being faded out). The panel's backdrop (colour, grid, globe) moved into its own layer `.i2-hero-bg`, and only that layer is masked; the text and the capsule stay solid. `components/i2/HeroI2.tsx`, `app/globals.css`.

- **Hero card: square bottom corners** when it shrinks on scroll (only the top two are rounded), so its bottom edge reads with the fade (user request). `components/i2/HeroI2Motion.tsx`.

- **Hero bottom fade reworked** (user: it didn't follow the scroll, and left a visible band on smaller screens). Now a mask on the panel instead of a coloured overlay, so it fades into exactly what is behind at every size; the scroll timeline also tweens `--clip-b` (the clip's bottom inset), which keeps the fade on the visible edge as the panel shrinks. `app/globals.css`, `components/i2/HeroI2Motion.tsx`.

- **Hero: soft fade at the bottom edge** — the dark panel's last 56–96px fade into the page's sky colour, so the globe no longer ends on a hard line; the band is short so little of the globe is covered. `app/globals.css` (`.i2-hero-panel::after`).

- **Methodology: opening a pillar's rationale no longer pushes the donut and list down** — the rationale wraps to the list's width instead of widening it (which made the row wrap under the text). `app/globals.css`.

- **Methodology "About the index": text wider again, points closer to the pillar names** (user: text too narrow, gap too big). The pillar list is only as wide as its longest name (names on one line from 1024px, 24px before the points); the text takes the rest; gaps trimmed (56→40px, donut 28→20px). `app/(public)/methodology/page.tsx`, `app/globals.css`.

- **Methodology "About the index": narrower text column** so every pillar name in the list beside the donut fits on one line (text basis 360→300px, donut + list 540→620px). `app/(public)/methodology/page.tsx`.

- **Country page: the big pillar bar now matches the list's strips and gaps** — new `FittedTickBar` (`components/ui/TickBar.tsx`) measures its width and fits ticks on the list bars' pitch (3px strips, ~7.6px apart), so a wider bar just has more ticks. `components/public/country/PillarExplorer.tsx`.

- **Comparison table: no "/30" after the column names** (user request); the maximum stays in each cell's hover text and accessible name. `components/public/explorer/Rankings.tsx`, `app/globals.css`.

- **Country page: the big pillar bar's strips are 3px like the pillar list's** (user: they were thicker again). The `.tickbar--scaled` rule widened each strip with the bar; it is removed and the wide bar has more ticks instead (116; 40 on phones). `components/public/country/PillarExplorer.tsx`, `app/globals.css`.

- **Pillar scores shown as points out of each pillar's share of 100** (user: pillar values are not weightages but parts of a score out of 100; e.g. India 23/30 on policy and regulation). New `pillarOutOf`/`pillarPoints` in `lib/bands.ts`; stored scores, bands, colours and bars are unchanged (0–100 per pillar). Updated: the comparison table (cells, headers "/30", hints, band ranges, change column, phone list), the feature card's pillar tiles (and their medians; the "Weight" line dropped), the globe/map hover, the country panel and score drawer, the country page (pillar list, detail, medians, takeaway now "strongest/weakest … (21/25)"), and the methodology (pillar list "30 pts", "30 of the overall 100 points", the scoring steps — the overall score is the sum of the pillar scores — and the bands as a share of the maximum). Rounded pillar points can differ by 1 from the rounded overall score.

- **Reverted the equal pillar columns** — the user preferred the earlier widths, which follow each label. `components/public/explorer/Rankings.tsx`.

- **Comparison table: removed the vertical divider** after the "Change vs. previous" column (user request). `app/globals.css`.

- **Design preview: compare with the previous (placeholder) month** (user request). `DESIGN_COMPARE_WITH_SAMPLE` in `lib/admin/history.ts` lets the current real period be compared with the earlier placeholder period, so "Change vs. previous" and the feature card's "Previous score" show values. Turn it off before launch. CLAUDE.md notes it.

- **Partners: collaborator logos in aligned columns** — two columns from 1280px (Equatorise and TransitionZero start on the same line), one column below that. `app/globals.css`.

- **Partners: real "In collaboration with" logos** — EnergyTag, Equatorise, IEEFA and TransitionZero (supplied by the user) replace the two placeholder boxes. White backgrounds made transparent and trimmed into `public/logos/*.png`; a new optional `h` on `PartnerLogo` sizes each by area so they look evenly weighted. `lib/partners.ts`, `components/public/PartnerLogoImage.tsx`, `app/globals.css`.

- **Methodology: one pillar rationale open at a time** — opening another closes the previous (the `<details>` share a `name`). `app/(public)/methodology/page.tsx`.

- **Methodology: the weights donut stays put** when a pillar's rationale opens (it was vertically centred on the list, so it moved); it now sits at the top beside the list. `app/(public)/methodology/page.tsx`.

- **Methodology: why each pillar has its weight** (artifact comment). The pillar list beside the donut now opens per row (caret, `<details>`) to show the pillar's weight rationale, the way route rationales open on country pages. The rationale comes from the workbook's pillar weight rationale: `Pillar.weight_rationale` is now carried into the published payload (`lib/types.ts`, `lib/cfe/compute.ts`), and the deploy-data payloads were filled from the workbook's scoring-methodology tab. `app/(public)/methodology/page.tsx`, `app/globals.css`.

- **Methodology: Disclaimer section removed** (artifact comment), with its tab. `meta.disclaimer` is now not shown anywhere on the site; CLAUDE.md notes the override. `app/(public)/methodology/page.tsx`.

- **Methodology breadcrumb says "Corporate Sourcing Index"** (artifact comment), in the header and the pinned bar, from `HERO_TOPIC` like the home headline, not the data's index name. `app/(public)/methodology/page.tsx`.

- **Methodology header now matches the country pages:** the dark navy hero with its grid (breadcrumb, white "Methodology" title, meta line, intro), and the compact navy bar pinned at the top once the title scrolls away. `CountryStickyBar` takes an optional breadcrumb link and title id for this; the section tabs stick under it (`--country-head-h`). The old light sticky title (`StickyPageHead.tsx`) is deleted. `app/(public)/methodology/page.tsx`, `components/public/country/CountryStickyBar.tsx`, `app/globals.css`.
- **Comparison table: sticky header is opaque** — on scroll the rows showed through the transparent header and the text overlapped; header cells are now white like the panel. `app/globals.css`.

- **Partners: three groups only** — Produced by (GRA), In collaboration with, Data compilation by; the "In partnership with" row and its placeholder logo were removed at the user's request. `lib/partners.ts`, `components/public/PartnersSection.tsx`.

- **"Change vs. previous" moved to right after Country**, where the rank-movement column used to sit (user's choice). `components/public/explorer/Rankings.tsx`, `app/globals.css`.

- **Score change is now a column, "Change vs. previous"** (user: "keep it as a column but for score"), replacing the arrows beside every score: the last column of the comparison table (and a row in the phone list) shows the sorted measure's change in points since the previous published period, in the old movement chip (▲ +n green, ▼ −n orange, 0 unchanged), with a note under the table. Appears only when a comparable earlier period exists. `components/public/explorer/Rankings.tsx`, `app/globals.css`.

- **Footer: removed the faint "Corporate Sourcing Index" wordmark** along the bottom of the Contact Us band, at the user's request; the band gets its own bottom padding instead. `components/public/ContactStrip.tsx`, `app/globals.css`.

- **Score change since the previous period, back in the comparison table.** Each score (pillars and overall) gets a small ▲/▼ with the points gained or lost, or a dash when unchanged, against the latest earlier published period of the same kind; tooltip and screen-reader text say "Up n since <date>". Shown only when such a period exists (real data is never compared with sample). `components/public/explorer/Rankings.tsx` (`ScoreDelta`), `app/globals.css`.

- **No rank numbers anywhere** (user request, local batch). Home list and feature card ("#1", "#1 of 3 ·",
  previous-ranking lines), table (`SHOW_RANKS = false` in `Rankings.tsx`: no Rank, Previous ranking or
  Movement columns; "Ranked" → "By score", "Rank by" → "Sort by"), search options, explorer panel, country
  header "Global rank", previous/next links ("Ranked above · #2 of 3" → "Previous"/"Next"), and wording.
  Countries are still listed in score order.
- **Route tables: "Finding" column now "Assessment"** (artifact comment). `RouteTable.tsx` (local batch).
- **Country page indicators: larger heading type** (user request): name 17px (was 13px), weight line
  14px (was 12px), pie 16px. Every indicator in every pillar. `KpiBreakdown.tsx` (local batch).
- **Country page legend:** "Index median" on its own line, Low/Moderate/High together on the next (user
  request). `PillarExplorer.tsx` (local batch).
- **Country page: the chosen pillar's bar has strips as thick (relative to spacing) as the pillar list's
  bars** (user request). `.tickbar--scaled` (container units), `TickBar` passes `--tb-n` (local batch).
- **Small uppercase labels in Open Sans** (were the system monospace; user request): `--i2-mono`
  now points at Open Sans, with tabular figures. `globals.css` (local batch).
- **Pillar icons removed** from the country feature card's pillar tiles (artifact comment);
  `components/i2/PillarIcon.tsx` deleted, `CountryListView.tsx` (local batch).
- **Country feature card: "Previous score" in place of "Previous ranking"** (artifact comment): the
  previous comparable period's overall score, or "—" until one exists. `CountryListView.tsx` (local batch).
- **Scorecards heading: "Country profiles and performance scores"** (was "rankings"; artifact comment).
  `ExploreWorkspace.tsx` (local batch).
- **Hero lead text replaced** with the wording given in an artifact comment ("Explore how effectively
  countries enable businesses to procure renewable power…"). `HeroI2.tsx` (local batch).
- **Hero: "Corporate Sourcing Index" semibold (600)**, the rest of the headline stays regular (local batch).
- **Hero: the globe version only** (user's pick; local batch, not pushed). `HeroVisual.tsx` renders the
  contour globe; the V2 landscape (`TopoTerrain.tsx`, deleted) and the V1/V2 switcher and its CSS removed.
- **Pushed live** (user: "push"): `preview` → `main` (Policy recommendations placeholder, cards in one row).
- **Policy cards: all four in one row from 640px up** (two by two on phones), user request. `globals.css`.
- **Country pages: "Policy recommendations" placeholder section** (branch `preview`; user request), after
  Pillar performance and before the previous/next countries: heading in the Pillar performance style,
  placeholder text, four empty filled cards (4 across on desktop, 2 on tablet, 1 on phones).
  `country/[slug]/page.tsx`, `.policy-cards` in `globals.css`.
- **Pushed live** (user: "push"): `preview` → `main` (methodology header fill and leaked fade fix).
- **Fix: methodology/country pages showed the home page's sky fade and a flat block behind the title
  after navigating from the home page** (branch `preview`; user report). Next keeps the home page (hidden)
  in the DOM, so `.i2:not(:has(#hero))` failed: the fade now sits on `.i2-hero-pinwrap`, `.i2` is plain
  #f9f9f9. The sticky `.page-head` is transparent until stuck. `app/globals.css`.
- **Pushed live** (user: "yes"): `preview` → `main` (navigation crash fix).
- **Fix: "This page couldn't load" when leaving the home page on desktop** (branch `preview`; reported on
  Vercel). The hero's GSAP scroll pin wrapped `#hero` in a pin-spacer, so React's client navigation hit
  "insertBefore … not a child of this node". The hold is now CSS (`position: sticky` inside
  `.i2-hero-pinwrap.is-held`, with a 55vh spacer) and the ScrollTrigger only scrubs; same look.
  Reproduced and verified on a local production build (`next start`): 36 navigations, no errors.
  `HeroI2.tsx`, `HeroI2Motion.tsx`, `app/globals.css`.
- **Pushed live** (user: "yes"): `preview` → `main` (shared Sources list removed).
- **Country page: the shared "Sources (n)" list under a pillar's indicators removed** (branch `preview`;
  user request): each procurement route's row in the indicator's route table already shows its sources.
  Indicators with their own sources keep their lists. `KpiBreakdown.tsx`, comments in `RouteTable.tsx`.
- **Hero headline: "Corporate Sourcing Index" on its own line**, pushed straight to `main` at the user's
  request. `HeroI2.tsx` (topic span is a block line), `.i2-hero-title` max-width 980px so line one fits.
- **Pushed live** (user: "push it"): `preview` merged into `main` (full-width intro text).
- **Section intro text runs the full content width** (branch `preview`; user request). Removed the
  64ch/60ch caps on the scorecards intro (`.cl-lead`), the rankings intro (`Rankings.tsx`), the methodology
  intro (`methodology/page.tsx`, `loading.tsx`) and the country header summary (`country/[slug]/page.tsx`,
  `CountrySkeleton.tsx`); a CSS guard in `globals.css`. The centred hero text keeps its width.

## 2026-12-16 · Claude chat session

- **Ideation 2 goes live** (user request: "update in the main site"). `ideation-2` fast-forwarded into
  `preview` and `main`; both Vercel projects rebuild from `main`. CLAUDE.md notes the change.

## 2026-12-15 · Claude chat session

- **Ideation 2: white GRA logo in the footer's Contact Us** (branch `ideation-2`; user request). The
  white transparent logo, no white plate, 32px tall. `ContactStrip.tsx`, `app/globals.css`.
- **Ideation 2: every green is GRA's official green #95C11F** (branch `ideation-2`; client request via the
  user; read from globalrenewablesalliance.org, Elementor accent colour). #8cc63f (High band, accents,
  pill dot, link hover) and #18ad2b (live dot, third pillar, methodology leaf) → #95c11f; the pillar's
  large-text ink → #4f6e00. Darker text-contrast variants and the movement colours unchanged.
  `app/globals.css`, `lib/bands.ts`, `components/ui/WeightPie.tsx`, methodology and country pages.
- **Ideation 2: rule between the country list and its detail; hero rounds its corners on scroll** (branch
  `ideation-2`; user request). Hairline right of `.cl-list` (under it when stacked); the hero panel's
  scroll clip-path now also rounds to 20px (`HeroI2Motion.tsx`).
- **Ideation 2: capsule shows the last-update date with an info tooltip** (branch `ideation-2`; user
  request). "Last updated on <date>" (date only on phones) plus an info button whose tooltip (hover, focus,
  tap) holds the client's monthly-update note and the full dated line; that line no longer sits under the buttons.
- **Ideation 2: the hero chip becomes a small one-line capsule** (branch `ideation-2`; user request).
  Figures + "Updated monthly" only, rounded, fixed at the foot of the screen until the page scrolls;
  shorter labels on phones. The dated "Last updated on …" line (client wording) is back under the buttons.
- **Ideation 2: hero figures and update line in one chip at the foot of the hero; switcher to the top**
  (branch `ideation-2`; user request, both hero versions). The two floating figure pills and the update
  line under the buttons become one dark chip (`HeroI2.tsx`, `HeroI2Stat inline`); the V1/V2 switcher
  moves to the top right (top centre on phones); both fade away once the page scrolls (`HeroVisual.tsx`).
- **Ideation 2: second hero version, a contour landscape with wind turbines, switchable** (branch
  `ideation-2`; user request). New `components/i2/TopoTerrain.tsx` (three.js height field drawn as
  slowly moving contour lines, low hills, five turning turbines) and `HeroVisual.tsx` (a review switcher
  at the bottom of the screen, V1 Globe / V2 Landscape, kept in `?hero=` and the browser).
- **Ideation 2: previous ranking back in the country feature card** (branch `ideation-2`; user request).
  Always shown under the name in `CountryListView.tsx`: the rank as published, or "—" (with the reason
  for screen readers) until an earlier assessment period exists. Label styled like the card's other labels.
- **Ideation 2: hero grid fades out from the top; buttons no longer move on hover** (branch `ideation-2`;
  user request). Mask gradient on `.i2-hero-grid`; the magnetic pull removed from `I2Motion.tsx`.
- **Ideation 2: finer hero grid, white globe, white GRA logo** (branch `ideation-2`; user request).
  Grid 64px at 4% white; the globe's contours, glow, rim and dots are white; new
  `public/logos/gra-logo-white.png` (white, the original's darkness as opacity) shown on the hero
  with no plate via `HeroLogos light`.
- **Ideation 2: hero gradient after the user's reference** (branch `ideation-2`). Deep navy at the
  top easing through indigo and slate to a pale sky at the foot (into the light page), a wide
  faint 140px grid, no glows; the globe's face no longer paints (it still hides the far side), so
  the gradient shows behind its contours; the figure tags use a darker glass to stay legible.
- **Ideation 2: no wind turbines on the hero globe** (branch `ideation-2`; user request). The
  turbines and their code are removed from `TopoGlobe.tsx`; the contours, glow and dots stay.
- **Ideation 2: rankings container spaced out** (branch `ideation-2`; user: too cluttered). More
  padding in the container, 16px between toolbar controls, 22px to the key, 36px to the table,
  taller rows (16px above and below), more room under the headers.
- **Ideation 2: rankings headers all two lines** (branch `ideation-2`; user request). Each
  column header's width is set from its own label's best two-line split at a word break
  (`twoLineWidth` in `Rankings.tsx`), so every header takes exactly two lines, whatever the pillar
  names; Rank now uses the same mono capitals as the other headers.
- **Ideation 2: compact closing band, clearer section breaks** (branch `ideation-2`; user request).
  The navy "How the scores are built" band had its padding twice; it is now a compact band
  (40–60px) without the curved lines. Rankings sits on a shade darker (#f2f2f2) with a hairline
  above it; Partners is on white; the navy bands separate the rest.
- **Ideation 2, fifth pass: one calm system** (branch `ideation-2`; user: background too
  cluttered, square corners on every card, headings regular weight in a dark shade with only the
  key word in the brand colour, font and spacing to feel like one family; reference
  bequant.com/advanced-network-analytics). Removed the grid patterns, colour washes and the
  closing band's streaks; only the sky fade under the hero remains (home page only). Square
  corners on all cards, containers, buttons and controls; the hero card draws in without rounding.
  Containers are plain white with one hairline. One heading style everywhere (regular, navy, key
  word in GRA blue; sky on navy bands) with key words marked in the explorer, closing band and
  methodology headings; one body style under headings; 112px section rhythm (72px on phones), 48px
  from heading block to content. Files: globals.css "fifth pass", `ExploreWorkspace.tsx`,
  `ClosingSection.tsx`, methodology `page.tsx` (`withKey`), `HeroI2Motion.tsx`.
- **Ideation 2, fourth pass** (branch `ideation-2`; user: lines must not overlap text; put each
  data block in one container; a better line motif such as a grid; make some hero contours glow
  like bequant.com). The flowing lines (`FlowLines.tsx`) and the vertical guide lines are
  removed; a fine square grid now shows only in the page's side margins (stage, Partners,
  footer) and framing each container's sides and foot, never behind text. The explorer (list,
  country card, four pillars) is one glass container with hairline dividers, the country card
  inset in it; the rankings toolbar, key, table and notes are a second glass container. On the
  hero globe every eighth contour glows, lit by slow sweeping bands of light (`TopoGlobe.tsx`).
- **Ideation 2, third pass: dark hero over a light page, lines and glass** (branch `ideation-2`;
  client feedback: a dark hero is fine if it is not a static block, subtle abstract/geometric lines
  throughout, a touch of glassmorphism, fewer boxes; reference sharplink.com). The hero is a dark
  panel (navy deepening to blue, fine grid, drifting glow, the globe in a night palette) on a light
  sky-to-cream page; on desktop it is held briefly while it draws in to a rounded card (GSAP pin
  and clip-path), on phones it ends in rounded corners. New `components/i2/FlowLines.tsx`: bundles
  of fine curves that draw with the scroll, in the explorer/rankings stage, Partners and the
  footer; faint vertical guide lines at the content edges. The scorecards are frosted glass on
  soft colour; the rankings table has no box or band, only dividers on the page. Files:
  `HeroI2.tsx`, `HeroI2Motion.tsx`, `TopoGlobe.tsx` (`dark`), `FlowLines.tsx`, `HomePage.tsx`,
  `PartnersSection.tsx`, `ContactStrip.tsx`, globals.css "Ideation 2, third pass".
- **Ideation 2: more space under the hero** (branch `ideation-2`; user request): the explorer's
  heading now sits about 130px below the hero on desktop (was 76px), less on phones.
- **Ideation 2: pillar icons** (branch `ideation-2`; user request). The explorer's pillar cards
  show an icon on a soft tint of the pillar colour instead of the colour square. New
  `components/i2/PillarIcon.tsx`: Phosphor-style icons picked from words in the pillar's own name
  (scales, rising chart, database, lightning), a neutral grid icon for any other pillar, so no
  pillar is named in code.
- **Ideation 2: rankings band and a new footer** (branch `ideation-2`; user: the scorecards and
  rankings did not read as separate sections; did not like the footer). Rankings is now a
  full-width white band meeting the navy band directly, with the gap above it closed. Contact Us
  is rebuilt as the page's footer: a navy band with the heading and a "Back to top" link, the two
  organisations in two columns (role, logo on a white chip, name, email and website rows), and
  the index name as a large faint wordmark along the bottom edge. Files: `ContactStrip.tsx`,
  `I2Motion.tsx`, globals.css "Ideation 2".
- **Ideation 2: Partners and Contact Us as their own sections** (branch `ideation-2`; user: the
  boxes felt like containers dropped on the page, and there were gaps). Each is now a full-width
  band (Partners on white, Contact Us on light grey) with the heading on the left and ruled rows
  on the right: one row per partner role with its logos (placeholders as dashed outlines), one
  row per organisation with role, logo and name beside email and website. The cards are gone;
  the empty space above the first country in the explorer list is removed.
- **Ideation 2: no corner marks on cards** (branch `ideation-2`; user request). The corner ticks
  are removed from every card (explorer, rankings, partners, contact); plain hairline cards.
- **Ideation 2: Partners and Contact Us restructured; heading numbers removed** (branch
  `ideation-2`; user: the sections read as text written on the page, no structure; drop the
  "01 /" labels). Both sections open with a header row (heading left, Partners' line right);
  partner groups are four cards (role label, logos in framed tiles); each contact is a card
  (role tag and logo, the name large, email and website as ruled rows). The number labels above
  section headings are gone everywhere. Files: `PartnersSection.tsx`, `ContactStrip.tsx`,
  globals.css "Ideation 2".
- **Ideation 2: stays light** (branch `ideation-2`; user saw the home page turn dark after going
  back from a country page). The pre-paint script in `app/layout.tsx` now also watches
  `data-theme` and puts it back to light if anything sets it to dark later (a saved preference,
  the host page). Ideation 2 has no dark design.
- **Ideation 2, hero copy and style** (branch `ideation-2`; user: shorter text, same meaning,
  closer to their reference). Headline now "Benchmark country readiness with the Corporate
  Sourcing Index" (two-tone: key words navy, connecting words grey, index name blue, weight 600);
  paragraph shortened to one sentence; the "Last updated…" line keeps the client's wording.
  Buttons across Ideation 2 are compact and sentence case (44px, 8px radius). Files:
  `components/i2/HeroI2.tsx`, globals.css "Ideation 2".

## 2026-12-14 · Claude chat session

- **Ideation 2, hero second pass** (branch `ideation-2`; user: smaller headline and figures,
  centred like their reference, no country singled out, moving topography and tiny wind
  turbines on the globe, calmer headline-to-paragraph ratio). Hero centred; headline
  clamp(1.75rem, 3vw, 2.75rem) over an 18px paragraph; the two figures are small floating pills
  over the globe. New `components/i2/TopoGlobe.tsx` replaces `DotGlobe`: a dome rising from the
  hero's lower edge with animated contour lines (noise field, every fourth line stronger),
  faint dotted land, ~30 tiny spinning wind turbines on evenly spread land points, a dashed
  outline; no country highlighted, no arcs.
- **Ideation 2** (branch `ideation-2`, not on `preview`/`main`; user: "same UX and information, a
  more modern, interactive UI with GSAP and three.js, like bequant.com in light theme with our
  palette"). New dependencies `gsap`, `three` (+ `@types/three`), asked for by the user. New
  `components/i2/`: `HeroI2` (same hero content, light Bequant-style layout, words rise in),
  `DotGlobe` (three.js dotted-land globe from the site's world geometry; assessed countries in
  GRA blue with lime rings and energy arcs; drag, pointer tilt, scroll recede; no names or
  scores), `Streaks` (three.js light streaks on the closing band), `I2Motion` (GSAP
  ScrollTrigger reveals, magnetic CTAs, scroll-progress line). Light only (theme switch hidden).
  CSS block "Ideation 2" in globals.css: numbered section headings, mono labels, square
  hairline cards with corner ticks. Reduced motion: all still, nothing hidden.
- **Repetition removed** (user: "remove whatever is unnecessary and repeating"), on `preview`:
  hero "Data as of" figure (the line above gives the dates); explorer eyebrow and the list's
  "Country rankings" label (the heading says it); "Current rank" in the country card (the label
  shows "#1 of 3"); the strongest / most-room card (the pillar cards show it); rankings eyebrow;
  the scale sentence above the rankings (the legend shows the levels); "Showing 3 of 3
  countries" unless the list is cut; the closing card's "How the index works" line; on
  Methodology the update dates in the top line (kept in About) and the scale note under the
  indicator anchors (How scores are calculated says it). Previous-ranking fields, columns and
  notes now appear only once an earlier assessment period exists (they all said "Not ranked").
  The layout's closing band now hides by CSS whenever the home page's own one is there (it showed
  twice in the artifact preview).
- **Explorer and rankings as elevated cards, with load animations** (user feedback after the
  design refresh: "more modern and interactive", grey background, subtle elevated cards like the
  reference dashboards). The explorer is a bento grid on a grey band: the country list, a navy
  feature card (name, ranks, the tick gauge, a glass "Open the full profile" button, glow and
  line texture), one card per pillar (score, level pill, tick bar with the index median, weight)
  and a strongest / most-room card. Cards rise in one after another and the scores count up when
  the section scrolls into view (`useInView`, `CountUp` in `CountryListView.tsx`); cards lift
  on hover; the gauge and tick bars redraw when the country changes. The rankings table sits in
  the same white card on its grey band, rows highlight on hover. Off under reduced motion.
  `CountryListView.tsx`, `components/ui/ArcGauge.tsx` (`display` prop), `app/globals.css`.
- **Design refresh from the client's feedback** (set the site apart from About Time; references:
  bequant.com and dashboard shots with tick charts). On the `preview` branch:
  light hero in the light theme (navy type, blue→cyan topic, navy primary button, GRA line
  texture and soft lime/cyan/blue light behind it, slowly drifting); the dark theme keeps the
  navy hero. The hero's three figures on a frosted glass panel. No boxed cards: the explorer's
  detail panel and pillar tiles, Partners, Contact Us and the Methodology steps, source kinds,
  notes and indicator tables now sit on hairlines and spacing; the rankings on a full-width
  tinted band with the line texture; the closing section a full-width dark band with glow.
  New infographics: `components/ui/TickBar.tsx` (scores as rows of ticks, with the index median
  as a taller ink tick; on the explorer tiles, the country page's pillar list, pillar detail and
  overall score) and `components/ui/ArcGauge.tsx` (the overall score as a half-circle of ticks
  in the readiness colours, hover names each level). Both animate in when the country changes
  (off under reduced motion). `app/globals.css` ("Design refresh" block), `HeroMetrics.tsx`,
  `ClosingSection.tsx`, `CountryListView.tsx`, `PillarExplorer.tsx`, country page.
- **Version 5 is the home page** (the client liked the hero comparison's Version 5, the GRA
  look): `/` and `/v1` now render `Hero look="gra"`, so the GRA line texture, semibold hero
  title with the lime rule, rounded lime buttons and the rest of the Version 5 home-page styling
  apply. The comparison build (`HERO_COMPARE=1`) keeps its Original at `/`. Version 5 now keeps
  today's colour decisions (charcoal/grey text, white on navy, exact readiness colours,
  charcoal on lime). Its shapes (rounded buttons, fields, menus, score chips) apply on every
  page, and section headings (`.gra-h`) are semibold. `app/(public)/page.tsx`,
  `app/(public)/v1/page.tsx`, `app/globals.css`. On the `preview` branch.
- **Code moved to GitHub `Srujan-Pasupuleti/crisil-country-index`** (private), with both Vercel
  projects (crisil-country-index, crisil-hero-compare) connected to it: every push to `main`
  deploys both. Published datasets for the two sites in `deploy-data/<site>/admin`;
  `scripts/vercel-prepare.mjs` (npm `prebuild`, Vercel only) copies the site's dataset to
  `.data/admin` and stops the build on example logos, workbooks, PDFs or `.env` files.
  `next.config.ts` ships `.data/admin` with the server functions.
- **Readiness levels in GRA colours** (user's choice): Low light orange #f79424, Moderate yellow
  #f2c900, High light green #8cc63f (were three greens), charcoal text on all three. Score
  chips in the light theme now show the exact colours instead of lightened mixes. The levels
  read by hue (orange → yellow → green) rather than by lightness. `app/globals.css`,
  `lib/bands.ts`.
- **Pillar colours: GRA's four secondary colours** (user's choice): blue #0069b3, orange #ff6300,
  green #18ad2b, cyan #00bcf3 (yellow #f2c900 for a fifth). Was blue, light orange, cyan,
  yellow. Green is now a pillar colour as well as the readiness colour. Darker large-text
  versions updated (orange #c24a00, green #12841f 4.8:1). `components/ui/WeightPie.tsx`.
- **More colours from GRA's website** (user's choice): dark sections (hero, closing card,
  country header, sticky bar) navy #05072b/#080b36 → #030749 and glow #0b2a5c → #021f53 (the
  navy on GRA's Global Renewables Summit 2026 page); Overall Score column #e3efeb/#8fbcb0 →
  #f2f2f2/#d1d1d1; logo placeholders #e5e8ec → #e2e8f0; CFE leaf icon #5b8a00 → GRA green
  #18ad2b; shadows and the map hatch in black instead of #1f211c; /v1 map in GRA greys (sea
  #e2e8f0, land #f9f9f9 / #d9d9d9, borders #c9c9c9); map zoom hint in charcoal.
  `app/globals.css`, `app/(public)/methodology/page.tsx`.
- **Light-theme greys from GRA's website** (user's choice): stronger lines #c5cfdc → #d1d1d1,
  light fills (selected country row, score-bar tracks) #eef2f7 → #f9f9f9, active tab and
  selected pillar row #eaf3fa → #f2f2f2. `app/globals.css`.
- **Text colours follow GRA's website** (user request; read from globalrenewablesalliance.org):
  body text charcoal #353535, secondary text grey #54595f (also the eyebrow labels, which were
  dark lime), headings and links GRA blue #0069b3. On dark surfaces (hero, closing card,
  country header) and in the dark theme: white, white at reduced opacity for secondary text,
  links and headings GRA cyan #00bcf3. Lime buttons and dark band chips: charcoal text
  (GRA's white on lime fails AA). GRA's #7a7a7a meta grey not used (fails AA for small text).
  `app/globals.css` (block "GRA text colours", end of file), `lib/bands.ts`,
  `app/(public)/country/[slug]/page.tsx`, `components/public/country/CountryStickyBar.tsx`.
- **Methodology: new "Corporate Sourcing" section** above "About the index", first in the
  section list. Placeholder text for now, to be replaced with the client's wording. Text runs
  the full width of the content column (no 72ch limit), in the same body size as the
  "About the index" text.
  `app/(public)/methodology/page.tsx`, `loading.tsx`.

## 2026-12-11 · Claude chat session · uncommitted

Client text changes:
- Hero: heading "Benchmarking country readiness for corporate renewable power sourcing with / Corporate Sourcing Index"; new body copy; CTAs "Country scorecards" and "Explore methodology"; a line under the CTAs: "Updated monthly · Last updated on …, based on data collected up to …" (the client's wording).
- Data freshness (lib/updates.ts): optional workbook meta fields last_updated and data_cutoff (YYYY-MM-DD; template, validator, compute). Shown in the hero, the methodology header line and the methodology "About the index" section, with the client's note: "The Index is live and updated monthly, so there may be a slight delay in capturing regulatory & market developments." (placed after the ownership line in About the index). The current published edition (Dec 2026) was given last_updated 2026-12-02 (its publish date) and data_cutoff 2026-12-01 (the date on the findings workbook) — to confirm.
- "Composite score" is "Overall Score" everywhere on the public site (tabs, columns, labels, country page, methodology); "Band" filter is "Readiness level", "All bands" "All levels".
- Country list section: heading "Country rankings and performance scores"; list label "Country rankings"; no country codes; "Rank now" → "Current rank"; pillar tiles show the readiness level at the end of the bar; larger pillar names, rank numbers and current rank.
- Rankings: new intro sentence.
- "Where countries stand" (score distribution) removed from the home page.
- Country page pillar detail and the score drawer: text one step larger; the pillar list rows at 14px and the list column 340px wide (all pillar names on one line).
- Pillar tiles in the country list: names 16px, scores 28px; readiness level under the bar, at its right end.
- Pillar detail (country page and score drawer): when every indicator of a pillar lists the same sources, they are listed once below the indicators under "Sources (n)"; when indicators have their own sources, each keeps its own list. Duplicate links are dropped either way.
- Route rows (indicators assessed per procurement route): each route's own sources now also appear in its drop-down, under the rationale (matched by the route label on each source line, with aliases Green Power Exchange → Green power trading, REC → RECs). Rows with sources but no rationale are now expandable too. Unmatched labels (Indonesia: "Green energy as a service by utilities", "WRI"; Philippines: "GEOP") stay in the pillar's Sources list only — to confirm which route they belong to.
- Source badges: badges that would read the same (several documents from one website for one route, given as bare links in the sheet) are numbered "Document 1, 2 …" (SourceBadges.tsx); inside a route's drop-down the route name is left off the badge. Open question 6 asks Crisil for document titles.
- Dark surfaces all in GRA navy (charcoal #353535 tried and reverted the same day): the country page header, its pinned bar and the closing card were still charcoal (#101819) because their base rules came after the GRA block; now #05072b with the navy glow, and their muted text, links, focus ring and hover in GRA tones (no teal).
- Indicator findings and route tables: no box — a 3px line on the left in the pillar's colour with the content indented beside it; a route's drop-down is indented a step further.
- Country flags removed site-wide (lib/flag.ts SHOW_FLAGS = false).
- Crisil logo removed everywhere: hero lock-up (GRA only), Contact Us (name only), Partners "Data compilation by" (a grey "COMPANY LOGO" box).

## 2026-12-03 · Claude chat session · uncommitted

- Partners section: the example logos (Ember, KPMG, Kearney) are replaced with grey placeholder boxes (PARTNER LOGO, COLLABORATOR LOGO), so the deploy block no longer applies.
- Version 3 home page (client request: remove the map, show each country's data): the Country Explorer is now a list of the assessed countries beside a detail panel (components/public/explorer/CountryListView.tsx; option B of the mock-ups). ExploreWorkspace takes layout="list" (default) or "map"; the map version (Version 1) stays at /v1.
- Version 3 landing page: no globe in the hero (Hero globe={false}); a scroll cue sits under the metrics instead and the Earth-imagery credit goes with the globe. /v1 keeps the globe.
- Version 3 hero → explorer: the navy → light scroll blend is kept, cross-faded so the screen is never empty — hero text fades out over .12–.50 of the scroll, the ground blends over .18–.55 and the explorer fades in over .28–.60.
- Country page: the country silhouette and the "View on map" button are removed from the header (no maps on the country page); the header text runs full width. Loading skeleton to match.

## 2026-12-02 · Claude chat session · uncommitted


- LOCAL MOCK-UP ONLY: the Partners section's stakeholder slots show example logos cut from the user's Energy Institute screenshot (Ember under In partnership with; KPMG and Kearney under In collaboration with; public/logos/example/, `example: true` in lib/partners.ts). Crisil stays a grey CRISIL LOGO box. scripts/deploy-preview.sh now stops while example logos remain, so they can't reach Vercel.

- Hero lock-up reverted to GRA logo | Crisil logo box side by side at 48px, without the "Data compilation by" caption.

- Square corners on the closing card ("How the scores are built"), the Partners box and the Contact Us box.

- Partners section reworked to Energy Institute's credit wording: Produced by (GRA), In partnership with, In collaboration with, Data compilation by (Crisil), a 2 × 2 grid of centred headings over logos; the intro line runs full width; the 'logos will appear here' note is gone. Dummy logos (public/logos/dummy/: Crisil, Northwind, Solara, Helix Grid) stand in for every logo but GRA's, here, in the hero lock-up (caption now 'Data compilation by') and in Contact Us (Crisil role 'Data compilation').

- Ownership and partners (lib/partners.ts): the hero lock-up shows GRA as owner and Crisil, smaller, under "Data and production by"; a new Partners section on the home page (after the closing card, before Contact Us) says the index is a GRA tracker with data and production by Crisil, shows both logos under "Owned by" / "Data and production by", and a Strategic stakeholders row with four placeholder logo tiles (add entries with a logo in public/logos/). Contact Us labels each partner's role; the Methodology "About the index" section carries the same ownership line.

- India's official boundary on every map, globe and country silhouette: the geometry is now Natural Earth's India point-of-view edition (10m, simplified with mapshaper to data/world-50m-ind.json and data/world-110m-ind.json, same shape and ids as world-atlas), so all of Jammu & Kashmir and Ladakh are part of India. The Asia-Pacific map uses Mercator (conformal) instead of a rotated Equal Earth, so countries keep their true shape.

- Fix: the hero half-globe showed the drawn map instead of the photographic Earth. The globe's line-drawing factor was named --line, which is also the border colour token, so its opacity maths broke wherever it wasn't overwritten (the hero half-globe, i.e. mobile before and now every width). Renamed to --line-look.

- Regional map keeps the scroll-driven background blend (dark navy → light, --bg-mix) at every width instead of the static gradient at the hero's foot; the explorer's heading, toolbar, panel and legend fade in after the blend (--explore-in).

- Homepage map is Asia-Pacific only (lib/map-scope.ts, MAP_SCOPE = "apac"): a flat Equal Earth map centred on 110°E and fitted to India–Pacific / Japan–New Zealand, clipped to the viewer. The Globe / Flat toggle and the hero-to-explorer globe transition are off; the hero keeps its own half-globe (now facing Asia) at every width, and on lg+ the hero is content height like below lg. Set MAP_SCOPE to "world" to restore the globe, world map and transition.

- Page-level dividers are a light GRA lime (--rule-green, #95c11f at 70% over the page colour; .rule-green): under the Methodology header, the sticky header's bottom edge, and the country page's Pillar performance section. Table and list rules stay neutral.

- Section headings follow GRA's website: bold GRA blue with a short 3px lime rule under them (.gra-h; .gra-rule on the navy closing section). Methodology: page title and section headings (now 24px) use it, and the grey full-width dividers between sections are gone. Also applied to the home section headings, Contact Us, and the country page's Against the index / Pillar performance.

- Readiness bands use GRA greens only (Low #d3e9a0, Moderate #7dbb3c, High #1f7a2e; five-step ramp #d3e9a0 #a8d36e #7dbb3c #287f30 #1f7a2e). Pillars drop lime and teal and use blue #0069b3, light orange #f79424, cyan #00bcf3 and yellow #f2c900 (orange #ff6300 for a fifth), so a green always means a readiness level. All chip text clears 4.5:1.

**GRA colours across the whole site** (user request: "align the colours to GRA's website
like Version 5"; both sites; not yet deployed): Version 5's colour system — not its rounded
corners, line texture or heading rules — is now the default everywhere: GRA's slate
neutrals, blue links, focus and selection markers, section headings in GRA blue with solid
colour instead of gradient words, lime buttons with navy text, the light-blue composite
column, Version 5's livelier band ramp, and GRA's deep navy for the hero, the closing card
and the country-page header (dark theme: the same on GRA navy). Pillar colours (methodology
donut, indicator pies) move to GRA's palette: blue, lime, teal, light orange.
Files: `app/globals.css` ("GRA colours, site-wide"), `components/ui/WeightPie.tsx`.

**Crisil's 1 Dec findings workbook imported: all three markets, new indicator set**
(user request). Published locally as Version 9 (reporting period Dec 2026, sample notice
off — Crisil's own draft findings) and added to the sigma preview's dataset
(`.data/deploy/country/`), to go live with `deploy-sigma.command`. The workbook and its
conversion stay in git-ignored `.data/cfe/`.

**Scoring: a route scored 0 counts** (user decision): in Crisil's sheet a procurement route
that isn't available in a market is scored 0 and counts in the route average; "Not
applicable"/"NA" routes are left out. The validator and the upload template now accept 0
(as "not available"; no between-levels warning), and the methodology's scoring text says
so. India and the Philippines now match Crisil's totals exactly.

**Importer reads every country tab** (`scripts/cfe-import.mjs`): one tab per market,
indicators defined by the first tab and checked on the others, text instead of a score =
no score, and `--base <framework.json> --as-of YYYY-MM` keeps the site's wording, routes
and countries from the live version.

**Launcher for the sigma preview**: `deploy-sigma.command` (next to the project folder) runs
`scripts/deploy-preview.sh country` with the Vercel login on the Mac.

**Importer: sources and short findings** (found checking the result): a Source cell's
numbered lines keep their label ("GEOP - 1. …", "2. …"), each link is its own source, and
links to files on someone's own computer (`file:///C:/Users/…`) are never published: only
the document's name is kept, without link or path. A verdict on its own ("Available",
"Not applicable") is the finding. Validation accepts a finding or a rationale for a score.
Republished as Version 10; Version 9 (which still had those paths) left out of the sigma
dataset and moved to `.data/_to_delete/`.

**Methodology › Indicator scores** says what a 0 means (route or measure not available,
counts as 0; routes that don't apply are left out).

Files: `scripts/cfe-import.mjs`, `lib/cfe/validate.ts`, `lib/cfe/template.ts`,
`app/(public)/methodology/page.tsx`.

## 2026-11-27 · Claude Code session · batch/2026-11-27 (committed, not pushed)

**Batch redeployed to both preview sites** (user request): both now at 52f5694: the shorter
scale note beside the strip on the methodology page and the one-box "Contact Us"; each
checked on the live sites (all five comparison versions). Production unchanged.

**Scale note shorter, strip beside it; "Contact Us" in one box** (user request; both sites;
not yet deployed): the scale strip's line now ends "…and 1 (Low)." (the clause about 4 and 2
removed; the strip shows them). On the methodology page the line sits on the left and the
strip on the right, on one row (stacked on narrow screens; `ScaleStrip inline`); the
scoring-scale sheet keeps them stacked. The contact section is renamed "Contact Us" and its
heading and both partners now sit in one box, side by side with a hairline between them
(stacked on phones); Version 5 rounds the box.
Files: `components/public/ScaleStrip.tsx`, `app/(public)/methodology/page.tsx`,
`components/public/ContactStrip.tsx`, `app/globals.css`.

**Batch redeployed to both preview sites** (user request): both now at e04adf3: the partner
logos in every hero (sample notice under the buttons), the contact section with the dummy
emails, and the 5-to-1 scale strip with three-level tables and sheets; each checked on the
live sites (all five comparison versions). Production unchanged.

**Scoring scale: 4 and 2 out of the tables, the whole 1–5 scale shown instead** (user
request; both sites; not yet deployed): the methodology's indicator tables and the country
page's scoring-scale sheet go back to the anchored levels only (5 High, 3 Moderate, 1 Low;
reverses the 4/2 columns and cards added earlier today). So it stays clear that the scale is
1–2–3–4–5, a new scale strip (`ScaleStrip`) shows every whole score as chips on a line,
5 → 1 like the columns and cards below it, Low / Moderate / High under 1, 3 and 5, and a line:
"Scored in whole numbers from 1 to 5. Descriptions are given for 5 (High), 3 (Moderate) and
1 (Low); a 4 or 2 lies between the descriptions either side." It sits once above the
methodology's tables and at the top of every sheet. The methodology's "Indicator scores" step
now says "scored in whole numbers from 1 to 5, with descriptions for 1 (Low), 3 (Moderate)
and 5 (High)" instead of "against defined anchors: 1, 3 and 5". All wording from the data.
Files: `components/public/ScaleStrip.tsx` (new), `app/(public)/methodology/page.tsx`,
`country/KpiBreakdown.tsx`, `country/ScoringScaleSheet.tsx`, `app/globals.css`.

**Contact strip: dummy emails** (user request; not yet deployed): contact.gra@example.com and
contact.crisil@example.com in place of "To be confirmed". example.com is reserved for
examples, so no mail reaches a real inbox; swap in the real addresses in `CONTACTS` when
they arrive.
Files: `components/public/ContactStrip.tsx`, `CLAUDE.md`.

**Home page: partner contact details** (user request, option 1 of the placements suggested;
all five versions, both sites; not yet deployed): a "Contact" strip after the "How the
scores are built" card, one card each for the Global Renewables Alliance and Crisil: logo,
name, email and website. The emails are not supplied yet ("To be confirmed"); websites are
the public ones (globalrenewablesalliance.org, crisil.com). Details live in `CONTACTS` in the
component. To keep the strip after the closing card, the home pages render their own closing
card and the layout's copy skips them (other pages unchanged). On the comparison build email
links stay usable (HomeOnlyLinks exempts mailto:/tel:), website links are off like the rest.
Version 5: GRA heading and rounder cards; dark theme: logos on a white plate.
Files: `components/public/ContactStrip.tsx` (new), `ClosingSection.tsx`, `HomePage.tsx`,
`hero/compare/HomeOnlyLinks.tsx`, `app/globals.css`, `CLAUDE.md`.

**Hero: partner logos replace the label and the sample-data badge** (user request, Figma
146:78169 and 152:78173; all five heroes, both sites; not yet deployed): the "Global country
index" label and the "Sample data — not a Crisil assessment" badge give way to the GRA logo
and a Crisil logo placeholder, 48px tall (40px on phones) with a 1×32px rule between them
(the user's sizing). The GRA PNG (1920×1080, opaque, white bands) is cropped to its artwork
with object-fit, served resized by next/image (no new dependency) and multiplied onto light
grounds; on dark grounds (Original, Version 4, Version 5, and Versions 2–3 in the dark
theme) the pair sits on a white plate, as its lettering is dark. At the user's choice the
sample-data notice stays, as a small line under the buttons (under the search in Version 2).
CLAUDE.md records both exceptions. Unused label/badge styles removed.
Files: `components/public/hero/HeroLogos.tsx` (new), `public/logos/gra-logo.png` (new),
`Hero.tsx`, `compare/HeroMeasure.tsx`, `compare/HeroEdition.tsx`, `app/globals.css`, `CLAUDE.md`.

**Comparison site redeployed** (user request): crisil-hero-compare now at 618f88d, with
Version 5's livelier band colours (checked live; the other versions keep theirs). The
3-country site was not redeployed: this change has no visible effect there (it runs
d715bb3); production unchanged.

**Version 5: livelier band colours** (user request; comparison site only, not yet
deployed): each step of the band ramp in `lib/bands.ts` is now a CSS variable with the
same colour as its fallback (`var(--band-3, #699F6C)`), so every other page renders exactly
as before; the Version 5 page alone sets more saturated values (pale lime #d3e9a0, lime
#a6d45a, green #4fa33f, teal #11826f, deep teal #00706e), keeping the lightness order and
each step's ink, and gives the pillar chips and legend keys more of the colour (65%, was
45%). Chips, bars, legends, the map and the globe all follow. Measured on the page: every
ranking chip's text ≥5.1:1.
Files: `lib/bands.ts`, `app/globals.css`.

**Batch redeployed to both preview sites** (user request): now at d715bb3: the reworded hero
headlines (both sites), the scoring-scale side sheet with its button on phones too
(country pages), and Version 5's whole page in the GRA style (comparison site); each
checked on the live sites. Production unchanged.

**Hero headlines reworded around the index name** (user's choice of the options suggested;
both sites; not yet deployed): "readiness for Corporate Sourcing Index" read as if the index
were the thing to be ready for. Now: Original, Versions 2 and 5 "Understanding global
readiness with the **Corporate Sourcing Index**."; Versions 3 and 4 "Global readiness,
measured by the **Corporate Sourcing Index**"; Version 2's line under it "…to calculate its
Corporate Sourcing Index score."; and the line under the Original (and Version 5) headline
says what the readiness is for: "Explore how ready each country is for corporate
clean-power sourcing across key assessment pillars, …".
Files: `components/public/hero/Hero.tsx`, `compare/HeroMeasure.tsx`, `compare/HeroEdition.tsx`,
`topic.ts` (comment).

**Scoring scale button on phones too** (user request; not yet deployed): the country page's
compact phone view now shows each indicator's "Scoring scale" button; the sheet fills the
screen there. The score drawer still leaves it out (`KpiBreakdown` `scale` prop, default
off when compact; `PillarExplorer` turns it on).
Files: `components/public/country/KpiBreakdown.tsx`, `PillarExplorer.tsx`.

**Country page: the scoring scale moves into a side sheet** (user request; not yet
deployed): under each indicator, a "Scoring scale" button replaces the five inline cards and
opens a side sheet (the score drawer's modal dialog: Escape or a click outside closes it,
focus returns to the button) with the indicator's name and the five cards one below the
other, 5 High, 4, 3 Moderate, 2, 1 Low ("—" where the workbook has no anchor). The route
counts, "This score" and the "scored between…" notes are removed: the sheet describes the
scale only. Shown where the scale was (country page, not the compact phone view or the
score drawer). The five-across container layout is gone.
Files: `components/public/country/ScoringScaleSheet.tsx` (new), `KpiBreakdown.tsx`,
`app/globals.css` (`.kpi-scale`, `.scale-cta`).

**Hero comparison Version 5: the whole home page in the GRA style** (user request: "not
just the hero"; comparison site only, not yet deployed). On the page with the Version 5
hero only (CSS scoped with `:root:has(.hero[data-look="gra"])`, so nothing else changes):
GRA's cool slate neutrals, blue links and selection markers; section headings in GRA blue
at semibold, one colour, with GRA's 150×2px lime rule under them; rounded lime buttons with
navy text (explorer panel, distribution, score drawer); 10px corners on fields, toggles and
map controls, 12px menus, 6px score chips; a light-blue composite column; the score
distribution on a full-width slate band with the line texture (new light version,
`public/hero/gra-lines-light.svg`); the closing card in the hero's navy with the texture and
GRA button. Dark theme: the same on GRA navy. Score-band colours (data) unchanged.
Files: `app/globals.css` ("Version 5, the rest of the home page"), `public/hero/gra-lines-light.svg`, `CLAUDE.md`.

**Batch redeployed to both preview sites** (user request): now at 42aa6ae: hero comparison
Version 5 (crisil-hero-compare) and the five-step scoring scale on country pages
(crisil-country-index-sigma), each checked on the live site. Production unchanged.

**Country page › Scoring scale: steps 4 and 2 added** (user request, as on the methodology
page; not yet deployed): each indicator's scale now has one card per score, 5 High, 4,
3 Moderate, 2, 1 Low (five across once the panel is 640px wide, a little less padding;
stacked below). 4 and 2 show "—" until the workbook defines anchors for them. Route counts
and "This score" now land on 4 and 2 too: a route scored 4 used to appear only in the
"scored between the defined levels" note. A new `.lvl-2` chip shade sits between 3 and 1.
Phones and the score drawer show indicators compactly, without the scale, as before.
Files: `components/public/country/KpiBreakdown.tsx`, `PillarExplorer.tsx` (`min`),
`app/globals.css` (`.kpi-scale`, `.lvl-2`).

**Hero comparison: Version 5, the original in the GRA website's design language** (user
request; comparison site only, not yet deployed): `/hero/gra` is the original hero itself
(same content, photographic globe and hand-off into the explorer) with `look="gra"`, which
only restyles it after globalrenewablesalliance.org: deep navy instead of charcoal (the
scrolling backdrop too), a flowing line texture instead of the grid (an original drawing,
`public/hero/gra-lines.svg`), Open Sans semibold headline with GRA's short lime rule under
it, GRA campaign colours for the eyebrow (cyan) and topic (green), rounded lime buttons with
navy text (GRA's white-on-lime fails contrast). No GRA logo, imagery or copy; Open Sans
kept (their site uses it for headings; Roboto body and the brand's Futura PT not added).
The switcher now centres the current version on phones, where five no longer fit.
Files: `components/public/hero/Hero.tsx` (`look`), `HomePage.tsx`, `lib/hero-compare.ts`,
`app/(public)/hero/gra/page.tsx` (new), `compare/SwitcherInView.tsx` (new),
`compare/HeroSwitcher.tsx`, `app/globals.css` ("Version 5"), `public/hero/gra-lines.svg`,
`CLAUDE.md`.

**Batch deployed to both preview sites** (user request): crisil-country-index-sigma and
crisil-hero-compare now run `batch/2026-11-27` at 4c91ec0: the "Corporate Sourcing Index"
headlines, the Indicators & scoring anchors redesign and the multi-select country search
(each checked on the live sites). The original production site is unchanged (nothing pushed).

**Country rankings: the search is now a multi-select** (user request, both sites; not yet
deployed): typing lists the matching countries (name or ISO code) with checkboxes; checking
one or more narrows the table (and the phone list) to them, ranks still over all countries.
Away from the field it shows the country's name when one is checked, "x selected" when more.
Focused with nothing typed, the list shows the current selection to uncheck; it stays open
while checking. Arrows, Enter and Escape work; the × clears the selection; the selection
survives a trip to a country profile and back. The typed text no longer filters the table
by itself. Menu styled like the Band / Rank by menus.
Files: `components/public/explorer/CountryMultiSelect.tsx` (new), `Rankings.tsx`,
`app/globals.css` (`.ms-check`).

**Methodology › Indicators & scoring anchors: new design** (user request, Figma 142:78165,
for the 3-country site; not yet deployed): each pillar card's title gains its indicator
count; a header row lists every score on the indicator scale (5 (High), 4, 3 (Moderate), 2,
1 (Low)); each indicator is now its own collapsible row (caret, name, "(per route)", a 14px
pie and "x% of the pillar") with its anchors in one column per score. Pillars and indicators
start open. The workbook only defines anchors for the labelled levels, so 4 and 2 show "—"
(the design's Lorem ipsum there is placeholder). Phones: anchors listed under each
indicator with their score, weight under the name. New 16px caret icon as in the design.
The page is shared code, so the comparison build has it too (its links don't reach it).
Files: `app/(public)/methodology/page.tsx`, `components/ui/icons.tsx` (`Caret`),
`app/globals.css` (`.method-kpi`).

**Home-page headlines say "Corporate Sourcing Index"** (user request, both sites; not yet
deployed): the topic the four hero versions highlighted ("24/7 carbon-free electricity",
taken from the published index name) is now "Corporate Sourcing Index", set once in
`components/public/hero/topic.ts`, including Version 2's "…readiness for" line. At the
user's choice this applies to the headlines only: the data is unchanged, so the rankings
caption, methodology, country pages and page titles still show the index name. Noted in
CLAUDE.md as the one exception to "the index name lives in the data".
Files: `components/public/hero/topic.ts` (new), `Hero.tsx`, `compare/HeroEdition.tsx`,
`compare/HeroMeasure.tsx`, `compare/copy.ts` (unused `subjectOf` removed), `CLAUDE.md`.

**Everything since 9908cca grouped into one batch, to deploy together** (user request):
all the entries below down to 9908cca (hero comparison build and its home-only links,
methodology CFE note, globe and edition-cover work, the preview deploy script and its fix)
are one commit on branch `batch/2026-11-27`. Not pushed or merged: merging into `main` and
pushing deploys the original production site; `scripts/deploy-preview.sh both` redeploys
the two preview sites. `Claude outputs/` stays out of git.

## 2026-11-27 · Claude Code session · uncommitted

**Hero comparison build: links that leave the home page are turned off** (user request:
the review should stay on the home page). On the four home pages, only when
`HERO_COMPARE=1`: every link to another page (About/Explore methodology, the pillars
figure, country names in the rankings, "View country profile" in the panel, the score
drawer's full-assessment link, outside links such as sources and the Earth image credit)
keeps its look but takes no pointer, is `aria-disabled` and out of the tab order; clicks
that still reach one are cancelled. In-page links (#map, #rankings, skip link) and the
switcher still work. The Version 2 hero search now selects the country in the explorer
and scrolls there instead of opening its profile. The real site is unchanged. Deployed to
crisil-hero-compare.vercel.app (user request).
Files: `components/public/hero/compare/HomeOnlyLinks.tsx` (new), `HeroSearch.tsx`,
`components/public/HomePage.tsx`, `app/globals.css`.

**Fix: `deploy-preview.sh` stopped before deploying the 3-country site** (found running
`both` at the user's request): macOS's bash 3.2 treats an empty array as unset under
`set -u`, and the country site has no build settings, so `"${flags[@]}"` aborted with
"unbound variable". Now `${flags[@]+"${flags[@]}"}`. Made on branch
`fix/deploy-preview-empty-env`.
Files: `scripts/deploy-preview.sh`.

**One-command redeploy of the preview sites, for working from another Claude account**
(user request): each site's Vercel project link, scrubbed dataset and build settings moved
from a temporary folder into git-ignored `.data/deploy/{country,compare}/`;
`scripts/deploy-preview.sh country|compare|both [--dry]` rebuilds the clean upload folder
and deploys (dry run checked: identical to the hand-built uploads). CLAUDE.md gains a
"Hosted previews and the hero comparison" section for the next session.
Files: `scripts/deploy-preview.sh` (new), `CLAUDE.md`.

**Both hosted previews redeployed with the current code** (user request): the 3-country
site (crisil-country-index-sigma.vercel.app, comparison off) and the hero comparison site
(crisil-hero-compare.vercel.app, `HERO_COMPARE=1`), both from clean copies of the working
tree with the same two scrubbed datasets; this brings the CFE note and everything since
9908cca to the 3-country site.

**Methodology › About: what carbon-free electricity means** (user request, Figma 131:75615):
under the index description, a lime-tinted note (12% brand on the page, #f2f8e4; 16px
padding) with a 24px leaf icon and "Carbon-free Electricity: Carbon-free electricity (CFE)
is electrical power generated from sources that produce no carbon dioxide emissions during
operation…" in 13px. Fixed wording, like the other methodology notes. New `Leaf` icon (the
Phosphor outline exported from the Figma icon set).
Files: `app/(public)/methodology/page.tsx`, `components/ui/icons.tsx`, `app/globals.css` (`.cfe-note`).

**Edition covers: the globe stays behind the hero** (user request): the travelling globe
(the explorer's, z 1) was drawn over the see-through hero, so its lines crossed the
cards, the sample tag and the methodology button. From lg the edition hero is now layered
above it (z 2, still see-through), and the sample tag has its own background. Comparison
site redeployed.
Files: `app/globals.css`.

**Line globe keeps its outline** (user request): in the line look the sphere's round edge
had faded with the shaded sphere; the limb circle is now its own layer (`.gl-rim`) that
stays, a little stronger while the line look is on. Unchanged elsewhere (it fades with the
photographic Earth as before). Comparison site redeployed.
Files: `components/public/explorer/Globe.tsx`, `app/globals.css`.

**Hero comparison: top bar, one travelling line globe, smooth dark fade** (user request):
- The switcher is a bar of its own above the page (in the flow, never over a hero), with
  the options named Original, Version 2, Version 3 and Version 4.
- Versions 3 and 4 have one globe: on large screens the explorer's own globe stands in for
  the hero's line drawing (#hero-stage[data-globe="line"]), centred behind the hero at the
  drawing's size, drawn as faint outlines (new `--line` blend in the globe styles), and on
  scroll moves down into the explorer and fills in — the original's hand-off with a line
  look instead of the photographic Earth. Below lg the static drawing stays (no travel,
  as the original's phone layout).
- Version 4 fades from dark to the explorer's light ground like the original: from lg the
  original's scrolling backdrop; below lg the hero's last 180px turn into the light ground.
Files: `lib/hero-compare.ts`, `components/public/HomePage.tsx`,
`components/public/hero/compare/{HeroEdition,HeroSwitcher}.tsx`,
`components/public/explorer/ExploreWorkspace.tsx`, `app/globals.css`.

**Hero options: floating Earth fixed; line globe kept** (user request): the photographic
Earth that floated over the option heroes came from in-app navigation: switching from
Original kept the original home page mounted (hidden), and the new page's explorer found
its hero and flew its globe towards it. The switcher now uses plain links (a full page
load per option), so each option starts clean. The edition covers' line-drawn globe,
briefly removed by a misreading, is restored (it becomes the explorer's globe on the next
screen), and the extra top padding the original hero had in the comparison build is
removed, so the original looks as it did. Comparison site redeployed.
Files: `components/public/hero/compare/HeroSwitcher.tsx`, `components/public/hero/compare/HeroEdition.tsx`,
`app/globals.css`, `public/hero/*.svg`.

**Hero comparison build: the original home page and three hero options** (user request,
Figma page "Hero — current + refined"): four home pages switched with a segmented control
pinned to the top of the window — `/` (original), `/hero/measure` ("What we measure",
60:150), `/hero/edition` ("Edition cover", 60:211) and `/hero/edition-dark` (68:74589).
Only when `HERO_COMPARE=1` (lib/hero-compare.ts); otherwise the three pages are not found
and there is no switcher, so the real site is unchanged. The options are built from the
published data (pillars and weights, countries assessed, band split, reporting period
and next edition) and never name or score a single country; their pillar weights use
`PILLAR_INK` (pillar colours darkened for text, ≥3:1 as large text). The home page is now
one `HomePage` component taking the hero; the explorer skips the globe hand-off when the
page has no original hero (no `#hero-stage`). The country search gains an optional hero
size with a Search button. New icons CalendarBlank and ArrowsClockwise; the edition
cover's line-drawn globe is in `public/hero/` (light and dark, from Figma). The option
copy ("A monthly assessment of how ready each market is for corporate procurement of
round-the-clock clean power…") is fixed in code, as designed. Deployed as a separate
Vercel project, crisil-hero-compare (Unthinkable team), at
https://crisil-hero-compare.vercel.app, with the same 3-country data as the preview site.
Files: `lib/hero-compare.ts`, `components/public/HomePage.tsx`,
`components/public/hero/compare/*` (new), `app/(public)/page.tsx`,
`app/(public)/hero/{measure,edition,edition-dark}/page.tsx` (new),
`components/public/explorer/ExploreWorkspace.tsx`, `components/public/CountryCombobox.tsx`,
`components/ui/icons.tsx`, `components/ui/WeightPie.tsx`, `public/hero/*.svg`,
`app/globals.css`.

**Deployed commit 9908cca as a separate design-preview site** (user request): a new
Vercel project `crisil-country-index` under the Unthinkable team, at
https://crisil-country-index-sigma.vercel.app, built from a clean export of the commit
(no workbooks, PDFs or `.env`). First deployed with the bundled 196-country sample;
then, at the user's request, redeployed with only the local site's data: the published
3-country version (Nov 2026) and the May 2026 placeholder period it compares against,
copied into the deploy copy's `.data/admin` with uploader names, emails, file names and
validation notes blanked. The deploy copy's `next.config.ts` also traces `.data/admin` into
the server functions. Nothing of this is in the repo. Sample notice and noindex as locally.
No database or admin sign-in there, so `/admin` is unavailable; data changes mean
redeploying. The original project (crisil-country-index.vercel.app, another account) is
unchanged; 9908cca is not yet pushed to GitHub.

**Indicator sources as badges** (user request): each source under "Sources" (title ·
publisher, linked when the workbook gives a URL) is a square badge with a white fill and
grey border; the badges sit side by side and wrap, instead of one per line. A source with a URL makes the whole badge
the link (title and ↗ in the link teal, no underline; darker border and grey fill on
hover, focus outline).
Files: `components/public/country/KpiBreakdown.tsx`, `app/globals.css` (`.src-badge`).

**Indicator findings in a card** (user request): an indicator's finding and rationale
(the assessment text) now sit in a bordered white card fading from halfway down to a 6% tint of the
pillar's own colour (as the methodology's indicator cards), with 16 × 20px padding, so
they stand out from the indicator's description, scale and sources. Country page and
score drawer. Route-based indicators keep their per-route rationale rows.
Files: `components/public/country/KpiBreakdown.tsx`, `app/globals.css` (`.kpi-finding`).

**Methodology: pillar indicator cards are collapsible** (user request): each card in
"Indicators & scoring anchors" is a native <details>, open by default, toggled by its
heading row (pillar name, share bar, "% of the composite"). The icon-set caret sits left
of the name, down when open, right when closed. Works without JavaScript and by keyboard.
Files: `app/(public)/methodology/page.tsx`, `app/globals.css` (`.method-acc`).

**Scoring scale: no highlight on the score's step** (user request): the box a single
score sits on no longer gets the teal outline and fill; it keeps its "This score" label,
so the meaning is still there in text.
Files: `components/public/country/KpiBreakdown.tsx`, `app/globals.css` (`.kpi-scale`).

**Route tables: taller rows** (user request): every route row (route, score, finding)
has 12px above and below instead of 7px, on the country page and in the score drawer; the
header row keeps a compact 8px under it.
Files: `app/globals.css` (`.route-table`).

**Country page: pinned country bar and sticky pillar list** (user request): once the
header's title scrolls out of view, a compact dark bar appears at the top of the window
with the breadcrumb, flag, name (20px) and the meta line (ISO · region · reporting period
· sample notice). The header itself can't be sticky (the title sits inside the hero with
the map and score), so the bar is a copy that shows when the real <h1> is gone; while
hidden it is `inert`. It publishes its height as --country-head-h, and on tablet and
desktop the pillar list sticks 24px below it while the pillar detail scrolls. Below an
administrator's preview bar when previewing. Short fade, none with reduced motion.
Files: `components/public/country/CountryStickyBar.tsx` (new), `app/(public)/country/[slug]/page.tsx`,
`components/public/country/PillarExplorer.tsx`, `app/globals.css` (`.country-sticky`, `.pillar-nav`).

**Country page: pillar list 320px wide** (user request): on tablet and desktop the
pillar list column is a fixed 320px (as in the Figma rows) instead of two-fifths of the
width; the selected pillar's detail takes the rest.
Files: `components/public/country/PillarExplorer.tsx`.

**Methodology: "Indicators & scoring anchors" updated to the revised Figma** (user
request, 35:72330): each pillar card fades from white (top half) to a 6% tint of that
pillar's own colour, computed from the pillar colour so it follows the data order and
dark mode; the "per route" note is 13px with the bold "Note:" like the other notes. The
table's sizes and spacing already matched the design.
Files: `app/(public)/methodology/page.tsx`.

**Methodology: "How scores are calculated" and "Data sources" updated to the revised
Figma** (user request, 8:71 and 25:72144): the cards get a white-to-faint-teal gradient
(from 40% down, mixed from the theme tokens so dark mode follows), card text and the
notes are 13px (titles stay 15px), and "Note:" has 6px before the text. Wording: pillar
and composite scores are "expressed on a scale of 100" (the 100 from the data); the
scoring note is now "Indicators that cannot be assessed are excluded, and the remaining
indicator weights are proportionately adjusted."; "such as RE100 & SBTi target
dashboard". Layout and spacing were already as designed. The design's capital "I" in
"Each Indicator" was kept lower case.
Files: `app/(public)/methodology/page.tsx`, `app/globals.css` (`.score-step`, `.score-note`).

**Country page: "Continue exploring" slimmed** (user request): it is now just the previous /
next country in the ranking; the "Continue exploring" heading is kept for screen readers
only. "Closest pillar profiles" is hidden until 8+ countries are
assessed (`SIMILAR_MIN_COUNTRIES`; with 3 it just listed everyone else), and the "Back to
country rankings" link is gone (the breadcrumb does that).
Files: `app/(public)/country/[slug]/page.tsx`.

**Pillar detail score block runs the full panel width** (user request): the score, chip
and bar in the selected pillar's detail are no longer capped at 360px; the chip sits at
the panel's right edge and the bar spans the panel. The median value and "(+4 vs median)" are 6px apart (was a space).
Files: `components/public/country/PillarExplorer.tsx`.

**"Sources" label over each indicator's sources** (user request): the list of cited
sources under an indicator (title · publisher) had no heading and read like description;
it now has a small "Sources" label in the same style as "Scoring scale". Applies on the
country page and in the explorer's score drawer.
Files: `components/public/country/KpiBreakdown.tsx`.

**Indicator scoring scale shown as three steps** (user request): the run-on "Scale: 5 = …
· 3 = … · 1 = …" line under each indicator on the country page is now a "Scoring scale"
of three boxes, High → Low as on the methodology page, each with its level chip and what
it means (first letter capitalised). For a single judgement the box the score sits on is
outlined and labelled "This score"; a route-based indicator instead shows how many routes
scored each level, and a note when routes scored between levels ("Scored 4: between
Moderate and High" for a single score). Boxes sit side by side once the column is 640px
wide (container query), else stack. Levels and anchors come from the data. Each box has 24px padding and 16px between its level and description, as the
methodology cards.
The last indicator in a list has no bottom rule, so only the section divider follows it.
Files: `components/public/country/KpiBreakdown.tsx`, `app/globals.css` (`.kpi-scale`).

**Indicator headings redesigned** (user request, Figma "Frame 168"): each indicator in a
pillar's breakdown (country page and the explorer's score drawer) shows its name in 13px
semibold; under it a 14px weight pie in the pillar's colour with "40% of the pillar" (each
slice starting where the previous indicator's ended, as on the methodology page), then a
divider and "Assessed for each procurement route" where that applies; on the right the
score as "4/5" (20px, the "/5" 15px muted) over its level or "Route average". The pie
and the pillar colours moved out of the methodology page into a shared
`components/ui/WeightPie.tsx`, so both pages use one definition; colours go by the
pillar's position, never its name. The methodology page looks the same.
Files: `components/ui/WeightPie.tsx` (new), `components/public/country/KpiBreakdown.tsx`,
`components/public/country/PillarExplorer.tsx`, `components/public/explorer/ScoreDrawer.tsx`,
`app/(public)/methodology/page.tsx`.

**Country page: "What the score is built from · 4 KPIs" is now "Indicators (4)"** (user
request): the heading over a pillar's indicator breakdown uses the methodology page's
term and a 17px semibold heading style, between the pillar name (20px) and the indicator
names (15px). The explorer's score drawer uses the same heading.
Files: `components/public/country/PillarExplorer.tsx`, `components/public/explorer/ScoreDrawer.tsx`.

**Country page: selected pillar's score row redesigned** (user request, Figma "Frame 167"):
in the pillar detail, the score with "/100", the band as an uppercase chip on the right
(solid band fill, the band's own text colour so it stays readable on light and dark
bands), an 8px bar filled to the score in the band colour, then "Index median: 70 (+4 vs
median)" in 14px. Replaces the bordered row of score, "Readiness" with band range, and
median. The band's text colour is now passed through to the explorer for the chip.
Files: `components/public/country/PillarExplorer.tsx`, `app/(public)/country/[slug]/page.tsx`,
`app/globals.css` (`.band-chip`, square corners).

**Country page: pillar list restyled** (user request, Figma "Frame 166"): each pillar row
has its name and "74/100" in 13px semibold (the "/100" muted) above a 4px square bar filled
to the score in the band colour, on an ink-10% track; 16px × 20px padding. The selected
row gets the light-green tab background and a 4px brand rule on the left, as on the
methodology tabs. Each bar has a 2px × 12px ink line at the pillar's index median
(added to the design after a first pass without it), keyed as "Index median" in the
legend. Phones get the same row content.
Files: `components/public/country/PillarExplorer.tsx`, `app/globals.css` (`.pillar-row`).

**Country page: "Against the index" hidden until there are enough countries** (user
request): the section now appears only when the histogram does (12+ assessed countries,
`HISTOGRAM_MIN_COUNTRIES`). Below that it showed only "Too few countries… ranked #1 of 3"
and "Higher than 67% of 3 countries", repeating the header's rank and median. It returns
on its own as the index grows.
Files: `app/(public)/country/[slug]/page.tsx`.

**Country page: composite score block redesigned** (user request, Figma "Frame 156"):
a 360px column with "Composite score", the score with "/100" beside it and the band label
on the right as an uppercase chip, a bar filled to the score in the band's colour (track
at 20%), then "Global rank: #1 of 3" and "Index median: 69" on one line. Per the updated design, the label is 13px (line
height 19.5px) and the rank/median line 14px (line height 21px). The bar is
decorative (numeral and band label carry the score). Colours come from the band, nothing
hardcoded; the old `.hero-chip` style is replaced by `.score-block*`.
Files: `app/(public)/country/[slug]/page.tsx`, `app/globals.css`.

**Route rationales open under their own row** (user request, to cut the wall of text):
the separate "Rationale for each route" block is gone. In a by-route KPI's table, each
route name with a rationale is now a button with the icon set's caret (right when closed,
down when open, `aria-expanded`); it opens that route's rationale in a full-width row
beneath it, running the full width of the table. Clicking anywhere on the row also
toggles it; the underline on hover only appears on devices that can hover. Applies on the
country page and in the explorer's score drawer. This replaces the caret change below.
Files: `components/public/country/RouteTable.tsx` (new client component),
`components/public/country/KpiBreakdown.tsx`, `app/globals.css` (`.route-*`; the
`.route-why` styles removed).

**"Rationale for each route" uses the icon set's caret** (user request): the browser's
filled disclosure triangle is replaced by the Phosphor CaretDown (`ChevronDown`, 14px),
turned to point right while closed and down when open. Applies on the country page and
in the explorer's score drawer (same component).
Files: `components/public/country/KpiBreakdown.tsx`, `app/globals.css` (`.route-why`).

**Country pages show the country's region** (user request): the line under the country
name now reads "IND · APAC · Reporting period …". The region comes from a new optional
`region` column on the workbook's countries tab, so it is data, not code; a workbook
without the column still uploads and simply shows no region. Carried through validation,
the computed payload (assessed and not-yet-assessed countries) and the site types.
Locally, Version 8 (all three countries APAC, nothing else changed) was uploaded and
published; the hosted site needs the same upload.
Files: `lib/cfe/template.ts`, `lib/cfe/validate.ts`, `lib/cfe/types.ts`,
`lib/cfe/compute.ts`, `lib/types.ts`, `app/(public)/country/[slug]/page.tsx`.

**Globe SVG exports in `Claude outputs/`** (found by `scripts/changes.sh`, not made in
this session): `globe-dark.svg`, `globe-light.svg`, `globe-line.svg` added. Not used by
the site.

## 2026-11-27 · Claude Code session · uncommitted

**Methodology breadcrumb, title and divider stay at the top while scrolling** (user
request): the breadcrumb and "Methodology" are a sticky bar (`StickyPageHead`, new client
component); the intro line and meta line scroll away under it. The divider appears under
the bar once the page's own divider has scrolled up behind it, so there is always one line.
- The side tabs stick 24px below the bar (desktop) or directly under it (phones, where the
  tab row is also sticky), and section jumps land below both. The bar's height is measured
  and published as `--page-head-h`; when an administrator's preview bar is showing, its
  height is measured too (`--preview-h` on `<body>`; CSS estimates cover first paint).
- Measured: desktop bar 101px (tabs at 125px, sections land at 125px); phone bar 118px
  (breadcrumb wraps) + 45px tab row; preview mode bar under the 54px preview bar.
- Header markup split: `<header class="page-head">` (breadcrumb + h1) and
  `.page-head-rest` (intro + meta + the divider). Spacing above the breadcrumb unchanged
  (40px / 56px). Styles in `app/globals.css` (`.page-head`, `--stick`); the old fixed
  preview-bar offsets are replaced by the variables.

## 2026-11-26 · Claude Code session · uncommitted

**Indicator weight pies match the design**: each slice now sits at its running position
in its pillar (after the indicators listed before it, clockwise from 12 o'clock) instead
of every slice starting at the top, so a pillar's pies read as one pie split across its
rows. Checked against the Figma SVGs (e.g. Policy 40% ends at 12.70,14.47; its 10% runs
3.30,1.53 → top). Applies to the table and the phone layout. `WeightPie` gains a `start`;
`pieStarts()` in `app/(public)/methodology/page.tsx`.

## 2026-11-26 · Claude Code session · uncommitted

**Indicators stack on phones** (below 768px; user request): instead of a sideways-scrolling
table, each indicator shows its name, "per route", weight with the pie, and then its three
anchors as a list ("5 (HIGH) — …", "3 (MODERATE) — …", "1 (LOW) — …"), with a divider between
indicators. Card padding 16px on phones (24px from 768px), and the pillar name gets its own
line above the share bar. From 768px the table is unchanged. Both are built from the same
data; only one is displayed at a time. `app/(public)/methodology/page.tsx`

## 2026-11-26 · Claude Code session · uncommitted

**Indicators & scoring anchors follows the Figma design** (node 35:72330):
- The "per route" line is now a grey note (with the info icon) at the top.
- One bordered card per pillar (24px padding, 32px apart). Header: pillar name (15px
  SemiBold), a 200px bar of all pillar weights with this pillar solid and the others at 20%,
  and "30% of the composite".
- Table per card: "Indicator & weightage" (278px) then the anchor columns headed from the
  data's levels ("5 (High)", "3 (Moderate)", "1 (Low)"; shown in capitals). Indicator name
  13px SemiBold, "per route" 12px, then the weight (14px SemiBold) beside a 16px pie of its
  share of the pillar in the pillar's colour. Anchors 12px, first letter capitalised for
  display only (the data is unchanged). Header rule `--line-strong`, row rules `--line`,
  none under the last row.
- Everything still comes from the framework data; pillar colours are the donut's palette.
  New helpers `PillarShareBar` and `WeightPie` in `app/(public)/methodology/page.tsx`.
- Phones: each table scrolls sideways inside its card (as before); the indicator column
  takes most of the width there.

## 2026-11-26 · Claude Code session · uncommitted

**"Updates & reporting period" section removed** (user's choice, option A): the reporting
period was already in the page header, so the header meta line now reads "Reporting period
Nov 2026 · Updated monthly · 4 pillars · Scale 0–100 …" and the section and its tab are gone
(7 sections now). "Scores change only when a new edition is published" was dropped as
implied by "Updated monthly". Nothing linked to `#updates`.
- "Updated monthly" is fixed wording, as the removed sentence was ("maintained through a
  monthly assessment workbook"); if the cadence changes, it's one line in `page.tsx`.
- **Figma**: the layout (node 16:72019) still shows 8 sections and needs the same change.
- `app/(public)/methodology/page.tsx`, `loading.tsx`

## 2026-11-26 · Claude Code session · published locally (data, not code)

**Disclaimer trimmed to what isn't demo-specific**: now "This index is not a credit
rating." Removed: "Scores are from the CSI framework V2 working assessment (11 November
2026) and are subject to stakeholder validation before final publication." and
"Indonesia and Philippines scores are placeholders for prototype review, not Crisil
assessments."
- Published content (`meta.disclaimer`), so: source updated in git-ignored
  `.data/cfe/import-settings.json` and `.data/cfe/framework.json`; Version 7 (Version 6 with
  only the disclaimer changed, same 41 warnings) uploaded and published in the **local** admin.
  The admin's change review showed "Reworded: Disclaimer" (the summary fix works).
- **The live Vercel site is unchanged** until the same text is uploaded and published there.
- Kept on purpose: the "Sample data — not a Crisil assessment" line under it. It's not
  part of the disclaimer text; the site shows it automatically while the data is marked as
  a sample (CLAUDE.md non-negotiable) and drops it once real data is published.

## 2026-11-26 · Claude Code session · uncommitted

**Assumptions & limitations rows have no left/right padding** (updated Figma): 24px top and
bottom only, so the icons line up with the section heading. `app/(public)/methodology/page.tsx`

## 2026-11-26 · Claude Code session · uncommitted

**Assumptions & limitations follows the Figma design** (node 27:72234): three rows —
Implemented policies only · Fair treatment of missing data · Evidence-based assessment —
each a 32px teal icon beside a 15px SemiBold title and 15px text, 24px padding, a divider
between rows. Text at 15px like the other card sections (the design shows 13px).
- Wording is the version agreed in this session and used in the design: it keeps
  "**publicly** available", pairs the proxies with missing data, and says data transparency
  is "scored separately, **in its own pillar**".
- **Fixed in code** (`ASSUMPTIONS` in `app/(public)/methodology/page.tsx`); the published
  `meta.methodology.assumptions` text (workbook `methodology_assumptions`) is no longer shown.
  Of the methodology texts, only `framework` (About the index) is still published-data.
- New icons in `components/ui/icons.tsx` from the Figma page: FileCheck, Scales; the
  magnifying glass reuses `Search`.

## 2026-11-26 · Claude Code session · uncommitted

**Card headings back to 15px SemiBold** in "How scores are calculated" and "Data sources"
(user request; were 17px). The card text stays 15px Regular, so the headings stand out by
weight. `app/(public)/methodology/page.tsx`

## 2026-11-26 · Claude Code session · uncommitted

**Data sources follows the Figma design** (node 25:72144): three cards — Policies &
regulations, Government & regulator portals, Public registries — each with a teal icon,
then the grey note "The specific sources behind each score are listed with its rationale on
every country profile." Three equal cards, 32px apart, across the content column; stacked
16px apart below 768px. Card titles 17px and text 15px, as the user set for the scoring
cards (the design shows 15/13px).
- **Wording is fixed in code** (`SOURCE_KINDS` in `app/(public)/methodology/page.tsx`); the
  published `meta.methodology.sources` text (workbook `methodology_sources`) is no longer
  shown on the site. Nothing from it is lost: the cards name the same three kinds of source,
  and the note covers "each score cites its sources". "RE100 & SBTi" written as "RE100 and
  the SBTi target dashboard", as in the published text.
- New icons in `components/ui/icons.tsx` from the Figma page: Files, Bank, Database.

## 2026-11-26 · Claude Code session · uncommitted

**Readiness bands follow the Figma design** (node 24:72075): the thin bar and separate
legend are replaced by one row of 56px blocks, one per band, 4px apart, each filled with its
band colour and showing the label (14px SemiBold) and range (12px) in the band's own ink
(dark on light bands, white on deep ones). Block widths follow each band's range, so
40/30/31 for the current bands; the row spans the full content column (as the scoring
cards do), and stays a single row on phones.
- Intro line: "Pillar and composite scores run from 0 to 100 and fall into three readiness
  bands." (design text, with "composite" in lower case to match the rest of the site;
  "Pillar scores run…" when an edition has no composite). Bands, colours, ranges and the
  count all still come from the data. `app/(public)/methodology/page.tsx`

## 2026-11-26 · Claude Code session · uncommitted

**Scoring card headings 17px SemiBold** (user request; were 15px), the site's sub-heading
size, so they stay a step above the 15px card text. `app/(public)/methodology/page.tsx`

## 2026-11-26 · Claude Code session · uncommitted

**Scoring cards and note use the body text size** (user request): the card descriptions,
the note and the no-composite line are 15px, the same as the About the index text (were
13px), line height 22.5 (1.5). The size is set on the text in `page.tsx`; `.score-note` in
`app/globals.css` no longer sets a font size.

## 2026-11-26 · Claude Code session · uncommitted

**Methodology polish** (user request): the "On this page" tabs are 14px (line height 21),
Regular when not selected and SemiBold when selected (were 13px SemiBold throughout; the
48px tab height is unchanged); the info icon in the scoring note is centred vertically on
the note's text. `app/globals.css`

## 2026-11-26 · Claude Code session · uncommitted

**"How scores are calculated" fills the content column edge to edge** (user request): the
step cards (now three equal ~301px cards at desktop width) and the note span the full 1000px
column instead of the design's 936px. "0–100" is joined with word joiners so it never
breaks at the dash. `app/globals.css`, `app/(public)/methodology/page.tsx`
- Dev note: the dev server twice kept serving an old `globals.css` after edits; restarting
  `npm run dev` fixed it both times.

## 2026-11-26 · Claude Code session · uncommitted

**"How scores are calculated" is now three steps and a note** (Figma 8:71) instead of the
published paragraph: Indicator scores → Pillar scores → Composite score, then a grey note.
- Wording agreed with the user (fixes 1, 2, 4, 5 from the review): "indicator" throughout
  (no "KPI"), "on a 0–100 scale", and the note keeps both facts the design had dropped —
  the weights are scaled up "in that pillar", "rather than counting the gap as zero".
  Not added, by the user's choice: pillars being made of weighted indicators (said in About
  the index) and per-route scoring (to be said in the Indicators section).
- **The wording is now fixed in code** (`ScoreSteps` in `app/(public)/methodology/page.tsx`).
  The published `meta.methodology.scoring` text (workbook `methodology_scoring`) is no
  longer shown on the site. Numbers still come from the data: the indicator scale, its
  anchored levels ("1 (Low), 3 (Moderate) and 5 (High)") and the 0–100 range.
- Editions with no composite (`show_composite` false) drop the third card and show
  "Composite scores are not published for this edition; countries are compared pillar by
  pillar." (Not exercised: the current data publishes a composite.)
- Layout: 280px cards (24px padding, 1px `--line` border), 32px teal icons, 15/13px text,
  grey arrows centred in 48px gaps; note on `--bg-sunken` with a 20px info icon. Below 768px
  the cards stack and the arrows point down. Styles: `.score-steps` etc. in `app/globals.css`.
- New icons in `components/ui/icons.tsx` from the Figma page: FadersHorizontal, Stack,
  GlobeGrid (Phosphor Globe), ChevronRight and Info (Light weight, as in the design).

## 2026-11-26 · Claude Code session · uncommitted

**Methodology headings, as the user meant them** (corrects the two entries below): the
**page title "Methodology"** now uses the home page's section headline style (24px Bold,
32px from 640px, tight leading and tracking; was 44px SemiBold), and the **section
headings** are smaller than it: 20px Bold, same tight style. Loading skeleton matched.
`app/(public)/methodology/page.tsx`, `loading.tsx`

## 2026-11-26 · Claude Code session · uncommitted

**Methodology section headings one step smaller**: still the home page's section style (Bold,
tight leading and tracking) but 24px at every width instead of growing to 32px. Loading
skeleton matched. `app/(public)/methodology/page.tsx`, `loading.tsx`

## 2026-11-26 · Claude Code session · uncommitted

**Methodology section headings use the home page's section headline style**: 24px Bold,
32px from 640px wide, tight leading and tracking (identical computed style to the home page's
"Every country, every pillar" and score-distribution headings). Was 20px SemiBold, the
Figma wireframe's Heading/Section. Loading skeleton bar resized to match.
`app/(public)/methodology/page.tsx`, `loading.tsx`

## 2026-11-26 · Claude Code session · uncommitted

**Methodology page follows the Figma layout** (Crisil, node 16:72019): page header, divider,
then sticky "On this page" tabs (240px) beside the content column, 40px apart.
- Eight sections, treated as final: About the index · How scores are calculated · Readiness
  bands · Indicators & scoring anchors · Data sources · Assumptions & limitations · Updates &
  reporting period · Disclaimer. Readiness bands and the indicator tables were sub-parts of
  "How scores are calculated"; they are now sections of their own. Each section: heading
  (20 SemiBold), 24px, content; 40px + divider + 40px between sections. Content is the same
  published data as before.
- `components/public/methodology/SectionNav.tsx` (new): the tabs are plain `#links`; with
  JavaScript a click scrolls smoothly (instantly with reduced motion), focuses the section
  heading and updates the URL hash, and the tab of the section being read is highlighted
  while scrolling. A clicked tab stays highlighted until the reader scrolls again.
- Active tab (design): `--tab-active-bg` #F5FBE5 fill (dark theme #1C2414) with a 4px
  `--brand` bar on the left. Below 1024px wide the tabs become a sticky scrolling row with the
  bar underneath. When an administrator's preview bar is showing, the tabs sit below it.
- Section and tab lists come from one `SECTIONS` array in `page.tsx`. Pillar names in the
  indicators section are now h3 (they were h4 under an h3).
- `loading.tsx` skeleton follows the new layout. The donut no longer reassigns a variable
  while rendering (lint rule `react-hooks/immutability`).
- Known limit: at the very bottom of the page "Disclaimer" is highlighted even if
  "Assumptions & limitations" is still at the top of the window, since the short last
  sections can't all reach the top.

## 2026-11-26 · Claude Code session · uncommitted

**Icons replaced with Phosphor icons from the Figma file** (Crisil → Icons page, Regular
weight, stroke format). Still no icon dependency: the paths are inline in
`components/ui/icons.tsx` on a 32px grid with a 2px stroke (was a 24px grid with a 1.8px
stroke), and each icon names its Phosphor source in a comment. Component names and props are
unchanged, so no call sites changed.
- Mapping: Search → MagnifyingGlass, Close → X, Reset → ArrowCounterClockwise, ChevronDown/Left
  → CaretDown/Left, Sort and SortArrows → ArrowsDownUp (SortArrows still fades the inactive
  arrow), Expand/Collapse → ArrowsOutSimple/ArrowsInSimple, PanelRight → SidebarSimple
  (mirrored so the panel is on the right), GlobeIcon → GlobeSimple, MapIcon → MapTrifold,
  LayoutGrid → SquaresFour, UploadIcon → UploadSimple, History → ClockCounterClockwise, Menu →
  List, More → DotsThree, Download → DownloadSimple, EyeOff → EyeSlash, Restore → ArrowUUpLeft,
  Publish → ArrowLineUp, FileSheet → FileXls, Alert → Warning, CircleX → XCircle, LogOut →
  SignOut. The arrows, Sun, Moon, Plus, Minus, Crosshair, Check and Eye use the Phosphor icons
  of the same name.
- The hero's two inline "scroll to explore" arrows (`HeroActions.tsx`, `ExploreWorkspace.tsx`)
  now use `ArrowDown`. The small filled rank-movement triangles in `Rankings.tsx` are unchanged.
- At the default 18px the line is a little thinner than before (about 1.1px against 1.35px).

## 2026-11-26 · Claude Code session · uncommitted

**Admin change summary now flags wording changes.** Before this, a wording-only upload
reviewed as "No changes" (seen with Version 6 below).
- `lib/cfe/diff.ts`: the summary also records which site-wide texts were reworded, named
  by where they appear (Index name, Introduction, About the index, How scores are calculated,
  Data sources, Assumptions and limitations, Disclaimer), plus how many pillars (name,
  description, weight rationale) and indicators (name, group, description, scoring anchors)
  were reworded. Whitespace-only edits don't count.
- New `changeParts()` builds the summary phrases ("1 indicator reworded", "Reworded: How
  scores are calculated"). The version page and the publish confirmation both use it, where
  each had its own copy before. `app/(admin)/admin/(console)/versions/[id]/page.tsx`
- `lib/admin/types.ts`: three optional `ChangeSummary` fields. Summaries saved before this
  don't have them and read as before, so Version 6 still says "No changes". New uploads get
  the full summary.
- Tests: `tests/cfe-diff.test.mjs` (5). `npm test` passes all 25, and `tsc` and eslint are clean.
- Still not flagged: weight, band or level changes (they show only through the score moves
  they cause), and pillars or indicators added or removed.

## 2026-11-26 · Claude Code session · published locally (data, not code)

**Methodology, "How scores are calculated": new opening sentence** (from the note in the
Figma file). The first sentence of the published scoring text now reads "Each pillar is made
up of weighted indicators (KPIs) and each KPI is scored on a scale of 1 to 5 against defined
anchors: 1 (Low), 3 (Moderate) and 5 (High)." It replaces "Each KPI is scored on a scale of
1 to 5 …", and the rest of the paragraph is unchanged.
- This text is published content (`meta.methodology.scoring`, the workbook's
  `methodology_scoring`), not page code, so it went through upload → validate → publish.
- Source text updated in git-ignored `.data/cfe/import-settings.json` and
  `.data/cfe/framework.json`, so future templates and imports carry it.
- **Local store only:** Version 6 (built from Version 5 with only this text changed; same
  41 warnings) was published on this machine. **The live site
  (crisil-proto.vercel.app, Neon) is unchanged** until the same text is uploaded and
  published in the hosted admin.
- Local admin password reset to a local-only one, saved in git-ignored
  `.data/admin-password-local.txt` (old hash backed up in `.data/`). The hosted admin
  password is unchanged.
- Found along the way: the admin's change summary compared Version 6 with Version 5 as
  "No changes". The diff doesn't cover methodology text, so a wording-only upload looks
  empty in review.

## 2026-11-26 · Claude chat · uncommitted

Found as uncommitted work on top of `ced7b98` when this log was started (41 files,
+563 / −481). Made from the other Claude chat.

**Colours**
- Page and explorer backgrounds are white (were off-white `#f5f6f1` and sage `#f4f7f4`).
- Band colour ramp deepened so bands read more clearly on white; the middle band now
  meets 3:1 against white (WCAG 1.4.11). Old values kept in a comment. `lib/bands.ts`
- New `--indicator` teal (`#009894` light, `#2fd0c9` dark) for selected/active markers:
  segmented toggles, sorted column, selected ranking row, active pillar, selected option.
  Replaces `--teal` in those places.
- New shared `.seg-toggle` style for the globe/map and Ranked/A–Z toggles.
- Search, dropdown and form-field outlines use the lighter `--field-border` stroke.
- Dark mode: composite chips in the rankings use the full band colour so their text keeps
  4.5:1.

**Typography**
- One type scale in `app/globals.css`: `--fs-caption` (12px), `--fs-small` (13),
  `--fs-ui` (14), `--fs-body` (15), `--fs-lead` (17), `--fs-heading-s/m/l` (20/24/32),
  `--fs-title` (32–44, fluid), `--fs-display` (36–52, fluid). Exposed as Tailwind
  `text-caption` … `text-display`.
- Most of the component edits (about 590 of 840 changed lines, public site and admin
  console) swap fixed pixel sizes for these steps.
- Section headings (`t-h2`) are 24px on phones and 32px from 640px. Eyebrows and labels
  are semibold. Source titles and KPI names in tables are semibold.

**Numbers and wording**
- Scores (0–100) show as whole numbers across the public site (`fmtScore`). Ranks, bands
  and comparisons still use the exact score; "vs. median" differences are worked out from
  the whole numbers shown.
- KPI scores (1–5) keep one decimal (new `fmtKpi`). The admin version pages also use one
  decimal so small changes between versions stay visible.
- New helpers in `lib/bands.ts`: `countWord` (counts up to nine written as words in running
  text) and `dashRanges` (workbook ranges like "3-5%" shown as "3–5%").
- Compact meta lines show the period as "Nov 2026"; sentences keep "November 2026".
- Score distribution intro: "readiness levels" → "readiness bands".

**Methodology page** (`app/(public)/methodology/page.tsx`)
- "About the index" shows one description beside a donut of pillar weights and a weight
  list. The separate "Assessment pillars" section is gone. Bracketed weights such as
  "(30%)" are removed from the published description so the text and chart can't disagree.
- "How scores are calculated" now holds the readiness-bands bar and the "Indicators and
  scoring anchors" tables.
- The donut uses a categorical palette described in the code as "GRA teal / lime family,
  then charcoal and orange".
