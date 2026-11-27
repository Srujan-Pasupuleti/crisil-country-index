#!/usr/bin/env bash
# Spots edits made since docs/CHANGELOG.md was last brought up to date, whichever chat
# (or editor) made them.
#   scripts/changes.sh         list files changed since the last mark, with line counts
#   scripts/changes.sh diff    the full diff since the last mark
#   scripts/changes.sh mark    record the current working tree as logged
# The mark is a local-only git ref (refs/changelog/logged); a normal `git push` never sends it.
# Git-ignored files (.data/, .env.local, client workbooks) are never part of the snapshot.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
REF=refs/changelog/logged
IDX="$(git rev-parse --absolute-git-dir)/changelog-index"

# The whole working tree (tracked + untracked, minus ignored) as a git tree, without
# touching the real index, the branch or any file.
snapshot() {
  rm -f "$IDX"
  GIT_INDEX_FILE="$IDX" git add -A
  GIT_INDEX_FILE="$IDX" git write-tree
  rm -f "$IDX"
}

cmd="${1:-status}"
now="$(snapshot)"
case "$cmd" in
  mark)
    git update-ref "$REF" "$(git commit-tree -m "change log up to date $(date +%F)" "$now")"
    echo "Marked: everything in the working tree is now logged."
    ;;
  status|diff)
    if git rev-parse -q --verify "$REF^{tree}" >/dev/null; then
      base="$(git rev-parse "$REF^{tree}")"
    else
      base="$(git rev-parse "HEAD^{tree}")"
      echo "(no mark yet: comparing with the last commit)"
    fi
    if [ "$base" = "$now" ]; then
      echo "No changes since the last mark."
    elif [ "$cmd" = diff ]; then
      git diff "$base" "$now"
    else
      git diff --stat "$base" "$now"
    fi
    ;;
  *)
    echo "usage: scripts/changes.sh [status|diff|mark]" >&2
    exit 2
    ;;
esac
