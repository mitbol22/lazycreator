# LazyCreator — Roadmap

## Done

### Foundation ✅
- Local Bun server bound to `127.0.0.1`.
- SQLite database via `bun:sqlite` + Drizzle ORM (migrations, seed).
- Local filesystem storage for media.
- Background scheduler (minute tick) with missed-job recovery.

### Phase 1 — Core content ✅
- Content Library (list, search, preview, delete).
- Composer (media upload, platform selection, caption manager).
- Manual publishing flow (copy caption / download media / open platform / record result).
- Post editing.

### Phase 2 — Scheduling ✅
- Calendar view of scheduled posts.
- Scheduling as **reminders** (no auto-publish).
- Missed/overdue detection and recovery.
- Post history.

### Polish ✅
- n8n-inspired dark UI (Inter, Lucide icons, single accent color).
- Per-platform character limits with live counters.
- Platform-specific post previews.
- Responsive layout (desktop sidebar + mobile top/bottom navigation).

## Not planned (removed)

- **Automatic publishing / OAuth.** Deliberately excluded — the product is manual-only. The `accounts` concept and keychain integration were removed from the codebase. The `supports_auto_publish` flag on the `platforms` table is vestigial and unused.

## Future ideas (uncommitted)

- Draft status "ready" workflow (mark a post ready for a review step).
- Hashtag/shortlink helpers.
- A desktop launcher (double-click to start, instead of a terminal command).
- Bulk scheduling from a CSV.
- Character-limit truncation hints per platform.
