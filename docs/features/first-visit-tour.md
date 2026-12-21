# First-visit tour

## Purpose

A short guided walk through the dashboard's main areas (roadmap issue #121, January 2027). It opens by itself the first time a
signed-in member loads a page after the feature ships, and it can be skipped and replayed at any time.

## What members see

The tour is a dialog with 15 steps. On desktop (1280 px and wider) most steps draw a highlighted ring around the matching
sidebar link or top bar button and place the card beside it; on phones, or when a page is hidden by permissions or a feature
switch, the step is shown in the middle of the screen instead.

| Step                        | Highlights                        | Covers                                                                |
| --------------------------- | --------------------------------- | --------------------------------------------------------------------- |
| Welcome                     | nothing                           | How to move through the tour, skip it and replay it                   |
| Portal                      | Portal                            | Home page, character summary, quick actions, widgets                  |
| Your character              | Profile                           | Linking the in-game character; profile, achievements, personal tasks  |
| Bases, storage and vehicles | Base Info (or Fleet)              | Holdings, upkeep, storage search, base backups, vehicles, expeditions |
| Bank                        | Bank                              | Player bank, trades, auction house                                    |
| Live map                    | Live map                          | Live maps, layers, saved layer sets, finding guild-mates              |
| Market and Base Marketplace | Market (or Base Marketplace)      | Item prices, market planner, buying and selling bases                 |
| Guilds                      | Guilds                            | Guild directory, applications and running a guild                     |
| Chat and community          | Chat & help (or Events & seasons) | Game chat, player assistance, reports, events, seasons, calendar      |
| Leaderboards                | Rankings                          | Solaris, dungeons, PvP, playtime, Hall of Fame                        |
| Server status and news      | News & status (or Server config)  | Service status, restarts, server config, changelog, roadmap           |
| Notifications               | the bell                          | Notifications, preferences, Discord DMs                               |
| Search everything           | the ⌘K button                     | Command palette                                                       |
| Make it yours               | the appearance button             | Themes, colours, language                                             |
| You are all set             | nothing                           | Where to replay the tour                                              |

Steps with a page have an **Open this page** link: the page opens underneath and the tour stays where it was.

Controls: **Next** / **Back** or the Right / Left arrow keys, **Skip tour** or Escape, **Finish** on the last step. Focus moves to
each step's title and Tab stays inside the card. Focus returns to the control that opened the tour when it closes.

**Replay:** account menu → **Take the tour** on desktop, or **Take the tour** in the phone menu. Every text is translated into
all 12 dashboard languages.

## Who gets it automatically

Every signed-in member who has **not** finished or skipped the current tour version, which includes every member who signed up
before the tour existed: there is nothing to backfill, because "not seen" is simply the absence of a record. It never opens
inside the Discord Activity, and it does not interrupt a member who already has another dialog open (command palette,
appearance studio, phone menu).

The dashboard asks once per full page load (`GET /api/v2/tour`); moving between pages inside the dashboard does not ask again.
If that request fails (Redis outage, rate limit, offline), the tour does not open. A missed tour can be started from the menu,
while one that keeps popping up could not be got rid of.

Operators can stop it opening by itself with `FIRST_VISIT_TOUR=off` (default `on`); the menu entry keeps working.

## Storage

| Key                   | Type | Field           | Value                                                       | Expiry |
| --------------------- | ---- | --------------- | ----------------------------------------------------------- | ------ |
| `arrakis:{tour}:seen` | hash | Discord user ID | `{ version, outcome: completed \| skipped, step, at }` JSON | none   |

- No expiry on purpose: a field is under 100 bytes, and expiring it would show the tour again to anyone who stays away a while.
- A damaged or oversized field reads as "seen", for the same reason a failed read opens nothing.
- `TOUR_VERSION` in `src/features/tour/steps.ts` is stored with each record. Raising it shows the tour once more to everyone, for
  example after the main areas are reorganised. The later "What's new" tour (#285) is a separate feature.
- Finishing and skipping overwrite the field (idempotent `HSET`); two tabs finishing at once both store "seen".

## API

| Method | Path           | Body                                          | Answer                            | Limits                                          |
| ------ | -------------- | --------------------------------------------- | --------------------------------- | ----------------------------------------------- |
| GET    | `/api/v2/tour` | none                                          | `{ seen, autoOpen }`              | session, 60 per account per minute              |
| POST   | `/api/v2/tour` | `{ outcome: 'completed' \| 'skipped', step }` | `{ seen: true, autoOpen: false }` | same origin, session, 10 per minute, 256 B JSON |

Both are no-store and act only on the signed-in member's own record; there is no way to read or set anyone else's. No bot
changes are needed.

## Files

- `src/features/tour/steps.ts`: steps, `TOUR_VERSION`, target selectors (browser-safe, zod-free).
- `src/features/tour/components/tour-navigation.tsx`: root-layout entry; decides when the tour opens and hands `onOpenTour` to
  the navigation.
- `src/features/tour/components/tour-dialog.tsx`: the dialog, loaded on demand so it adds nothing to first load.
- `src/features/tour/server/store.ts`, `server/http.ts`, `src/app/api/v2/tour/route.ts`.
- Tests: `tests/unit/tour/`, `tests/api/tour.test.ts`, `tests/integration/redis-tour.test.ts`, `tests/browser/tour.spec.ts`.

To add or reword a step, edit `TOUR_STEPS` and add the new English text to `src/lib/i18n/page-phrases.ts` (German, French) and
every `src/lib/i18n/catalogs/<code>.json`; `tests/unit/tour/steps.test.ts` fails until all languages have it.
