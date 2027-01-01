#!/usr/bin/env bash
# Refreshes the rankings in rounds. Each round collects, renders the Markdown and pushes,
# so a run that is cut short loses one round at most.
#   GITHUB_TOKEN=... ROUNDS=13 MINUTES=25 ONLY=japan,brazil scripts/refresh.sh
# With CATCH_UP=true it only runs until every country is from this month.
set -uo pipefail
cd "$(dirname "$0")/.."

publish() {
  # What was just collected wins over older data. The Markdown is rendered after the
  # rebase, so it can't conflict with edits to the README.
  git pull --rebase -q -X theirs || { git rebase --abort 2>/dev/null; return 1; }
  node scripts/render.mjs || { git checkout -q -- rankings README.md; return 1; }
  git add rankings README.md
  git diff --cached --quiet || git commit -qm "docs: render rankings $(date -u +%F)"
  git push -q
}

publish_with_retries() {
  publish && return
  for wait in ${RETRY_AFTER:-10 60}; do
    echo "Couldn't push, trying again in $wait seconds"
    sleep "$wait"
    publish && return
  done
  return 1
}

month="$(date -u +%Y-%m-01)"
failures=0
unpushed=0
for round in $(seq 1 "${ROUNDS:-13}"); do
  if [ -n "${CATCH_UP:-}" ] && [ "$(node scripts/collect.mjs --waiting --since "$month")" = 0 ]; then echo 'Every country is up to date.'; break; fi
  echo "::group::Round $round of ${ROUNDS:-13}"
  if node scripts/collect.mjs --minutes "${MINUTES:-25}" ${ONLY:+--only "$ONLY"} ${CATCH_UP:+--since "$month"}; then failures=0; else failures=$((failures + 1)); fi
  # Countries that finished before a failure are still good.
  git add data
  git diff --cached --quiet || git commit -qm "data: refresh rankings $(date -u +%F)"
  # If the push fails, the commit stays here and goes out with the next round.
  if publish_with_retries; then unpushed=0; else unpushed=1; fi
  echo "::endgroup::"
  if [ "$failures" -ge 2 ]; then echo '::error::Collecting failed twice in a row.'; exit 1; fi
done
if [ "$unpushed" = 1 ]; then echo "::error::The last results couldn't be pushed."; exit 1; fi
exit "$failures"
