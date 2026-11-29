# LazyCreator — Security

## Model

LazyCreator is a single-user, local-only application. Its security posture is simple by design: **no secrets are stored, and nothing leaves the machine unless the user publishes to a platform.**

## Protections

| Area | Protection |
|---|---|
| Local server | Binds to `127.0.0.1` only — not reachable from other devices |
| Database | Lives inside the user's local data directory |
| Media | Stored locally; never auto-uploaded |
| Credentials | **None stored.** Manual-only publishing means no OAuth tokens or API keys exist |
| API | Requests are local; unknown `/api/*` routes return 404 |
| Logs | No access tokens or sensitive content are logged |

## Privacy boundaries

1. **LazyCreator itself** has no cloud, no account, and no telemetry.
2. **When you publish**, the selected platform receives the content — this is required for publishing and is governed by that platform's policies.

## Notes and future considerations

- The server does not currently require an auth token, since it binds to localhost. If a future version exposes the API beyond localhost, it must add authentication first.
- Scheduled publishing is manual (reminders), so there is no secret storage and no risk of leaking account credentials.
