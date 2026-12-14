#!/usr/bin/env bash
# Redeploy the hosted preview sites (Vercel, team "unthinkable3") from the current working
# tree — committed or not — without uploading anything private.
#
#   scripts/deploy-preview.sh country           the 3-country site   crisil-country-index-sigma.vercel.app
#   scripts/deploy-preview.sh compare           the hero comparison  crisil-hero-compare.vercel.app
#   scripts/deploy-preview.sh both
#   scripts/deploy-preview.sh country --dry     build the upload folder and stop (nothing deployed)
#
# Each site's private setup lives in git-ignored .data/deploy/<site>/:
#   .vercel/project.json   which Vercel project it deploys to
#   .data/admin/           the published dataset it shows (scrubbed: no names, emails, file names)
#   .vercelignore          what Vercel must not upload
#   env                    build settings (compare: HERO_COMPARE=1)
#
# The upload folder holds only the files git tracks or would track (so never .env*, .data/,
# workbooks or PDFs), plus that site's setup. Needs a Vercel login on this Mac (`npx vercel
# login`, account pasupuletisrujan-3525). Builds take 10–30 minutes on this plan.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

usage() { sed -n '2,9p' "$0" | sed 's/^# \{0,1\}//'; exit 1; }
[ $# -ge 1 ] || usage
TARGET="$1"; DRY="${2:-}"
case "$TARGET" in country|compare) SITES=("$TARGET") ;; both) SITES=(country compare) ;; *) usage ;; esac

deploy() {
  local site="$1" setup="$ROOT/.data/deploy/$1"
  [ -f "$setup/.vercel/project.json" ] || { echo "Missing $setup/.vercel/project.json" >&2; exit 1; }
  local project; project=$(sed -n 's/.*"projectName":"\([^"]*\)".*/\1/p' "$setup/.vercel/project.json")
  local work; work="$(mktemp -d)/$project"; mkdir -p "$work"

  # example logos of real organisations (lib/partners.ts, `example: true`) are for the local
  # mock-up only: never deploy them
  if grep -q "example: true" lib/partners.ts || [ -d public/logos/example ]; then
    echo "   STOP: lib/partners.ts still uses example logos (public/logos/example/). Replace them with the real stakeholders' logos before deploying." >&2
    exit 1
  fi
  # the code: tracked and not-ignored files only (git's own rules keep secrets and client files out)
  git ls-files -co --exclude-standard -z | grep -z -v '^Claude outputs/' | xargs -0 -I{} rsync -R "{}" "$work/"
  # the site's setup
  cp -R "$setup/.vercel" "$setup/.data" "$setup/.vercelignore" "$work/"
  # ship the dataset with the server functions, and let Vercel upload .data (ignored in git)
  python3 - "$work" <<'EOF'
import sys, os
d = sys.argv[1]
p = os.path.join(d, "next.config.ts"); s = open(p).read()
a = "  cacheComponents: true,\n"
assert a in s, "next.config.ts changed shape: update deploy-preview.sh"
if "outputFileTracingIncludes" not in s:
  s = s.replace(a, a + '  // deploy copy only: ship the published dataset (.data/admin) with the server functions\n  outputFileTracingIncludes: { "/**": [".data/admin/**"] },\n', 1)
open(p, "w").write(s)
g = os.path.join(d, ".gitignore"); open(g, "w").write(open(g).read().replace("/.data/\n", ""))
EOF

  # nothing private may be in the upload
  local leaks; leaks=$(cd "$work" && find . \( -name '*.xlsx' -o -name '*.pdf' -o -name '.env' -o -name '.env.local' -o -name '.env.*.local' \) | wc -l | tr -d ' ')
  [ "$leaks" = "0" ] || { echo "Refusing: private files in the upload folder ($work)" >&2; exit 1; }

  local flags=()
  while IFS='=' read -r k v; do [ -n "$k" ] && flags+=(--build-env "$k=$v" --env "$k=$v"); done < "$setup/env"

  echo "== $site → $project  ($(du -sh "$work" | cut -f1), data files: $(find "$work/.data" -type f | wc -l | tr -d ' '), env: $(tr '\n' ' ' < "$setup/env"))"
  if [ "$DRY" = "--dry" ]; then echo "   dry run: upload folder ready at $work (not deployed)"; return; fi
  # ${flags[@]+...}: macOS's bash 3.2 treats an empty array as unset under `set -u`
  # (the country site has no build settings)
  npx --yes vercel@latest deploy --prod --yes --scope unthinkable3 ${flags[@]+"${flags[@]}"} --cwd "$work"
}

for s in "${SITES[@]}"; do deploy "$s"; done
