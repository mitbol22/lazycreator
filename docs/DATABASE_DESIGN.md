# LazyCreator — Database Design

SQLite database via `bun:sqlite` + Drizzle ORM. File: `<data-dir>/database/lazycreator.db`.

Migrations are generated with `drizzle-kit` into `drizzle/` and applied with `bun run db:migrate`.

## Tables

### `platforms`
Supported social platforms (seeded).

| Column | Type | Notes |
|---|---|---|
| `id` | text (PK) | `instagram`, `threads`, `facebook`, `tiktok`, `x` |
| `name` | text | Display name |
| `supports_auto_publish` | boolean | Vestigial — unused (manual-only) |
| `enabled` | boolean | Whether the platform is selectable |

### `posts`
A post: original caption + overall status.

| Column | Type | Notes |
|---|---|---|
| `id` | integer (PK, autoincrement) | |
| `title` | text (nullable) | Optional internal title |
| `original_caption` | text | Default caption |
| `status` | text | `draft` · `ready` · `scheduled` · `published` · `failed` · `archived` |
| `created_at_ms` | integer | Epoch ms |
| `updated_at_ms` | integer | Epoch ms |

### `media`
Media files attached to a post. The file lives on disk; this stores metadata + path.

| Column | Type | Notes |
|---|---|---|
| `id` | integer (PK) | |
| `post_id` | integer (FK → posts, cascade) | |
| `kind` | text | `image` · `video` |
| `original_name` | text | |
| `local_path` | text | Relative to media root, e.g. `images/<uuid>.jpg` |
| `mime_type` | text | |
| `size_bytes` | integer | |
| `width` / `height` | integer (nullable) | |
| `duration_ms` | integer (nullable) | |
| `created_at_ms` | integer | |

### `captions`
Per-platform caption variants.

| Column | Type | Notes |
|---|---|---|
| `id` | integer (PK) | |
| `post_id` | integer (FK → posts, cascade) | |
| `platform_id` | text (FK → platforms) | |
| `text` | text | |

### `post_platforms`
Which platforms a post targets, and per-platform status.

| Column | Type | Notes |
|---|---|---|
| `id` | integer (PK) | |
| `post_id` | integer (FK → posts, cascade) | |
| `platform_id` | text (FK → platforms) | |
| `status` | text | `pending` · `ready` · `published` · `failed` · `manual` |
| `created_at_ms` | integer | |

### `scheduled_posts`
Scheduling (reminders).

| Column | Type | Notes |
|---|---|---|
| `id` | integer (PK) | |
| `post_id` | integer (FK → posts, cascade) | |
| `scheduled_at_ms` | integer | Epoch ms |
| `timezone` | text | `local` (stored as absolute epoch) |
| `status` | text | `pending` · `processing` · `published` · `missed` · `cancelled` · `failed` |
| `created_at_ms` | integer | |

### `publishing_history`
Immutable log of publishing attempts and results.

| Column | Type | Notes |
|---|---|---|
| `id` | integer (PK) | |
| `post_id` | integer (FK → posts, cascade) | |
| `platform_id` | text (FK → platforms) | |
| `attempt` | text | `manual` · `automatic` (automatic unused) |
| `result` | text | `success` · `failure` · `skipped` · `recorded` |
| `message` | text (nullable) | |
| `external_id` | text (nullable) | Platform post URL/id |
| `created_at_ms` | integer | |

## Relationships

```
posts 1 ──── * media
posts 1 ──── * captions        (→ platforms)
posts 1 ──── * post_platforms  (→ platforms)
posts 1 ──── * scheduled_posts
posts 1 ──── * publishing_history (→ platforms)
```

Deleting a post cascades to all child rows. Media **files** are deleted separately by the media route before the row is removed.
