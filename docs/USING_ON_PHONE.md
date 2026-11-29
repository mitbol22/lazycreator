# Using LazyCreator on your phone

LazyCreator runs on your laptop, but you can use it from your phone too — the laptop is the server, the phone is the screen.

There's no app to install on the phone. You just open a web address in the phone's browser, as long as both devices are on the **same Wi-Fi network**.

---

## Before you start (one-time setup)

If you haven't set up LazyCreator on the laptop yet, do this once first:

```bash
bun install          # install backend dependencies
cd web && bun install && cd ..   # install frontend dependencies
bun run db:migrate   # create the database
bun run db:seed      # add the supported platforms
bun run build:web    # build the interface
```

(Full details in the [README](../README.md).)

---

## Quick start

### 1. Start the app in phone mode

On your **laptop**, open a terminal in the LazyCreator folder and run:

```bash
bun run start:lan
```

You'll see something like:

```
🚀 LazyCreator is running
   Local:  http://127.0.0.1:3000
   Phone:  http://192.168.1.23:3000
   → Connect your phone to the same Wi-Fi and open the URL above.
```

> `start:lan` (vs plain `start`) makes the server reachable from other devices on your network. Plain `start` keeps it laptop-only.

### 2. Connect your phone to the same Wi-Fi

The phone must be on the **same network** as the laptop. If the laptop is on Wi-Fi, put the phone on that same Wi-Fi. (Phone cellular data won't work — it's a different network.)

### 3. Open the URL on your phone

In the phone's browser (Safari, Chrome, etc.), type the `Phone:` URL from step 1, e.g.:

```
http://192.168.1.23:3000
```

That's it. The app now opens on your phone. The phone is just a remote screen — all your data still lives on the laptop.

> **Tip:** you can also see the phone URL anytime on the laptop by opening the **Dashboard** — it shows "Phone access is on" with the address.

---

## Finding the URL later

- **In the terminal** — it's printed every time you start with `start:lan`.
- **In the app** — open the Dashboard; a green banner shows the phone URL.
- **From your OS** — the address is `http://<your-laptop's-IP>:3000`. On macOS find the IP with `ipconfig getifaddr en0`; on Windows with `ipconfig`.

---

## Using each screen on the phone

The layout adapts to the phone: a top bar, your content, and a bottom tab bar.

- **Dashboard** — counts, upcoming schedule, recent posts, and the phone-access banner.
- **Library** — search and browse posts; tap one to preview (media, caption, platforms), then **Edit**, **Publish**, or **Delete**.
- **Composer** — the `+` tab. Add a title, caption, tap to upload media (you can pick from your phone's photos), choose platforms, write per-platform captions (with character limits), and tap **Preview** to see how it looks. Save as draft or schedule.
- **Calendar** — scheduled posts (they're reminders, not auto-posts). When one is due it shows as **missed** — tap **Publish** to finish it.
- **History** — the log of what you've published where.

---

## Troubleshooting

### "This site can't be reached" on the phone
- Make sure both devices are on the **same Wi-Fi** (not cellular, not a guest network).
- Confirm the laptop server is still running and you started with `start:lan` (not `start`).
- The laptop's IP may have changed (see below).

### The IP changed / it worked yesterday but not today
Routers reassign IPs over time. Just restart the app and read the fresh `Phone:` URL from the terminal or Dashboard.

### macOS asks "Allow incoming connections?"
The first time you run `start:lan`, macOS may prompt to allow `bun` to accept network connections. Click **Allow**, or the phone won't be able to connect.

### Phone is on the same Wi-Fi but still can't connect
Some routers enable **client isolation** (devices can't see each other). If so, disable it in the router settings, or use a mobile hotspot from the laptop as the shared network.

### Laptop sleeps → app stops
The app only works while the laptop is awake and the server is running. Plug the laptop in and disable sleep if you want it available all day.

---

## Summary

| Step | Where |
|---|---|
| Run `bun run start:lan` | Laptop terminal |
| Connect phone to same Wi-Fi | Phone |
| Open `http://<laptop-IP>:3000` | Phone browser |
| Find the URL again | Terminal or Dashboard banner |
