#!/usr/bin/env bash
# Manual upstream sync helper. The CI workflow `.github/workflows/upstream-sync.yml`
# does this automatically every Monday, but you can run it locally too.
#
# Usage:   scripts/sync-upstream.sh [upstream-branch]
# Default: main

set -euo pipefail

UPSTREAM_BRANCH="${1:-main}"
UPSTREAM_URL="https://github.com/microsoft/vscode.git"
DATE="$(date -u +%Y-%m-%d)"
BRANCH="upstream-sync/$DATE"

echo "▶ Fetching upstream ($UPSTREAM_URL @ $UPSTREAM_BRANCH)…"
git remote add upstream "$UPSTREAM_URL" 2>/dev/null || true
git fetch upstream "$UPSTREAM_BRANCH"

AHEAD="$(git rev-list --count HEAD.."upstream/$UPSTREAM_BRANCH")"
echo "▶ Upstream is $AHEAD commits ahead of HEAD."
if [ "$AHEAD" -eq 0 ]; then
  echo "✓ Already in sync. Nothing to do."
  exit 0
fi

echo "▶ Creating branch $BRANCH and merging…"
git checkout -B "$BRANCH"

set +e
git merge --no-edit --no-ff "upstream/$UPSTREAM_BRANCH"
MERGE_STATUS=$?
set -e

if [ "$MERGE_STATUS" -ne 0 ]; then
  echo "⚠ Merge conflicts detected. Auto-keeping our version for fork-specific paths…"
  for p in gatekeeper/ scripts/code-server.sh scripts/code-server.js; do
    git checkout --ours -- "$p" 2>/dev/null || true
    git add "$p" 2>/dev/null || true
  done

  if git ls-files -u | grep -q .; then
    echo "⚠ Remaining conflicts (resolve manually):"
    git ls-files -u | awk '{print "   - " $4}' | sort -u
    echo
    echo "  After resolving, run:"
    echo "    git add -A && git commit -m 'chore: sync upstream'"
    echo "    git push -u origin $BRANCH"
    exit 1
  fi

  git commit -m "chore: weekly sync from microsoft/vscode (auto-resolved)"
fi

echo "▶ Reinstalling deps and rebuilding…"
npm install
npm run compile

echo
echo "✓ Sync complete on branch $BRANCH."
echo "  Next steps:"
echo "    1. Smoke-test the gatekeeper + 'Open in VSCode' flow"
echo "    2. git push -u origin $BRANCH"
echo "    3. Open a PR into main"
