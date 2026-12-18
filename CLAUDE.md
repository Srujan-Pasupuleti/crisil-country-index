# CLAUDE.md

Working rules for this repo. These survive across sessions — read before writing
code. Full spec lives in `docs/CONTEXT.md`, `docs/FLOW.md`, `docs/DATA_MODEL.md`,
`docs/TECH_SPEC.md`, `docs/BUILD_PLAN.md`. This file is the condensed,
load-bearing subset that must never be silently violated.

## Where changes go (from 2026-12-14, at the user's request)

- Code lives at GitHub `Srujan-Pasupuleti/crisil-country-index` (private). Both Vercel projects
  (crisil-country-index, crisil-hero-compare) deploy from it: `main` = the live sites.
- **Make every change on the `preview` branch, never straight on `main`.** Vercel builds it at
  https://crisil-country-index-git-preview-unthinkable3.vercel.app for the user to check.
  Only when the user approves ("push it live", "merge it"), merge `preview` into `main`.
- **After every change, also republish the Claude artifact preview** "Corporate Sourcing Index
  (preview)" (https://claude.ai/artifact/Extw6C3JvrR97Xh9RQ3NcA, slug
  7114b6ea-a3a5-4466-8d2b-8fcab95283ab): `scripts/artifact-preview/build.sh <out>` (an out folder under /home/claude, not /tmp: publish_files does not attach /tmp files), then publish
  every file in `<out>` to it (publish_files, mode "replace"). The user reviews changes there.
- `scripts/deploy-preview.sh` is no longer needed; Vercel builds from GitHub
  (`deploy-data/`, `scripts/vercel-prepare.mjs`).

## Ideation 2 (branch `ideation-2`, from 2026-12-14)

- A separate design exploration: same content and flows, a light Bequant-style UI with GSAP and
  three.js (`components/i2/`, CSS "Ideation 2" in globals.css). Work on it stays on `ideation-2`;
  never merge it into `preview` or `main` unless the user picks it.
- **2026-12-16: the user picked it.** Ideation 2 was merged into `preview` and `main` and is the live
  site. New work now goes on `preview` again (then `main` on approval); `ideation-2` is kept as history.
  The hero uses the contour globe (user's pick 2026-12-18); the landscape version and the review
  switcher were removed (in git history).
  *Light/dark (2026-12-18):* the theme switch is back (floating, bottom right) with a dark design
  for Ideation 2 — the block "Ideation 2 — dark theme" at the end of globals.css; the saved choice,
  else the system setting, picks the theme before first paint (`app/layout.tsx`).
- Its own Claude artifact: "Corporate Sourcing Index (Ideation 2)"
  (https://claude.ai/artifact/ABYGEqF1f4phYUredfTWNp, slug 4a5af3b5-2d21-4422-b1bb-0320fa4bf7b5).
  After each change on this branch: `scripts/artifact-preview/build.sh <out>` (a new folder under
  /home/claude), then publish_files every file in it, mode "replace".

## Change log (from 2026-11-26, at the user's request)

- **Every change goes in `docs/CHANGELOG.md`**, newest first: date, where it was made
  (Claude Code session / Claude chat / by hand), what changed and why, main files. The user
  works from more than one Claude chat on this folder, so log your own changes as you make
  them.
- **Before starting work, run `scripts/changes.sh`.** It lists edits since the log was
  last brought up to date, whoever made them. Log any that aren't there, then run
  `scripts/changes.sh mark`. Run `mark` again after logging your own changes.
- The log is committed with the code, and the repo is public: describe code and wording
  only, never client data.

## Hosted previews and the hero comparison (from 2026-11-27)

- **Two preview sites on Vercel, team `unthinkable3`** (Vercel login on this Mac: account
  `pasupuletisrujan-3525`; it is separate from the Claude account):
  - `crisil-country-index-sigma.vercel.app`: the site as it is, with the 3-country data.
  - `crisil-hero-compare.vercel.app`: the same with `HERO_COMPARE=1`: five home pages
    (Original, Version 2 "What we measure", Version 3 "Edition cover", Version 4 the dark
    edition cover, Version 5 the original in the Global Renewables Alliance website's design
    language: `Hero look="gra"`, styling only; the whole home page follows it through CSS
    scoped with `:root:has(.hero[data-look="gra"])`, "Version 5" in globals.css) switched from a bar
    above the page (`lib/hero-compare.ts`, `components/public/hero/compare/`). Links that
    leave the home page are turned off there (`HomeOnlyLinks`). Off everywhere else:
    `/hero/*` is not found.
  - Neither has a database or admin; each shows the published 3-country version plus the May
    2026 placeholder period, copied (names/emails/file names scrubbed) into
    `.data/deploy/<site>/.data/admin`. Changing their data means updating that copy.
- **To update them:** make the change, then `scripts/deploy-preview.sh country|compare|both`
  (run it in the user's Terminal, where the Vercel login works; `--dry` builds the upload
  folder without deploying). It uploads only tracked/not-ignored files plus the site's
  git-ignored setup in `.data/deploy/` — never `.env*`, workbooks or PDFs. Builds take 10–30
  minutes. It deploys the working tree, committed or not.
- **The original production site** (`crisil-country-index.vercel.app`, another Vercel
  account, auto-deploys from GitHub `main`) is NOT updated by this: everything since
  `ced7b98` is unpushed (`9908cca` is committed locally; later work is uncommitted).
- **Versions 3 & 4 globe:** on lg the explorer's own globe stands in for the hero's line
  drawing (`#hero-stage[data-globe="line"]`, `--line` blend in the globe CSS) and travels into
  the explorer like the original's photo Earth; below lg the static SVG in `public/hero/`
  shows. The switcher uses plain `<a>` links on purpose (in-app navigation kept the previous
  home page mounted and its globe hand-off ran on the next page).

## State of the build (last session ended 2026-08-12)

- **BUILD_PLAN Phases 0–6 are complete and verified**: data layer, template +
  seed, public site, auth + admin shell, upload + validation, preview +
  publish. Phase 7 (polish/handover) is only partly done — outstanding:
  Lighthouse accessibility pass, the upload→publish integration test,
  `TODO(decision)` comments at every CONTEXT §5 default (only the auth one
  exists, in `lib/auth.ts`), and a full README handover section.
- **Deployed**: `https://crisil-proto.vercel.app` (Vercel + MongoDB Atlas +
  Azure Blob Storage, account `crisil`, container `index-uploads`).
- **Beyond-spec features added at the client's request** (embedding was
  "handled separately" in CONTEXT §2, but was built anyway): chromeless embed
  mode (`?embed=1` — hides header, keeps banner + disclaimer), iframe height
  auto-reporting via postMessage (`HeightReporter`), embed link persistence
  (`EmbedLinkRewriter` keyed off the `data-embed` attr, NOT useSearchParams —
  see that file's comment for why), and a `<country-index-widget>` custom
  element at `public/widget.js`. Demo hosts: `embed-demo.html`,
  `widget-demo.html`. Also: KPI stat tiles, a band-distribution bar chart,
  and a pillar-contribution donut (all data-driven).
- **Demo workbooks** live in `demo-files/` with a README that doubles as a
  demo script. `sample-update.xlsx` in the root is the first one.
- Tests: 59 via `npm test` (node:test, compiled through `tsconfig.test.json`);
  `lib/snapshots.test.ts` self-skips without `MONGODB_URI` and needs a
  replica set (transactions).

## Assessment framework (from 2026-11-12)

- **The real index is Crisil's "CSI framework V2": 24/7 carbon-free electricity
  readiness** — weighted pillars → weighted KPIs scored 1–5 (levels 1 Low /
  3 Moderate / 5 High) → some KPIs scored per procurement route and averaged.
  The framework definitions and scores are client data (see below).
  Shape in `lib/cfe/types.ts`; maths in `lib/cfe/compute.ts` (tested against the
  workbook's own formulas, `npm test`).
- **Scope is global** (confirmed 2026-11-12): the site and its "global" wording stay, even
  while only a few markets are assessed. The hero shows index-wide figures only — never one
  country's name or score. The official index name (and "energy" vs "electricity" in
  "24/7 CFE") is still a placeholder awaiting the client; it lives in the data, not code.
  *One exception, at the user's choice (2026-11-27):* the home-page hero headlines (all four
  versions) say "Corporate Sourcing Index" from `components/public/hero/topic.ts`, not a
  topic derived from the index name; everything else still shows `meta.index_name`.
- **Agreed with the client:** pillars/composite stored 0–100 (pillar = KPI average
  ÷ 5 × 100). *Shown (user, 2026-12-18):* the overall score out of 100, each pillar in points
  out of its share of it (30% pillar → out of 30; India 23/30), so the pillars add up to the
  overall score — `pillarOutOf`/`pillarPoints` in `lib/bands.ts`; bands, colours and bars still
  use the 0–100 value (band = share of the maximum); bands Low 0–39 / Moderate 40–69 / High 70–100 (placeholder until
  Crisil sets them); a KPI with no score is *not assessed* — excluded and its
  pillar's other weights scaled up, never counted as zero (the client's sheet
  scored it 0); scores off the 1/3/5 levels are warnings, not errors.
- **Upload template** (`lib/cfe/template.ts`): long-format tabs matched by header
  name; the admin hands it out pre-filled with the latest data. Parser
  `lib/cfe/parse.ts` (sanitises on ingest), rules `lib/cfe/validate.ts`.
  `npm run cfe:import -- "<Crisil sheet>.xlsx"` converts Crisil's own layout once.
- **The GitHub repo is public. Never commit client data.** Crisil's workbook, the
  converted framework and every upload live in git-ignored `.data/`
  (`.data/cfe/`, `.data/templates/`, `.data/admin/`). Commit code only.
- **Hosted admin runs on Neon Postgres** (provisioned via the Vercel Marketplace on
  2026-11-12 at the user's choice — a deviation from TECH_SPEC's Mongo + Azure, accepted for
  speed): `lib/pg.ts`, `lib/admin/backend-postgres.ts`; files stored in the DB; events and
  files are append-only by trigger. Production env on Vercel holds the admin credentials
  (generated; kept locally in git-ignored `.data/`). The Mongo + Azure backend remains.
- **Admin storage** (`lib/admin/source.ts`): MongoDB Atlas + Azure Blob when
  `MONGODB_URI` and `AZURE_STORAGE_CONNECTION_STRING` are set (`backend-cloud.ts`; publish
  is a transaction + a one-published unique index), else local files under `.data/admin`
  (`backend-local.ts`). Rules stay in `store.ts`/`workflow.ts`. Setup: `docs/HOSTING.md`. `getPublishedSnapshot()` is `"use cache"` + `cacheTag("index-data")`;
  publish calls `updateTag("index-data")`. A plain fs read on a public page breaks
  Cache Components prerendering — keep data reads behind that cached function.
- **Admin update workflow (client feedback 2026-11-12)** — `lib/admin/workflow.ts`, tested:
  upload final workbook → validate → review changes → approval (if required) → publish.
  *Confirmed:* only internally finalised workbooks are uploaded; the console shows two
  statuses **Live**, **Final** (validated, not yet published) and — at the user's request
  2026-11-12 — **Archived** (was live, since replaced); rejected uploads have no status, and
  there are no Draft/Rejected sections; validation and change review always run.
  *Awaiting the client:* a second approval (`ADMIN_REQUIRE_APPROVAL`, default off — approver
  must not be the uploader), version history/archive and rollback (`ADMIN_ALLOW_ROLLBACK`,
  default on). Don't hardcode either; don't add Draft/Rejected/Pending Approval sections.
  Uploaded-by, approved-by and published-by are recorded separately. The store enforces
  the rules; the console only explains them. Local-store publishes/approvals say they are
  prototype operations — never present them as production.
- **Review links** (`lib/share.ts`, `/share/<token>`): one version shown in preview to
  anyone with the link, data carried in the private `SHARE_PAYLOAD` env var (made by
  `npm run share:link`), never in the repo. The cookie holds a digest of the token, so
  rotating the token revokes every browser.
- **Assessment scope (client feedback 2026-11-19):** the initial assessment is India,
  Indonesia and the Philippines — the countries on the workbook's countries tab. Only
  countries with validated scores are ranked, coloured, counted and given profiles; the rest
  of the scope travels as `payload.not_assessed` and is shown as "not yet assessed" (search,
  panel, rankings note, `/country/<slug>`). Only India has real scores. At the user's request
  (2026-11-19) the live Version 12 carries *placeholder* scores for Indonesia and the
  Philippines (rationale says "Placeholder", no sources, made with a seeded generator — not
  copied from India), so the whole dataset is `sample: true` and shows the sample notice.
  Replace them with Crisil's assessments when they arrive; then set sample_data to false.
  Also at the user's request, a placeholder **May 2026** period (Version 13, all three
  countries placeholder, no sources) was published briefly and Version 12 re-published, so
  the rank-history columns have a previous period to compare with. When real data replaces
  the sample, that placeholder period stops counting (real is never compared with sample). The site no longer falls back to the 196-country sample unless
  `DATASET` is set explicitly.
- **Explorer panel follows the assessment tab:** Overview/Composite → composite + pillars;
  a pillar → that pillar's score, band, rank and its KPIs ("parameters", 1–5).
- **Rank history** (`lib/ranking.ts`, tested; `lib/admin/history.ts`): "Previous ranking" and
  "Movement vs. previous" on the active measure, from the latest earlier *published*
  reporting period of the same kind (real vs sample). *Design preview (user, 2026-12-18):* `DESIGN_COMPARE_WITH_SAMPLE`
  in `lib/admin/history.ts` lets the real period compare with the placeholder one, so the
  "Change vs. previous" column shows; turn it off before launch. Movement only when both periods ranked
  the same countries on that measure; otherwise "—" with the reason. Nothing is inferred.
- The sample-data notice shows only when `SHOW_SAMPLE_DATA_BANNER` is on **and**
  the data is a sample (`meta.sample !== false`) — real assessments never carry it.

## Hard-won gotchas (verified this project, do not re-learn)

- **Local `.env.local` values containing `$` must escape it as `\$`** —
  Next's env loader runs dotenv-expand, which silently truncates bcrypt
  hashes and passwords at `$` otherwise. Hosting-platform env UIs are not
  affected. (Documented in `.env.example`.)
- **`npm run seed` / `npm run reset` write straight to Mongo and cannot
  revalidate the deployed site's cache.** After seeding against Atlas, open
  `/admin`, Preview the published version, and hit Publish once — a no-op in
  the DB that fires `revalidateTag`.
- **`revalidateTag` needs two args in Next 16** — this app uses
  `revalidateTag("index-data", { expire: 0 })` because publish must be
  visible within seconds, not stale-while-revalidate.
- **Never gate visible server-rendered markup behind `useSearchParams()`** —
  it forces that markup out of the static HTML entirely. The embed feature
  uses a pre-paint inline script + CSS attribute selector instead (see
  `components/public/SiteHeader.tsx`).
- **`middleware.ts` is deprecated in Next 16 (→ `proxy.ts`)** — kept as
  `middleware.ts` by explicit user decision (matches TECH_SPEC's literal
  filename); expect the build warning.
- **exceljs**: `addRow()` appends *below* the template's ~500 pre-formatted
  buffer rows — find the last populated row and write at `last + 1` instead.
  Parser must scan to `rowCount`, not `actualRowCount` (a blanked mid-table
  row shrinks the latter and silently drops the sheet's tail — fixed in
  `lib/parse-excel.ts`).
- **recharts animations are disabled** (`isAnimationActive={false}`) — both
  because TECH_SPEC §10 forbids ambient motion and because animated charts
  render blank in headless screenshots.
- Scripts run via `npm run build:scripts` (tsc → `.scripts-build/`), and
  `scripts/seed.ts`/`reset.ts` load `.env.local` through `@next/env` — plain
  `node` won't see env vars without that.

## User working preferences (observed)

- Ask before adding ANY dependency not named in TECH_SPEC §1.
- The docs win over defaults; deviations need asking first, with the why.
- When the user is under deadline pressure they will say to skip tests —
  respect it in the moment, but still verify the happy path end-to-end
  before calling something done.
- Verify UI work with a real browser and real infra (headless Chrome +
  Docker Mongo replica set + Azurite), not by reading code.
- The user's real Atlas password and Azure storage key appeared in this
  chat's history and screenshots — rotation was recommended twice; if
  credentials come up again, remind them once.

## Non-negotiables (CONTEXT.md §7)

- **Sanitise all text before storage, not just before render.** Rationale,
  summary, and every other workbook-sourced text field gets HTML stripped on
  ingest. Never `dangerouslySetInnerHTML` on anything that originated from the
  workbook. One missed call site and the site is defaceable.
- **Sample-data banner while data is placeholder.** Site-wide, persistent:
  "Sample data — not a Crisil assessment". Pair with `robots: noindex, nofollow`
  until real data lands. Controlled by `SHOW_SAMPLE_DATA_BANNER`.
  *On the home page (user's choice, 2026-11-27):* a small line under the hero's buttons,
  not a badge at the top (the partner logos took that place). Keep it there.
- **No Crisil branding yet.** No logo, no brand colours, no company name in UI
  chrome until the brand kit arrives. Neutral styling only.
  *Exception at the user's request (2026-11-27):* every hero opens with the partner lock-up
  (`components/public/hero/HeroLogos.tsx`): the GRA logo (`public/logos/gra-logo.png`) and a
  "CRISIL LOGO" placeholder box, to be swapped for the real Crisil logo there. The home page
  also ends with both partners' contact details (`components/public/ContactStrip.tsx`, after
  the closing card): the emails are dummies on example.com until the real ones arrive;
  replace them in that file's `CONTACTS`.
- **Disclaimer slot, always present.** Footer block populated from
  `meta.disclaimer`. Reserve the layout space now even with placeholder text.
  *Overridden at the user's request:* the per-page disclaimer was removed earlier and the
  methodology page's Disclaimer section on 2026-12-18, so `meta.disclaimer` is shown nowhere now.
- **Every published snapshot names who published it and when.** `published_by`
  / `published_at` (and `created_by` / `created_at`) are not optional fields.
- **Accessibility floor on every public page.** Semantic HTML, visible keyboard
  focus, WCAG 2.1 AA contrast, respects reduced motion, usable at 320px. Score
  is never colour-alone — always numeral + band colour + text label together.

## Working notes (BUILD_PLAN.md, end)

- **Data layer before UI.** `DATA_MODEL.md` shapes are the contract. Get
  `schema.ts`, `parse-excel.ts`, `validate.ts`, `bands.ts`, `snapshots.ts` right
  first — the UI phases are assembly, not redesign, if this is solid.
- **The validation layer is the product.** The dashboard itself is
  straightforward; what actually protects the client is the code that stops a
  bad number reaching a public page carrying their name. Spend the care there,
  not on UI polish.
- **Don't optimise prematurely.** Fifteen records today, growing slowly. No
  pagination, no virtualised lists, no query tuning. Clarity over cleverness
  everywhere in this codebase.
- **Sample data must look like sample data.** Plausible in tone, obviously not
  a real finding, always behind the banner. Fictional scores attached to real
  country names, on a page that could be mistaken for actual Crisil work, is a
  reputational problem — not a cosmetic one.
- **When a doc requirement conflicts with normal practice, the doc wins.**
  Where the docs are genuinely silent, take the simpler option and leave a
  comment saying that's what happened and why.

## Standing architectural constraints (do not re-litigate)

- Editing is decoupled from publishing — no code path lets an upload reach the
  public site without an explicit human Publish confirmation.
- MongoDB is the system of record. Every publish is a complete, immutable
  snapshot with a monotonic `version`. Nothing is ever deleted; superseded
  snapshots become `archived`.
- Every uploaded workbook (accepted and rejected) is retained in Azure Blob
  Storage. Write the blob before creating any Mongo document referencing it.
- Public pages are static + cached; Mongo is never in the public request path.
  Publishing triggers `revalidateTag('index-data')` — that is the entire
  "go live" mechanism.
- Single Next.js app (App Router) — public, admin, and API routes in one repo,
  one deployment. No separate backend service, no ORM.
- The frontend is fully data-driven. No country name, pillar name, count, or
  score band threshold is ever hardcoded in a component. Adding a country is a
  spreadsheet row, never a code change — this is the constraint the whole
  project exists to protect.

## Out of scope for v1 (do not build)

Month-on-month trend charts, country comparison / side-by-side view, PDF/CSV
export, multi-language support, a public API, automated file-watching
(SharePoint/Drive), email/Teams approval workflow. Note these in the README as
future work if touched.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
