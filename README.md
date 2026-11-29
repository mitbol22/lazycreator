# LazyCreator

**Create once. Publish everywhere.**

A local-first app for drafting, scheduling, and manually publishing social media posts — across Instagram, Threads, Facebook, TikTok, and X — right from your own computer. No cloud, no account, no tracking. Your content stays yours.

<p align="center">
  <img src="docs/screenshot.png" alt="LazyCreator dashboard" width="760" />
</p>

## Why LazyCreator

- **Local-first** — your database, media, and history live on your computer. Nothing touches a third-party server.
- **Private** — no account, no cloud, no stored credentials. Manual publishing means there are no API tokens to leak.
- **Works on your phone** — start it on your laptop and use it from your phone on the same Wi-Fi.
- **Cross-platform** — macOS and Windows.

## Features

- **Composer** — write one caption, pick your platforms, add per-platform captions with live character limits, and preview how each post looks.
- **Library** — search, preview, edit, and delete your posts.
- **Manual publishing** — copy the caption, download the media, open the platform, and record the result.
- **Scheduling** — schedule posts as reminders; due posts surface for you to finish.
- **History** — a log of everything you've published and where.

## Tech stack

Bun · Hono · SQLite (Drizzle ORM) · Svelte 5 · Tailwind CSS 4

## Getting started

### One-time setup

```bash
./install.sh      # macOS / Linux
install.bat       # Windows (double-click)
```

This installs Bun if needed, installs dependencies, creates the database, and builds the interface.

### Run it

```bash
./start.command   # macOS — double-click to start (phone access included)
start.bat         # Windows — double-click
```

Or manually:

```bash
bun run start      # laptop only
bun run start:lan  # also reachable from your phone on the same Wi-Fi
```

Then open **http://127.0.0.1:3000**.

### Use it on your phone

Start with `start:lan` (or double-click the launcher) and open the URL printed in the terminal — or shown on the Dashboard. Full guide: [docs/USING_ON_PHONE.md](docs/USING_ON_PHONE.md).

## Manual vs. automatic publishing

LazyCreator is **manual-only by design**. It prepares everything and hands off to you — it never auto-posts and never stores your account credentials. See [docs/SOCIAL_MEDIA_INTEGRATION.md](docs/SOCIAL_MEDIA_INTEGRATION.md).

## Documentation

- [Project brief](docs/PROJECT_BRIEF.md)
- [Requirements](docs/REQUIREMENTS.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Database design](docs/DATABASE_DESIGN.md)
- [Local storage](docs/LOCAL_STORAGE.md)
- [Security](docs/SECURITY.md)
- [Using on your phone](docs/USING_ON_PHONE.md)
- [Roadmap](docs/ROADMAP.md)

## Development

```bash
bun install                  # backend dependencies
cd web && bun install && cd ..  # frontend dependencies
bun run db:migrate           # apply migrations
bun run db:seed              # seed platforms
bun run dev                  # backend with hot reload
cd web && bun run dev        # frontend dev server (proxies /api)
bun test                     # run tests
bun run typecheck            # type-check the backend
```

## Feedback & contributing

Found a bug or have an idea? I'd love to hear it.

- **Bug?** [Open a bug report](https://github.com/mitbol22/lazycreator/issues/new?template=bug_report.yml)
- **Feature idea?** [Request a feature](https://github.com/mitbol22/lazycreator/issues/new?template=feature_request.yml) or start a [discussion](https://github.com/mitbol22/lazycreator/discussions)
- **Want to contribute?** See [CONTRIBUTING.md](CONTRIBUTING.md)

You can also use the **Give feedback** link inside the app.

## License

[MIT](LICENSE)
