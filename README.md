# LazyCreator

**Create once. Publish everywhere.**

LazyCreator is a local-first web application for drafting, previewing, scheduling, and publishing social media posts across Instagram, Threads, Facebook, TikTok, and X — with all data stored on the user's own computer.

## Stack

- **Runtime:** [Bun](https://bun.sh) (TypeScript, SQLite, cron built in)
- **API:** [Hono](https://hono.dev)
- **Database:** SQLite via `bun:sqlite` + [Drizzle ORM](https://orm.drizzle.team)
- **Frontend:** [Svelte 5](https://svelte.dev) + Vite + Tailwind CSS 4
- **Targets:** Windows + macOS
- **Publishing:** Manual only — the app prepares content and records results. It never auto-posts or stores account credentials.

## Quick start

```bash
bun install          # backend deps
cd web && bun install && cd ..   # frontend deps

bun run db:generate  # generate SQL migrations from schema
bun run db:migrate   # apply migrations
bun run db:seed      # seed supported platforms

bun run build:web    # build the Svelte frontend
bun run start        # start the app → http://127.0.0.1:3000 (laptop only)
bun run start:lan    # also reachable from your phone on the same Wi-Fi
```

Use LazyCreator from your phone: see [docs/USING_ON_PHONE.md](docs/USING_ON_PHONE.md).

For development with hot reload on both sides:

```bash
bun run dev          # backend on :3000 (API)
cd web && bun run dev  # frontend on :5173 (proxies /api)
```

## Data location

Application data lives outside the source tree, in the OS user-data directory:

- **macOS:** `~/Library/Application Support/LazyCreator`
- **Windows:** `%APPDATA%\LazyCreator`

Override with the `LAZYCREATOR_DATA_DIR` environment variable.

```
<data-dir>/
├── database/lazycreator.db
├── media/{images,videos,thumbnails}/
├── exports/
├── logs/
└── backups/
```

## Status

Early foundation. See `docs/ROADMAP.md` for phases. The `spike/` directory is a throwaway validation of the stack and can be deleted once the full app matures.

See `IDEA.md` for the original architecture proposal.
