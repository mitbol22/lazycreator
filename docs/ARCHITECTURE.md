# LazyCreator — Architecture

## Stack

| Layer | Technology |
|---|---|
| Runtime | [Bun](https://bun.sh) (native TypeScript, SQLite, cron) |
| HTTP API | [Hono](https://hono.dev) on `Bun.serve` |
| Database | SQLite via `bun:sqlite` + [Drizzle ORM](https://orm.drizzle.team) |
| Migrations | `drizzle-kit` (generated SQL in `drizzle/`) |
| Frontend | [Svelte 5](https://svelte.dev) + Vite + Tailwind CSS 4 |
| Icons | `@lucide/svelte` |
| Media | Local filesystem |
| Targets | Windows + macOS |

## Process model

A single Bun process serves both the JSON API and the built frontend, and runs the scheduler in the same process.

```
Browser (Svelte SPA)
   │  /api/... (fetch)  +  static assets
   ▼
Bun.serve ── Hono app
   │
   ├── routes/        (HTTP handlers)
   ├── database/      (Drizzle + SQLite)
   ├── storage/       (media files on disk)
   └── scheduler/     (Bun.cron, every minute)
```

- The browser talks to the server over `localhost` only.
- The server reads/writes SQLite and the local filesystem.
- The scheduler runs in-process; no separate worker process is required.

## Directory structure

```
lazycreator/
├── src/
│   ├── index.ts                 # entry: starts scheduler + Bun.serve
│   ├── lib/config.ts            # data dir, host/port, path helpers
│   └── server/
│       ├── app.ts               # Hono app, route mounting, SPA serving
│       ├── routes/              # posts, media, platforms, schedule, history
│       ├── database/            # schema, client, migrate, seed
│       ├── storage/media.ts     # save/serve/delete media files
│       └── scheduler/worker.ts  # minute tick + missed recovery
├── web/                         # Svelte 5 frontend
│   └── src/
│       ├── App.svelte           # layout + hash router
│       ├── components/          # Sidebar, MobileNav, badges, previews
│       ├── routes/              # Dashboard, Library, Composer, Calendar, History, Publish
│       └── lib/                 # api helper, types, platform meta, nav
├── docs/
└── drizzle/                     # generated SQL migrations
```

## Data flow (creating a post)

1. Browser sends `POST /api/posts` → row inserted in `posts`.
2. `PUT /api/posts/:id/platforms` → rows in `post_platforms`.
3. `PUT /api/posts/:id/captions` → rows in `captions`.
4. `POST /api/posts/:id/media` (multipart) → file saved to disk, row in `media`.
5. Optional `POST /api/schedule/posts/:id` → row in `scheduled_posts`.

## Routing (frontend)

Hash-based client router in `App.svelte`:

- `#/dashboard`, `#/library`, `#/composer`, `#/calendar`, `#/history`
- `#/composer/:id` — edit an existing post
- `#/publish/:id` — manual publish flow
