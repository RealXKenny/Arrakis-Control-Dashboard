# API: server status, maps, market and bot

## Server status

`GET /api/server/status` — public (no session). Returns real counts and nothing else sensitive. Legacy-family rate limits apply (120/min per client).
Source: `src/features/server-status/server/status.ts`.

`GET /api/v2/status/outage` — public (no session), shared V2 read budget, `no-store`. Feeds the site-wide outage banner ([Service monitoring](../features/service-monitoring.md#outage-banner-177)). Answers `{ ok: true, kind, since, lastGoodAt, checkedAt }`: `kind` is `"console"` (the Console cannot be reached), `"game"` (the Console answers but reports the game server down) or `null`; times are epoch milliseconds or `null`. No component names, errors or other details. Ten-second in-process cache.
Source: `src/features/server-status/server/outage-http.ts`.

## Maps

| Method | Route                                 | Auth      | Notes                                                                                                                                                                                                                                                                                          |
| ------ | ------------------------------------- | --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GET    | `/api/v2/map?map=`                    | session   | `HaggaBasin` (default), `DeepDesert`, `Arrakeen`, or `HarkoVillage`; other values 400. The first two return map markers; the latter three return only the verified linked character's position and observation time.                                                                           |
| GET    | `/api/v2/map/realtime?map=`           | session   | Realtime layer; `Cache-Control: private, no-store`                                                                                                                                                                                                                                             |
| GET    | `/api/v2/map/player-live?map=`        | session   | Inferred position for the freshly verified linked character only, or `null` when unavailable or ambiguous; 60 requests per account per minute, no-store.                                                                                                                                       |
| GET    | `/api/v2/map/player-live/stream?map=` | session   | Server-sent `position` events for the linked character only (#33); off (404) unless `CONSOLE_REALTIME_STREAM=true`.                                                                                                                                                                            |
| GET    | `/api/v2/map/players?map=`            | session   | Player finder (#101), live maps only: the viewer, guild-mates sharing their position, or every online player for fresh staff (moderator+). Fields `id`, `name`, `x`, `y`, `self` only; 30 per account per minute, no-store.                                                                    |
| POST   | `/api/v2/map/players/sharing`         | session   | `{ "share": boolean }`, same origin, 256 bytes. Shares the linked character with its freshly verified guild for 12 hours, or stops; 10 per account per minute.                                                                                                                                 |
| GET    | `/api/v2/map/pins?id=`                | session   | Shared map pin (#102): one pin by id (404 when expired or removed), or without `id` the member's own active pins. `mine` marks the viewer's own; the author's id is never returned. 60 per account per minute.                                                                                 |
| POST   | `/api/v2/map/pins`                    | session   | `{ map, x, y, zoom, note }`, same origin, 4 KiB. Drops a pin for seven days (20 active, 10 per hour per account).                                                                                                                                                                              |
| DELETE | `/api/v2/map/pins?id=`                | session   | Removes a pin, author only (403 otherwise), same origin.                                                                                                                                                                                                                                       |
| GET    | `/api/v2/map/places?map=`             | session   | Named places (#202) of one live map the reader may see (staff-only places only for fresh moderator+), plus `canEdit`. 30 per account per minute.                                                                                                                                               |
| POST   | `/api/v2/map/places`                  | moderator | `{ action: create \| update \| remove, ... }`, same origin, 2 KiB, 30 per minute. Updates and removals carry the revision they started from (409 when stale). Audited as `map.place_*`.                                                                                                        |
| GET    | `/api/v2/map/territory?map=`          | session   | Guild territory (#164), `HaggaBasin` or `DeepDesert` (other values 400): `{ map, areas: [{ area, holder: { id, name } \| null }], observedAt, partial }`. One shared reading refreshed at most every 30 minutes; 20 per account per minute; 503 when no reading is available.                  |
| GET    | `/api/v2/map/spice-history?cycle=`    | session   | Deep Desert spice history (#123): `{ cycles: [{ id, endsAt, current }], cycle }`, newest first; with `cycle=<id>` (12 to 14 digits, else 400) that cycle by sector (`fields`, `large`, `sectors`, `lastRecordedAt`), or `null` when it is no longer kept. 30 per account per minute, no-store. |
| GET    | `/api/v2/map/heatmap?map=`            | session   | Resource heatmap (#122), live maps only (other values 400): `{ heatmap: { map, cellSize, days, samples, from, to, types: { <type>: [[cx, cy, seen]] } } }` for `spice_active`, `flour_sand`, `ore`, `scrap`, `flora`; a cell's share is `seen / samples`. 20 per account per minute, no-store. |
| GET    | `/api/map`, `/api/map/realtime`       | session   | Legacy equivalents                                                                                                                                                                                                                                                                             |
| GET    | `/api/portal/world?map=`              | session   | Briefing for the portal                                                                                                                                                                                                                                                                        |

## Market

`GET /api/market` (items), `/api/market/listings`, `/api/market/config` — session required; the Console exchange routes are called with the
member key. Prices keep full precision; seller IDs never reach the browser.

## Changelog

`GET /api/changelog` — public release notes parsed from `CHANGELOG.md`.

## Release updates

All three webhooks below (#119): 20 (GitHub, Ko-fi) or 10 (Dune Docker) requests per address per minute; five refused
requests from one address within ten minutes block it on that webhook for 15 minutes (`429` with `Retry-After`, checked
before the body is read), and staff get one alert per incident. See
[incoming webhook limits](../security/webhook-limits.md).

`POST /api/v2/updates/github` — the GitHub **Releases** webhook. Off (404) until `UPDATE_WEBHOOK_SECRET` is set; a
delivery without a valid `X-Hub-Signature-256` gets 401, a body over 2 MB gets 413. Only published, non-draft releases
of the bot and dashboard repositories with a `vX.Y.Z` tag are recorded; anything else answers 202 and is ignored.

`POST /api/v2/updates/dune-docker` — the RedBlink Console (Dune Docker) **Generic JSON** webhook. Off (404) until
`DUNE_WEBHOOK_SECRET` is set; a delivery without a valid `X-DuneDocker-Signature` (`sha256=` HMAC of the raw body) or with
a `sentAt` more than 10 minutes off gets 401. `test` answers 200; `gameUpdate` and `consoleUpdate` sign in to the Console
with `DUNE_ADMIN_PASSWORD` and start `POST /api/updates/apply-game` or `/api/updates/apply-stack` once per delivery
`id` (200 with `taskId`; 502 when the Console refused, so its retry can try again). `DUNE_AUTO_UPDATE` chooses which
kinds install; every other event answers 202 and is ignored.

`POST /api/v2/support/kofi` — the Ko-fi payment webhook (Ko-fi: More > API > Webhooks). Off (404) until
`KOFI_VERIFICATION_TOKEN` is set. Ko-fi posts `application/x-www-form-urlencoded` with a `data` field holding the payment
as JSON; anything else gets 415, a body over 64 KB gets 413, and a missing or wrong `verification_token` (compared in
constant time) gets 401. `Donation`/`Tip`, `Subscription`, `Commission` and `Shop Order` payments are kept once per
`message_id` (`{ ok: true, duplicate }`, 200 also for a retry); other types answer `{ ok: true, ignored: true }` so Ko-fi
stops retrying. Only the amount, currency, type, membership tier and, for public payments, the supporter's name, message
and Discord id are kept (400 days); never the email, shipping address or Ko-fi transaction id. Ko-fi's "Send a test"
payments are kept marked `test`. 60 deliveries per address per minute.

`GET /api/v2/updates/signal` — public and read-only:
`{ "schemaVersion": 1, "releases": { "RealXKenny/Arrakis-Control-Bot": { "version", "prerelease", "publishedAt" } } }`.
The update supervisors read it as a hint to check GitHub right away; see
[instant updates](../deployment/automatic-updates.md#instant-updates).

## Assets

`GET`/`HEAD /api/assets/[...path]` — read-only, allowlisted paths under `src/assets` (terrain bundles at `/api/assets/terrain/*`); `/items/*`,
`/maps/*` and `/favicon.ico` rewrite to it.

## Bot world summary

`GET /api/v1/bot/world[?map=<name>]` — for **your own bot**; a versioned, read-only, sanitized world summary.

|             |                                                                                                         |
| ----------- | ------------------------------------------------------------------------------------------------------- |
| Auth        | `Authorization: Bearer <BOT_API_TOKEN>` (token length 32 to 256; header ≤ 263 characters)               |
| Disabled    | 503 `BOT_API_DISABLED` when `BOT_API_TOKEN` is unset                                                    |
| Wrong token | 401 with `WWW-Authenticate: Bearer realm="arrakis-bot"`                                                 |
| Limit       | 60 per minute shared; 429 `RATE_LIMITED` + `Retry-After`; 503 `RATE_LIMIT_UNAVAILABLE` if Redis is down |
| Query       | At most one `map` parameter (else 400)                                                                  |

```bash
curl -sS -H "Authorization: Bearer $BOT_API_TOKEN" "https://dashboard.example.com/api/v1/bot/world?map=HaggaBasin"
```

`GET /api/v1/bot/weekly-leaderboards` (same token, 30 per minute, no parameters) serves the weekly Solaris and dungeon runs races for the bot's `/leaderboard`: this week's top ten and last week's winners with each prize's payment status, character names only. Since 2.0.43 it also has `economy`: last week's bank and bounty totals for the bot's weekly recap (`last.id`, `last.bank` with Solari deposit and withdrawal counts, totals and largest single amounts, `last.bounties` with bounties paid, their total and the largest), no names, or `null` while `BANK_ENABLED` is off. See [Player bank](../features/bank.md#weekly-totals-for-discord).

`GET /api/v1/bot/market-history?userId=&q=&grade=` (same token, 60 per minute plus six per member) serves the bot's `/market history`: the best market match for `q` (2–100 characters, optional `grade` 0–99), its current lowest ask, the lowest observed ask per hour over the last five days and a summary, with a market planner link. `status` is `ok`, `not-found`, `unavailable` or `limited`. Names, grades, prices and stock only; see [market planner](../features/market-planner.md#price-history-in-discord).

`GET /api/v1/bot/hall-of-fame` (same token, 30 per minute, no parameters) serves the hall of fame for the bot's `/leaderboard halloffame`: the top three of each closed weekly Solaris race and dungeon runs race from the last eight weeks (newest first, weeks without winners left out) and the five characters with the most weekly wins per race, character names only.

`POST /api/v1/bot/base-backups` (same token, 60 per minute; the upload is read only after the token passed, at most 64 MiB) imports a base download or base backup that a member uploaded on the bot's **Import Base** panel into that member's own linked character, exactly like the website's Base Backups page (see `docs/features/base-backups.md`). Body: `{ userId, guildId, username, roles, requestId, file }` (`requestId` a UUID, `file` the parsed JSON object). Answers `{ ok, apiVersion: "1", status: "ok", record: { status, name, message }, warnings, stats: { pieces, placeables, entries }, url }`, where `record.status` is `imported`, `failed` (the Console refused it; nothing was added) or `unconfirmed`; refusals are `{ status: "refused", code, error }` (`NOT_LINKED`, `PLAYER_UNAVAILABLE`, `MISSING_TEMPLATES` with `missing: { placeables, pieces }`, `INVALID_FILE`, `INVALID_BACKUP`, `BACKUP_TOO_LARGE`, `PAYLOAD_TOO_LARGE`, `DAILY_LIMIT`, `RATE_LIMITED`, `RESTRICTED`, `WRONG_GUILD`).

`GET /api/v1/bot/donations` (same token, 30 per minute, no parameters) serves the Ko-fi payments kept in the last two days for the bot's thank-you posts: `{ ok, apiVersion: "1", generatedAt, windowSeconds, donations, month }`. Each donation is `{ id, receivedAt, kind, amount, currency, public, name, message, tier, firstPayment, discordUserId, test }`, oldest first, at most 50; `kind` is `tip`, `subscription`, `commission` or `shop`, `amount` is decimal text such as `"5.00"`, and a private payment (`public: false`) has `name`, `message` and `discordUserId` set to `null`. `month` is `{ since, count, totals: [{ currency, amount }] }` for the current UTC month, without `test` payments.

`GET /api/v1/bot/market-report` (same token, 30 per minute, no parameters) serves the bot's daily market report (#124): `{ ok, apiVersion: "1", generatedAt, checked, up, down, url }`, with up to five moves each way as `{ name, grade, from, to, changePercent }`. It compares the observed lowest asks of the last 24 hours across the 200 most listed items with at least three listings, is computed at most every half hour, and answers 503 `unavailable` when the market or Redis cannot be read. Example: `tests/fixtures/bot-api/market-report.json`.

`GET /api/v1/bot/guild-wars-report` (same token, 30 per minute, no parameters) serves the bot's weekly guild wars post (#119): `{ ok, apiVersion: "1", generatedAt, week, url }`. `week` is last week's result as `{ id, winners, rivalries }`, with up to three winners as `{ place, guild, kills, deaths }` and up to three rivalries as `{ guilds, kills }`, or null until that week has been closed. It answers 503 `unavailable` when Redis cannot be read. Example: `tests/fixtures/bot-api/guild-wars-report.json`.

`GET /api/v1/bot/bounty-claims` (same token, 30 per minute, no parameters) serves the bounties paid out in the last 24 hours for the bot's "bounty claimed" posts (#73): `{ ok, apiVersion: "1", generatedAt, windowSeconds, claims, url }`, each claim `{ id, targetName, hunterName, amount, claimedAt }` with character names only (the poster is never sent). Without Redis it answers 503 `{ status: "unavailable" }`. Example: `tests/fixtures/bot-api/bounty-claims.json`.

`POST /api/v1/bot/guild-overview` (same token, 60 per minute, `DISCORD_GUILD_ID` only) serves the bot's `/guild` (#69): the member's guild (name, faction, roster size), online guildmates (count and up to 10 names), the guild bank balance while the bank is open, the next three scheduled operations and this week's guild wars rank. Guild-private details are only returned after the live roster confirms membership; refusals `NOT_LINKED` (409), `WRONG_GUILD`, `RESTRICTED` (403). See `docs/features/guilds.md`.

`POST /api/v1/bot/market-watch` (same token, 240 per minute, `DISCORD_GUILD_ID` only) serves the bot's `/market-watch` (#74): `search` suggests exchange items for autocomplete, `list` shows the member's market planner watches, `add` watches an item (exact template ID or name, at least one threshold) and `remove` drops one by ID. It edits the same planner record as `/market/planner`, with the planner's revision check and one retry on a conflict. Refusals `NOT_FOUND` (404), `NO_THRESHOLD`/`INVALID_THRESHOLD` (400), `WATCH_LIMIT`/`PLANNER_CONFLICT` (409), `WRONG_GUILD`, `RESTRICTED` (403). See [market planner](../features/market-planner.md#watchlist-from-discord-market-watch-74). Example: `tests/fixtures/bot-api/market-watch.json`.

`POST /api/v1/bot/streaks` (same token, 240 per minute, `DISCORD_GUILD_ID` only) serves the bot's `/daily` (#72): `view` returns the member's daily login streak, the running streak day and the reward ladder; `collect` credits their uncollected streak rewards to the player bank with the website's claim markers. See [Daily login streaks](../features/login-streaks.md#from-discord-daily-72). Example: `tests/fixtures/bot-api/streaks.json`.

`GET /api/v1/bot/rules` (same token, 30 per minute, no parameters) serves the community rule book for the bot's rules post: `{ ok, apiVersion: "1", ruleBook, notice }`. `ruleBook` is `null` until an administrator saves the first version on `/admin/rules`, otherwise `{ revision, updatedAt, introduction, sections: [{ title, emoji, summary, rules }], enforcement: { steps: [{ label, detail }], zeroTolerance, warningExpiryDays }, closing }`. `notice` is `null` or the newest change notice `{ revision, summary, changes, createdAt }`. See [rule book](../features/rule-book.md).

`GET /api/v1/bot/spice` (same token, 30 per minute, no parameters) serves the Deep Desert's active spice fields for the bot's spice pings: `{ ok, apiVersion: "1", observedAt, map: "DeepDesert", spice }`, where `spice` is `{ count, sectors, fields: [{ id, sector, size }] }` or `null` when the Console reports no active fields (it does not tell none from unsupported). `id` is the game's field id, `sector` is `A1`–`I9` or `null`, `size` is `large`, `medium`, `small` or `null`. It comes from the same 30-second world reading as the portal; no coordinates, partitions or player data.

`GET /api/v1/bot/population` (same token, 30 per minute, no parameters, #90) serves the bot's `/server status` player chart: `{ ok, apiVersion: "1", generatedAt, population }`. `population` is `{ hours: [{ at, average, peak, samples }], busiest: [{ hour, average }], latest: { at, online } | null, samples }` from the once-a-minute online-player samples the portal's activity view keeps for seven days, or `null` when that history cannot be read. `hours` lists only the hours of the last seven days (the hour's UTC start) that have at least one sample, oldest first; an hour without samples is left out, never sent as zero. `busiest` is the three busiest hours of the day (0–23, UTC) by the average of their hourly averages; equal averages go to the earlier hour. Counts only, no player data.

`GET /api/v1/bot/factions` (same token, 30 per minute, no parameters) serves the Atreides vs Harkonnen split for the bot's `/factions`: how many characters lean Atreides, Harkonnen or neither (`unaligned`), plus `unknown` for characters whose faction reading failed. The Console's player directory does not carry allegiance, so each character counts for the House it has more reputation with (`GET /api/players/{id}/factions`); no reputation or a tie is neutral. One crawl serves everyone, refreshed at most every 15 minutes. Counts only, never names or ids. The portal's Landsraad panel shows the same split as one bar.

`GET /api/v1/bot/server-config` (same token, 30 per minute, no parameters) serves the server's live settings for the bot's server info panel: the same reading as the Server config page (`/server-config`), read from the RedBlink Console's settings editor and refreshed at most every two minutes. `server` and `gameplay` list the `UserEngine.ini` and `UserGame.ini` settings (`id`, `label`, `category`, `value`, `defaultValue`, `changed`; `null` when that part could not be read), and `clientGame` / `clientEngine` are the `Game.ini` / `Engine.ini` lines players need, as the Console generates them. Passwords, tokens, keys, webhooks, addresses and ports are removed before anything is cached. 503 `SERVER_CONFIG_UNAVAILABLE` when the Console can't be read.

`GET /api/v1/bot/staff-roles` (same token, 10 per minute, no parameters) serves the Discord role IDs behind each staff tier for the bot's startup [staff role check](../administration/staff-roles.md): `tiers.owner`, `tiers.administrator` and `tiers.moderator` from `OWNER_DISCORD_ROLE_IDS`, `ADMINISTRATOR_DISCORD_ROLE_IDS` and `MODERATOR_DISCORD_ROLE_IDS` (an empty list when unset). Role IDs only: owner user IDs and dashboard grants are never sent. Answers `{ "ok": true, "apiVersion": "1", "tiers": { ... } }`.

`POST /api/v1/bot/control` (same token, 60 per minute) is the bot's switch check every 15 seconds for the portal's [Discord bot page](../features/bot-control.md). The JSON body has exactly `version`, `appliedRevision` and `modules` (at most 40 `{ id, configured, running }`); anything else is a 400. Answers `{ ok, apiVersion: "1", revision, updatedAt, paused, settings: { revision, values }, actions }` with the module ids staff paused, the channel/role overrides and (only when the report sets `takesActions`) up to five jobs, each handed out once; or 503 `CONTROL_UNAVAILABLE` when Redis is down (the bot keeps its last switches). Since bot 2.0.31 the body may also carry `takesActions`, `results` (at most 20 `{ id, ok, message }` job outcomes) and `settings` (`{ appliedRevision, savedRevision }`).

`POST /api/v1/bot/guild` (same token, 6 per minute, 256 KB) is the bot's server directory for the Bot page's pickers, sent from shard 0 about every five minutes: `guildId`, at most 500 `channels` `{ id, name, type, parentId, position }`, 250 `roles` `{ id, name, color, position, managed, elevated }`, 40 panel labels and 150 `settings` `{ key, kind, group, label, value }` (keys must end in `_CHANNEL_ID`, `_ROLE_ID` or `_CATEGORY_ID`). Stored in Redis for 7 days; answers `{ ok, apiVersion: "1" }`, 400 for anything else.

`POST /api/v1/bot/heartbeat` (same token, 12 per minute) is the bot's once-a-minute check-in for the [Service status](../features/dashboard.md#service-status) board. The JSON body has exactly `version`, `intervalSeconds` (10–3600), `startedAt`, `gateway` (`ready`, `pingMs`), `database` (`configured`, `healthy`), `chatBridge` and `music` (`configured`, `connected`), and optional `eventLoopP99Ms` and `memoryMb`; anything else is a 400. Health flags and numbers only, never names, ids or messages. Answers `{ "ok": true, "apiVersion": "1" }`.

`POST /api/v1/bot/stats` (same token, 6 per minute, 8 KB) carries the bot's counts for the staff dashboards, sent every 5 minutes by bot 2.0.24 or newer: `version`, `collectedAt` and the sections `members` (`total`, `online`), `tickets` (`open`, `unclaimed`, `opened24h`, `opened7d`, `closed7d`, `medianCloseHours7d`, 14 `openedPerDay` counts oldest first, up to 8 `byCategory` `{label, value}` over 30 days), `suggestions`, `giveaways`, `honeypot`, `applications`, `reminders`, `levels`, `messages` (with 14 `perDay` counts) and `voiceRooms`; a section is `null` when that bot feature is off. Counts only, never names, ids, channels or message text. Unknown keys are dropped, bad numbers are a 400. The latest reading is kept in Redis for 7 days. Answers `{ "ok": true, "apiVersion": "1" }`.

`GET /changelog/feed.xml` (public, cached ten minutes) is an RSS 2.0 feed of the 20 newest dashboard releases; `?project=bot` gives the bot's. `GET /api/v2/casino/transfers/readiness` (signed in, 20 per minute) tells the wallet's transfer form whether the member's character is linked and logged out and how much Solaris it carries; it never moves anything.

The token is distinct from the Discord bot token, the Console credentials and the adapter token. There is no browser impersonation.
Rotate by replacing it on both services and restarting the dashboard.

## Bot reminders feed

`GET /api/v1/bot/reminders` — the Discord reminders that are due now (see [Discord reminders](../features/guilds.md#discord-reminders)). Same auth and errors as the world summary; 30 per minute shared; no query parameters (else 400).

```json
{
  "ok": true,
  "apiVersion": "1",
  "generatedAt": "2026-12-01T20:00:00.000Z",
  "reminderWindowSeconds": 900,
  "announceWindowSeconds": 7200,
  "items": [
    {
      "id": "operation-reminder:<guild>:<operation>:<startsAt>:60",
      "kind": "operation-reminder",
      "delivery": { "mode": "dm", "channelId": null },
      "recipients": ["123456789012345678"],
      "title": "Guild operation: Spice run",
      "text": "Starts <t:1764622800:F> (<t:1764622800:R>). Meeting point: Arrakeen gate.",
      "startsAt": "2026-12-01T21:00:00.000Z",
      "url": "https://dashboard.example.com/guild?tab=operations"
    }
  ]
}
```

`kind` is one of `operation-reminder`, `operation-changed`, `operation-cancelled`, `poll-opened`, `poll-closed` or `event-reminder`. An item stays in the feed for the whole window, so the bot must remember the IDs it has sent.
