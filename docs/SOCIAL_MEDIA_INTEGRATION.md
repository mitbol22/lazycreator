# LazyCreator — Social Media Integration

## Model: manual publishing

LazyCreator is **manual-only**. It does not connect to any platform API and does not store any account credentials. Instead, it prepares everything and hands off to the user.

## The publish flow

For each selected platform, the Publish screen shows:

1. **Copy caption** — the platform-specific caption (or the original if none was set).
2. **Download media** — hover/click a thumbnail to download the file.
3. **Open platform** — opens the platform's site in a new browser tab, using the user's own logged-in session.
4. **Mark result** — "Mark published" or "Mark failed", recorded to history.

When every platform for a post is resolved, the post is marked `published`.

## Character limits

| Platform | Caption limit |
|---|---|
| X (Twitter) | 280 |
| Threads | 500 |
| Instagram | 2,200 |
| TikTok | 2,200 |
| Facebook | 63,206 |

The Composer shows a live counter per platform and highlights over-limit captions.

## Why not OAuth / auto-publish

Automatic publishing requires per-platform developer accounts, OAuth app registration, callback URLs (problematic on localhost for some platforms), and app review. It also reintroduces secret storage, which conflicts with the local-first, no-credentials design.

This was an explicit product decision — see `docs/ROADMAP.md`. The codebase's `accounts` table and OS-keychain integration were removed accordingly; the `supports_auto_publish` flag on `platforms` is vestigial and unused.

If automatic publishing is ever desired, it should be reintroduced as a separate, opt-in capability — one platform adapter per platform, each independent, with its own OAuth flow and token storage.
