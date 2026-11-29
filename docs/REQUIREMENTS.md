# LazyCreator — Requirements

## Functional requirements

### Content Library
- List all posts, newest first.
- Filter/search by title or caption text.
- Preview a post (caption, media, platforms, schedule).
- Delete a post (removes its media files from disk).

### Composer
- Create a new post with an optional internal title and an original caption.
- Upload one or more image/video files (drag-and-drop or file picker).
- Select any combination of the five platforms.
- Write a platform-specific caption for each selected platform (defaults to the original caption).
- Show a live character counter per platform against its limit.
- Preview how the post will look on each selected platform.
- Save as a draft, or save and schedule.

### Editing
- Reopen any existing post in the Composer.
- Edit title, caption, platforms, per-platform captions.
- Add or remove media (removed files are deleted from disk on save).
- Change or clear the schedule.

### Manual publishing
- Open a "Publish" view for any post.
- For each selected platform: copy the caption, download the media, open the platform's site.
- Mark each platform as published or failed.
- When all platforms are resolved, the post is marked published.
- Every result is recorded in the publishing history.

### Scheduling (reminders)
- Schedule a post for a future date/time.
- Cancel a schedule.
- When the scheduled time passes, the post becomes "missed" (a due reminder) — it is **not** auto-published.
- Missed schedules are recovered on app start and marked for review.

### History
- Show every publishing attempt and its result, newest first.
- Link out to the published post where an external URL was recorded.

## Non-functional requirements

- **Local-first:** all data and media stored on the user's machine; no network dependency for core features.
- **Privacy:** no account, no cloud, no telemetry.
- **Security:** server binds to `127.0.0.1` only; no secrets are stored; media is never auto-uploaded.
- **Responsive:** usable on desktop and phone.
- **Targets:** Windows and macOS.

## Out of scope (explicitly)

- Automatic publishing via platform APIs (OAuth).
- AI caption generation or editing.
- A visual workflow editor.
- Multi-user support or a cloud backend.
