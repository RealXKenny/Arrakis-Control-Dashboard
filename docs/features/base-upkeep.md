# Base upkeep (N021–N030)

`/upkeep` (Assets → Holdings → Base upkeep) gathers solo base-care tools for the bases your linked character can currently inspect. No game guild is required. Every plan is private to your dashboard account and current linked pawn/controller pair, and nothing on the page performs, schedules or confirms a game action.

## Sections

| Section    | Items            | What it does                                                                                                                                                                                                                                                                                                                    |
| ---------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Care inbox | N021, N022, N023 | Combines water alerts, generator-runtime reminders, due inspections and due personal reminders for up to 20 bases in your current authorised profile. Unknown water or generator readings are listed as unknown, never as healthy.                                                                                              |
| Care inbox | N028             | Observed water-level chart per base. Samples are kept only when you open the page (at most one per base every ten minutes, seven days shown, 1,008 kept, 14-day expiry). Gaps over two hours are shaded, unknown readings marked, refills excluded from usage, and usage/threshold projections labelled as uncertain estimates. |
| Base plans | N022, N023, N026 | Per-base water alert (default 10%), generator reminder hours (default 24h) and inspection cadence. The inspection checklist covers water, power, supplies and manually checked access by default; you can add custom checks. Recording an inspection stores your results and notes with a server timestamp (last 10 kept).      |
| Base plans | N025             | Up to 12 stockpile minimums per base. **Check stockpile** reads only that base's containers your character can open and compares exact BigInt totals. Incomplete coverage can prove a target is met but never reports a shortfall; it shows **unknown** instead.                                                                |
| Base plans | N024             | Private aliases and zones (Building, Medical, Fuel, Expedition, Water, Crafting, Other) for containers you can currently open. Contents are not read and nothing is renamed in game.                                                                                                                                            |
| Reminders  | N027             | Up to 40 recurring reminders (1–365 days), optionally tied to a base. **Mark done** records the time only (last 20 kept).                                                                                                                                                                                                       |
| Blueprints | N029             | Up to 24 private revisions of your own layouts. The uploaded layout JSON is validated server-side and reduced to counts, dimensions and a 200-point footprint sample; the file itself is not stored. Revisions can be compared side by side with per-type count changes.                                                        |
| Relocation | N030             | Up to 5 plans linking a source base, destination notes, packing list (with finder links), cargo trips (with vehicle links) and remaining tasks.                                                                                                                                                                                 |

## Readings and limits

- Water and storage come from the same portal profile as Holdings (15-second shared cache per member). Generator reminders use only a reported runtime field; the portal gauge's zero default is not treated as evidence. Run-out times are estimates assuming constant consumption.
- Base-specific plans can be saved only for bases in your current authorised profile. Container labels require a fresh check that your canonical character can open that container. Plans for bases that later disappear stay private and unused until access returns, and can be removed.
- Stockpile checks share the item finder's six-searches-per-member-per-minute budget and its source, container and stack bounds. Item rows are never returned; only totals and coverage.
- Plans live in one Redis record (256 KiB) per account and linked character with UUID compare-and-set, server-owned timestamps and 90-day inactivity expiry. Stale tabs must reload; unconfirmed saves are never retried automatically.
- Automatic checks (`server/watch.ts`, worker `upkeep-watch`, every 2 minutes, at most 4 members per run): signed-in members are enrolled from the root layout (at most once an hour) and when they open Upkeep; members who have not signed in for 30 days are dropped. Each member's bases are re-read about every 30 minutes with only the bases route plus each base's water and inventory (not the full profile), kept as a 2-day snapshot per account, and added to the water history. `/api/v2/upkeep/overview` answers from a snapshot of the same character that is at most 35 minutes old; `?live=1` (Refresh readings) reads now.
- Low-upkeep DMs: after each automatic check, water at or below the member's water alert and generator runtime at or below their generator alert queue one `upkeep-low` item (and one more when it turns urgent) in the bot's `/api/v1/bot/reminders` feed with structured values (`upkeep.resource`, `urgent`, `base`, `percent`, `runsOutAt`); the bot writes the DM in the server's language and claims each id once. The per-base state resets only after a recovered reading (unknown readings keep it), so a drop alerts once. Queued items expire after 6 hours. Members turn DMs on or off with `POST /api/v2/upkeep/alerts` (`{ "dmAlerts": boolean }`), default on.
- Upkeep requests allow 30 per member per minute (10 for container listing and blueprint uploads). Mutations are same-origin JSON, 16 KiB (2 MiB plus metadata for blueprint uploads).

## API

| Route                               | Method     | Purpose                                                                      |
| ----------------------------------- | ---------- | ---------------------------------------------------------------------------- |
| `/api/v2/upkeep`                    | GET / POST | Read the private plan record / apply one typed action with a revision.       |
| `/api/v2/upkeep/overview`           | GET        | Latest readings (automatic or `?live=1`), care inbox, water samples, record. |
| `/api/v2/upkeep/alerts`             | POST       | Turn low-upkeep Discord DMs on or off.                                       |
| `/api/v2/upkeep/stockpile?base=ID`  | GET        | Compare one base's saved minimums with current authorised observations.      |
| `/api/v2/upkeep/containers?base=ID` | GET        | List containers the linked character can open (names and IDs only).          |
| `/api/v2/upkeep/blueprints`         | POST       | Add a blueprint revision summary from an uploaded layout.                    |

All routes require a session and a fresh adapter link, return `no-store` JSON and derive the owner only from the session.

## Bot `/base`

`GET /api/v1/bot/bases?userId=&guildId=&username=&roles=` (Bearer `BOT_API_TOKEN`, 60 a minute overall and 4 a minute per member) answers the bot's `/base` for the member who ran it: the character comes from a fresh Discord adapter link check, the reading is the background check's snapshot when it is current (same character, at most 35 minutes old) and otherwise a fresh bases read that becomes the snapshot. It returns base names, owned or shared, water percent, the estimated water empty and alert times from the observed water history, and the generator run-out time; never base ids, coordinates or contents.
