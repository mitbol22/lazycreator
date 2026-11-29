#!/usr/bin/env bash
# LazyCreator — double-click to start (macOS). Phone access included.
cd "$(dirname "$0")"

# Cover both curl-installed Bun (~/.bun/bin) and Homebrew (/opt/homebrew, /usr/local).
export PATH="$HOME/.bun/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"

exec bun run start:lan
