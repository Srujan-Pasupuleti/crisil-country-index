# Published datasets for the hosted sites

What each Vercel site shows when it is built from GitHub. Cleaned copies: no names, emails,
workbooks or source files.

- `country/` — crisil-country-index (the live index site)
- `compare/` — crisil-hero-compare (Vercel env `HERO_COMPARE=1`)

On Vercel, `scripts/vercel-prepare.mjs` (npm `prebuild`) copies the right one into
`.data/admin`, where the app reads it. It also stops the build if example logos, workbooks,
PDFs or `.env` files are in the repo.

To update a site's data: publish in the local admin, copy the published files from
`.data/admin` (versions.json and the payloads it lists) into the site's folder here, then push.
If a Vercel project has DATABASE_URL set, that site reads the database instead.
