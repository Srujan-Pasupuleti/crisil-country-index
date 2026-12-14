#!/usr/bin/env bash
# Build the static preview of the site that is published as a Claude artifact
# ("Corporate Sourcing Index (preview)", https://claude.ai/artifact/Extw6C3JvrR97Xh9RQ3NcA).
# Run from the repo root, on the `preview` branch, after `npm install`:
#   scripts/artifact-preview/build.sh /tmp/site
# Then publish every file under /tmp/site (except the _buildManifest/_ssgManifest/
# _clientMiddlewareManifest files: names starting with "_" are refused) to that artifact.
#
# It builds a throwaway copy, changed only so it can run inside an artifact:
#  - Jost and Geist Mono from local files (the build can't reach Google Fonts in Claude's sandbox);
#  - next/image unoptimized (no image server in an artifact);
#  - the score drawer fetches data/country-<slug>.json beside the page.
# export.py then flattens the pages to index.html, methodology.html, v1.html, country-<slug>.html,
# makes every path relative, keeps Next's JS (pages stay interactive) and maps in-site links.
set -euo pipefail
OUT="${1:?output folder}"
ROOT="$(pwd)"; WORK="$(mktemp -d -p "$(dirname "$ROOT")")/snap"
mkdir -p "$WORK"
tar --exclude=./node_modules --exclude=./.next --exclude=./.git -cf - . | (cd "$WORK" && tar -xf -)
cp -al "$ROOT/node_modules" "$WORK/node_modules" 2>/dev/null || cp -R "$ROOT/node_modules" "$WORK/node_modules"
mkdir -p "$WORK/.data" && rm -rf "$WORK/.data/admin" && cp -R deploy-data/country/admin "$WORK/.data/admin"
mkdir -p "$WORK/app/fonts"
for pkg in jost geist-mono; do
  ( cd "$(mktemp -d)" && npm pack "@fontsource-variable/$pkg" --silent >/dev/null && tar -xzf *.tgz \
    && cp "package/files/$pkg-latin-wght-normal.woff2" "$WORK/app/fonts/" )
done
python3 - "$WORK" <<'PY'
import sys, os
w = sys.argv[1]
def sub(p, a, b):
    p = os.path.join(w, p); s = open(p).read(); assert a in s, (p, a); open(p, "w").write(s.replace(a, b, 1))
sub("app/layout.tsx", 'import { Geist_Mono, Jost } from "next/font/google";', 'import localFont from "next/font/local";')
sub("app/layout.tsx", 'const jost = Jost({ variable: "--font-open-sans", subsets: ["latin"], display: "swap" });',
    'const jost = localFont({ src: "./fonts/jost-latin-wght-normal.woff2", variable: "--font-open-sans", weight: "100 900", display: "swap" });')
sub("app/layout.tsx", 'const mono = Geist_Mono({ variable: "--font-mono", subsets: ["latin"], display: "swap" });',
    'const mono = localFont({ src: "./fonts/geist-mono-latin-wght-normal.woff2", variable: "--font-mono", weight: "100 900", display: "swap" });')
sub("next.config.ts", "  cacheComponents: true,\n", "  cacheComponents: true,\n  images: { unoptimized: true },\n")
sub("components/public/explorer/ScoreDrawer.tsx", "fetch(`/data/country/${slug}`)", "fetch(`data/country-${slug}.json`)")
PY
( cd "$WORK" && npx next build >/dev/null )
python3 "$ROOT/scripts/artifact-preview/export.py" "$WORK" "$OUT"
find "$OUT" -name '_*' -delete
echo "preview built in $OUT"
