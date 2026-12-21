# Offline view of your last Portal visit

When the dashboard is installed as an app (browser menu → **Install app**, or **Add to Home Screen** on a phone), it keeps the last copy of three pages on that device: the **Portal** (`/`), **Holdings** (`/holdings`) and **Base upkeep** (`/upkeep`). Opened without a connection, the app shows those copies with an "Offline" banner that says when the copy was saved. Roadmap issue #115.

## What members see

- **Online:** nothing changes. Pages always load from the server first; a saved copy is never shown while the server answers.
- **Offline, saved page:** the page as it was at the member's last visit, with a banner across the top: "Offline. You are seeing your last visit saved on this device. Last updated _time_ ago. Water, power, server and other readings are from then, not now." **Try again** reloads; the page also reloads by itself as soon as the device reports a connection.
- **Offline, any other page:** a plain "You are offline" page that links to the three saved pages.

Nothing on a saved copy pretends to be current:

- the page's automatic one-minute refresh (`LiveRefresh`) is stopped;
- the site-wide game server outage banner is hidden, because it would be a reading from the saved time;
- buttons and forms still need the server, so they fail like any other request without a connection.

A browser tab never saves pages; only the installed app does.

## How it works

| Part                                               | What it does                                                                                                                                                                                                                                    |
| -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/features/offline/service-worker.ts`           | The worker script served at `/push-sw.js` (the same worker device notifications use, #28). Its fetch handler saves and serves the copies.                                                                                                       |
| `src/features/offline/components/offline-copy.tsx` | Rendered once by the root layout. In the installed app (`display-mode: standalone`, or `navigator.standalone` on iOS) it registers the worker and switches saving on for the signed-in member; on a signed-out page it clears every saved copy. |
| `src/lib/ui/offline-copy.ts`                       | `isOfflineCopy()` and `offlineCopySavedAt()`, read from the `data-offline-copy` attribute that the worker puts on `<html>` of a saved copy.                                                                                                     |

The worker:

1. Does nothing until the installed app sends `enable` with the member's id. A worker registered only for notifications passes every request straight to the network.
2. Loads every page from the network first. A successful (200, not redirected, HTML) load of `/`, `/holdings` or `/upkeep` replaces the saved copy of that page, keeping only the body and its `Content-Type`, `Content-Security-Policy` and security headers (never cookies).
3. Keeps the build files the pages load (`/_next/static/`, content-hashed and never changed) and serves them from the saved copy first, at most 300 of them, oldest out first.
4. When a page load fails, serves the saved copy with `data-offline-copy="<saved time>"` on `<html>` and `Cache-Control: no-store`. The saved `Content-Security-Policy` carries the nonce the page was rendered with, so its scripts still run under the strict policy.
5. Never answers for `/api/` routes, other sites or anything but `GET`.

Cache Storage names: `arrakis-offline-pages-v1`, `arrakis-offline-static-v1` and `arrakis-offline-settings-v1`. A new worker version deletes older `arrakis-offline-*` caches when it activates.

## Privacy and shared devices

Saved pages hold what the member saw (character, bases, upkeep readings), so they are cleared:

- when any signed-out page loads (after **Sign out**, **Sign out everywhere** or an expired session);
- when a page load ends on `/login`;
- when a different member switches saving on in the same app.

Nothing is sent anywhere: the copies stay in the browser's Cache Storage on that device. The Privacy Policy says so. Redis and the server keep nothing new.

## Limits

- Only the three pages above are saved, each as it was at the member's last visit with its default view (query strings are ignored when serving a copy).
- Images loaded from `/api/assets` (avatars, item pictures) are not saved, so they may be missing offline.
- Moving between saved pages while offline reloads each page from the saved copy instead of the app's quick in-page navigation.
- iOS and some browsers clear Cache Storage on their own when the device runs low on space or the app is unused for weeks.
- A browser that blocks service workers (private windows, some enterprise policies) simply needs a connection, as before.

## Tests

- `tests/unit/offline/service-worker.test.ts` runs the real worker script against a fake worker environment: off until enabled, network first, only listed pages, the offline marker and headers, the fallback page, clearing on sign-in pages, `clear` messages and a member change, the build-file limit and old-cache removal.
- `tests/unit/offline/offline-copy.test.ts` covers the marker helpers.
