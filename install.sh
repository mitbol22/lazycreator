#!/usr/bin/env bash
# LazyCreator — one-time setup (macOS / Linux)
set -euo pipefail

cd "$(dirname "$0")"

echo "→ Checking for Bun…"
if ! command -v bun >/dev/null 2>&1; then
  echo "→ Bun not found. Installing…"
  curl -fsSL https://bun.sh/install | bash
  export PATH="$HOME/.bun/bin:$PATH"
fi

echo "→ Installing dependencies…"
bun install
(cd web && bun install)

echo "→ Setting up the database…"
bun run db:migrate
bun run db:seed

echo "→ Building the interface…"
bun run build:web

echo ""
echo "✅ LazyCreator is ready."
echo ""
echo "   Start it:"
echo "     macOS:   double-click  start.command        (phone access included)"
echo "     manual:  bun run start                      (laptop only)"
echo "              bun run start:lan                  (also on your phone)"
