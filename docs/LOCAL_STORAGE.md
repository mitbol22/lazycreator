# LazyCreator — Local Storage

All application data lives in a dedicated data directory, **separate from the source code**.

## Location

| OS | Default path |
|---|---|
| macOS | `~/Library/Application Support/LazyCreator` |
| Windows | `%APPDATA%\LazyCreator` |

Override with the `LAZYCREATOR_DATA_DIR` environment variable.

## Layout

```
<data-dir>/
├── database/
│   └── lazycreator.db       # SQLite database (WAL mode)
├── media/
│   ├── images/              # uploaded images
│   ├── videos/              # uploaded videos
│   └── thumbnails/          # reserved
├── exports/                 # reserved for future exports
├── logs/                    # reserved
└── backups/                 # reserved for user backups
```

## Key rules

- **Media files live on disk**; the database stores only a relative `local_path` (e.g. `images/<uuid>.jpg`) and metadata.
- Files are named with a UUID + original extension, so collisions are impossible.
- Deleting a media record (or its parent post) also deletes the file from disk.
- No media is ever uploaded to external storage automatically.

## Backup & restore

Because everything is files, backup = copy the data directory. Restore = copy it back. No separate database server to manage.

> Note: stop the app before copying the directory to avoid capturing a half-written SQLite WAL.
