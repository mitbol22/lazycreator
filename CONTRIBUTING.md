# Contributing to LazyCreator

Thanks for your interest in contributing! LazyCreator is a local-first, manual-publishing app, and contributions of any kind are welcome — bug reports, feature ideas, docs, and code.

## Reporting bugs

Found a problem? Please open a [bug report](https://github.com/mitbol22/lazycreator/issues/new?template=bug_report.yml).

A good bug report includes:

- Your **operating system** and LazyCreator **version**.
- A clear description of **what happened** vs. **what you expected**.
- **Steps to reproduce**.
- Any **terminal output** or errors (with personal data removed).

> You can also use the **Give feedback** link inside the app.

## Suggesting features

Have an idea? Open a [feature request](https://github.com/mitbol22/lazycreator/issues/new?template=feature_request.yml), or start a [discussion](https://github.com/mitbol22/lazycreator/discussions) to talk it through first.

## Development setup

```bash
git clone https://github.com/mitbol22/lazycreator.git
cd lazycreator
bun install
cd web && bun install && cd ..
bun run db:migrate
bun run db:seed
bun run build:web
```

Run it in development:

```bash
bun run dev              # backend with hot reload (:3000)
cd web && bun run dev    # frontend dev server (:5173, proxies /api)
```

Before submitting a pull request:

```bash
bun test          # run the test suite
bun run typecheck # type-check the backend
```

## Project layout

- `src/` — the Bun backend (Hono API, SQLite via Drizzle, media storage, scheduler).
- `web/` — the Svelte 5 frontend.
- `docs/` — documentation.
- `tests/` — API tests (run against an isolated temp database).

## Code style

- TypeScript throughout; keep the backend `bun run typecheck` clean.
- Follow the existing structure and naming conventions.
- Keep the UI on the existing theme (Tailwind tokens in `web/src/app.css`).

## License

By contributing, you agree that your contributions will be licensed under the [MIT License](LICENSE).
