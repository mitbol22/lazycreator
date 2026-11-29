# LazyCreator — Project Brief

**Create once. Publish everywhere.**

LazyCreator is a **local-first** web application for drafting, previewing, scheduling, and publishing social media posts across Instagram, Threads, Facebook, TikTok, and X.

## What it is

- A web app that runs **entirely on the user's computer**, accessed through the browser at `http://127.0.0.1:3000`.
- The user's computer is the server, the browser is the interface.
- All data — drafts, media, captions, schedules, and publishing history — stays on the user's machine.

## Core principles

1. **Your computer is the server.** There is no LazyCreator cloud, no central database, and no mandatory account.
2. **Manual publishing.** The app prepares everything (media, captions, links) and lets the user finish each post on the platform, then records the result. It never uses browser automation or unofficial APIs.
3. **No stored credentials.** Because publishing is manual, there are no OAuth tokens, no API keys, and no secret storage. The browser's own logged-in session does the actual posting.

## What it is not

- **Not a scheduler that auto-posts.** Scheduling is a *reminder* system: a scheduled post becomes "due" at its time and waits for the user to publish it manually.
- **Not a cloud service.** Nothing is uploaded to a LazyCreator server, ever.
- **Not an account-based multi-user app.** Single user, single machine.

## Audience

Creators and small teams who want one place to prepare and track cross-platform posts without handing their content or logins to a third-party service.

## Platform support

| Platform | Caption limit | Notes |
|---|---|---|
| Instagram | 2,200 | Manual publish |
| Threads | 500 | Manual publish |
| Facebook | 63,206 | Manual publish |
| TikTok | 2,200 | Manual publish |
| X (Twitter) | 280 | Manual publish |
