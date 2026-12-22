# Market planner

`/market/planner` is a private shopping and price-watch workspace for one member (N041–N050). Open it from the **Market planner** button on `/market`, or from the **Plan** link on any market tile, which prefills the item and grade.

The planner only reads data. It never places, cancels or reserves exchange orders, and it never moves, reserves or adjusts Solaris or items.

## Features

| Item | What it does                                                                                                                                                                                                                                                                                                                                  |
| ---- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| N041 | Watchlist of up to 20 items, each for one grade or any grade.                                                                                                                                                                                                                                                                                 |
| N042 | Optional low and high thresholds per watch (inclusive, whole Solaris) with a 15-minute, 1-hour, 4-hour or 1-day cooldown. Alerts are evaluated when the member checks listings and appear in the planner, and in the background for Discord DMs (below). Unknown or incomplete ladders never alert. The inbox does not read these alerts yet. |
| N043 | Observed lowest-ask chart per watch, with a table view, under a 30-day chart of daily lows with a 7-day average (#105, below). Points exist only when a member's planner read the ladder, at most one per item and grade every 10 minutes. Gaps break the line and are never interpolated.                                                    |
| N044 | Completed-order activity per hour (24 hours) or per day (7 or 30 days) from `GET /api/exchange/transactions`, with Console totals and coverage. Only aggregate buckets reach the browser.                                                                                                                                                     |
| N045 | Shopping list (basket) of up to 20 lines. Estimates walk the current ladder cheapest first and show listed cost, units available and shortfalls. Lines can be ticked off as bought (#170, below).                                                                                                                                             |
| N046 | Up to five project shopping lists (12 materials each). **Compare with storage** counts what authorized storage holds (all grades) through the item finder, then estimates the cost of the rest.                                                                                                                                               |
| N047 | Your sales: completed player orders attributed only when the row carries an explicit seller ID equal to the freshly verified linked pawn or controller ID. Names never count.                                                                                                                                                                 |
| N048 | Basket estimate compared with the read-only Solaris balance (`GET /api/players/{id}/currency`) and an optional personal budget.                                                                                                                                                                                                               |
| N049 | Up to 10 saved market filters (search, sort, show) and the last 10 market searches, which can be cleared.                                                                                                                                                                                                                                     |
| N050 | Player and broker lowest asks and stock per watch. `player` is a player listing; `bot`, `npc` and `broker` are broker listings; anything else is counted as unclassified.                                                                                                                                                                     |

## Shopping list (#170)

The basket is a shopping list kept with the planner record on the server, so it is the same on every device the member signs in on.

- Each line has a **Bought** box. Ticking it saves `bought: true` on the line (same compare-and-set save as every planner change) and leaves the prices on screen; the browser recomputes the total at once. **Clear bought items** removes the ticked lines. Ticking a line never reads or changes anything in game.
- The total (**Estimated basket**) covers only the lines still to buy, and **Still to buy** shows how many are left out of the whole list. The balance and budget comparisons use the same total. Bought lines are not priced again, and when every line is bought the balance is not read.
- Once listings were checked, the planner reads them again every five minutes while the page is visible, so the total follows price changes. The prices shown stay until the new ones arrive; a failed refresh keeps them and says they are from the last check. Hiding the page clears the readings and stops the refresh until the next **Check listings**.
- Lists saved before 2.1.1 have no `bought` field and read as nothing bought.

## Compare items (#169)

**Compare** on a market row (or `/market/compare`) puts two to four items side by side in one table:

| Group     | Rows                                                                                     | Source                                                                                                       |
| --------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Stats     | Grade, category, source, stack size, required DLC                                        | The Console's own item catalog (`GET /api/admin/items/catalog`, the shared `item-catalog` cache, 12 h fresh) |
| Materials | Always **Unknown**                                                                       | The Console publishes no recipes; the dashboard never guesses one                                            |
| Market    | Lowest ask, lowest player and broker ask, units listed, sell orders, 30-day low and high | Current listing ladders (15 s shared cache) and the dashboard's observed daily prices (#105)                 |

- The comparison is only its link: `/market/compare?items=<template>[:<grade>],…`. Nothing is stored, so sharing the link (shown under the items with **Copy link**, because the address bar keeps `/`) shares the comparison. Bad entries, duplicates and anything past four are dropped.
- **Find an item** searches the exchange (the same 60-second cached search the bot's `/market history` uses) and adds a result; with four items, adding a fifth replaces the first.
- Every value without a reading shows as **Unknown**, never as zero: no catalog row, an unreadable catalog (the page says so), an unavailable or truncated ladder, or fewer than two days of observed prices.
- The page is server-rendered and works without JavaScript. `GET /api/v2/market/compare?items=…` returns the same data. Both need a signed-in member and count against 20 comparisons per account per minute plus the shared read budget. Only ladder summaries leave the server, never seller identities.

## Crafting cost (#142)

**Crafting cost** on the market page (or `/market/crafting`) prices what it takes to craft an item against buying it outright.

- The game publishes no recipes, so the member enters them: **Craft this** on a search result picks the item, **Add as material** adds a material (up to 12), and each material gets the quantity one item takes. **How many to craft** (1 to 1,000) multiplies every quantity and the number of items bought. Quantities run from 1 to 10,000.
- Each line walks the current sell orders cheapest first, the same estimate as project shopping: the item at its grade, materials at any grade. A material shows **Not enough listed** with the units on sale, **None listed**, or **Unknown** (listings unreadable or more than the dashboard reads at once); none of these counts as zero.
- The materials total is shown only when every material is priced; otherwise the page shows the part priced so far. **Crafting is cheaper by**, **Buying is cheaper by** or **cost the same** appears only when the materials total and the item price are both known.
- The calculation is only its link: `/market/crafting?item=<template>[:<grade>]&n=<count>&materials=<template>*<quantity>,…`, shown with **Copy link** once an item and a material are picked. Nothing is stored. The no-JavaScript quantity form sends `m`/`qty` pairs, which win over `materials`.
- `GET /api/v2/market/crafting` returns the same data (`materials` form only). Both the page and the API need a signed-in member and count against 20 calculations per account per minute plus the shared read budget; at most 13 ladders are read. Only quantities and costs leave the server, never seller identities.
- Costs are estimates, not quotes: orders can sell out or change before anyone buys. Nothing is bought or reserved.

## Honest readings

- Prices, stock, costs and balances are decimal strings compared with BigInt.
- A truncated ladder (over 500 orders) or one with unreadable orders gives no estimate and an unknown alert state. A missing estimate or unfilled units make the basket total a lower bound, so the planner never claims it is affordable.
- Partial storage coverage marks owned counts as "or more" and amounts to buy as "at most".
- Completed-order history exists only on Console releases that record it, from that release forward. A 404, 405 or 501 is reported as unsupported, 401/403 as a key permission problem, and other failures as unavailable. At most five pages of 100 orders are read; larger ranges are marked truncated. Rows without a usable timestamp are excluded and counted.
- When completed orders carry no seller ID field, sales are reported as not attributable instead of guessed.

## Privacy and limits

- Planner records, alert cooldowns and search history are keyed by a SHA-256 hash of the verified session account ID. They expire after 90 days of inactivity.
- Saves use same-origin JSON, a 16 KiB limit, strict schemas and UUID compare-and-set. Conflicts are reported and never retried automatically.
- Observed price series are shared exchange data keyed by item and grade only. Each keeps at most 720 points and expires 30 days after its last observation. Empty ladders are not recorded, so unknown template IDs cannot create series.
- Seller IDs and names are dropped on the server. Ladder readings return only price, stock and classification; activity returns only buckets.
- Per-member limits per minute: 30 planner reads/writes, 10 listing checks, 30 price-history reads, 6 activity or sales reads. Project comparisons share the item finder's 6 searches per minute. Listing checks and order reads also spend the shared read budget. Ladder reads are cached for 15 seconds and order reads for 60 seconds, with at most three ladder reads in flight per request.

## API

All routes need a session and return `Cache-Control: no-store`.

| Route                                  | Method    | Purpose                                                                                                                                                                  |
| -------------------------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/api/v2/market/planner`               | GET, POST | Read or save the planner record (and history)                                                                                                                            |
| `/api/v2/market/planner/readings`      | GET       | Ladders, alerts, estimates and budget                                                                                                                                    |
| `/api/v2/market/planner/prices`        | GET       | Observed price points for `templateId`, `grade`, plus `daily` (up to 30 UTC days with `low`, `high`, `readings`, `average`), `dailyRejected` and `dailyAvailable` (#105) |
| `/api/v2/market/planner/projects/{id}` | GET       | Project owned-versus-needed comparison                                                                                                                                   |
| `/api/v2/market/planner/searches`      | DELETE    | Clear recent searches                                                                                                                                                    |
| `/api/v2/market/planner/alerts`        | POST      | Turn price alert DMs on or off (`dmAlerts`)                                                                                                                              |
| `/api/v2/market/activity?hours=&q=`    | GET       | Completed-order buckets (24, 168 or 720 hours)                                                                                                                           |
| `/api/v2/market/sales?hours=`          | GET       | Ownership-verified sales                                                                                                                                                 |

## Price alert DMs

`server/alert-watch.ts`, worker `market-alerts` (every 2 minutes, at most 10 members and 60 distinct item ladders per run). Members are enrolled when they open or save the planner with at least one watch that has a threshold, and leave the queue when they have none, turn DMs off or have not opened the planner for 30 days. Each member's watches are re-read about every 10 minutes through the same shared ladder cache. A DM is queued only when a watch's lowest complete asking price crosses into "at or below" or "at or above" from another known state, and the watch's cooldown has passed since the last DM; unknown readings keep the last known state, so a failed read never counts as a crossing. DM state is kept apart from the planner's on-page cooldowns. Queued items (`kind: "market-price"`, with a `market` object: item, grade, condition, lowest, threshold) join the bot's `/api/v1/bot/reminders` feed for two hours. DMs are on by default; the planner's watchlist has the opt-out checkbox.

## 30-day price history (#105)

Opening **Observed prices** on a watch shows **Last 30 days** above the recent readings: the lowest asking price of
each UTC day with readings (solid line) and the trailing 7-day average of those lows (dashed line). The line breaks at
a day without readings instead of drawing through it. Under the chart a summary gives the low and high over the shown
days, the change from the first day's low to the last (with a percent, one decimal) and how many days had readings;
the chart uses it as its accessible description, so screen readers hear the same figures. With fewer than two days of
readings the section says so instead of drawing a chart.

The 10-minute series keeps only 720 points, which is five days, so every reading it keeps also updates one entry per
UTC day in `arrakis:market-prices-daily:v1:<sha256(item, grade)>` (a hash, field `YYYY-MM-DD`, value
`{"l":low,"h":high,"n":readings}`, written by the Lua script `market-price-daily`). Amounts stay exact decimal strings
(compared by length, then digits, never as floats). Days older than 30 days are deleted on each write and the hash
expires 32 days after its last write. On read, days built from the readings still in the series are merged in (lower
low, higher high, larger count), which also fills the last five days on a dashboard upgraded from 2.1.0. The 7-day
average of a day is the mean of the daily lows from that day and the six calendar days before it that have readings,
rounded down to whole Solaris. If the day entries cannot be read, the recent readings still show and the section says
the 30-day chart is unavailable. Shared exchange data only, keyed by item and grade, like the series.

## Background price recorder

`server/history-recorder.ts`, worker `market-history` (every 10 minutes, two-minute timeout). Each run walks the shared market listing most listed first, 25 items a page, up to 20 pages (500 items), and stops at the last page or at the first unreadable one. Every priced item and grade gets one observation through the same `recordPricePoint` store, which keeps at most one point per item every 10 minutes, so member browsing and the recorder never double-count. Shared listing data only; Console GET reads, no game writes.

## Price history in Discord

`GET /api/v1/bot/market-history?userId=&q=&grade=` (`features/bot/server/market-history.ts`, `server/history-lookup.ts`) serves the bot's `/market history`. It searches the shared listing (most listed first, cached 60 seconds per search), prefers an exact name or template ID, then the most listed row within the asked grade, and answers the item's current lowest ask, listings and stock, up to five other matches (names and grades only), the lowest observed ask per UTC hour over the last five days, a summary (low, high, first, last, change in percent with one decimal, null with fewer than two hours) and a planner link. `status` is `ok`, `not-found`, `unavailable` (a failed read, details hidden) or `limited` (429, six lookups per member a minute, on top of 60 a minute for the bot). Shared examples: `tests/fixtures/bot-api/market-history.json`.

## Watchlist from Discord (`/market-watch`, #74)

`POST /api/v1/bot/market-watch` (`features/bot/server/market-watch.ts`, same bot token, 240 a minute for the bot, `DISCORD_GUILD_ID` only, restricted members refused) serves the bot's `/market-watch`. It reads and writes the member's own planner record, keyed by their Discord ID exactly as the website keys it, so a watch added in Discord is on the planner and a watch added on the planner is listed in Discord.

| Action   | Body fields                                                                                           | Answer                                                                       |
| -------- | ----------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `search` | `q` (1–100 characters)                                                                                | Up to 25 exchange items (template ID, name, grade, lowest ask)               |
| `list`   | none                                                                                                  | The member's watches, the 20-watch limit, whether price DMs are on           |
| `add`    | `item`, `grade` (0–99 or null), `below`, `above`, `cooldownMinutes` (15, 60, 240 or 1440; default 60) | The saved watch, `updated` when it changed an existing watch, the lowest ask |
| `remove` | `watchId` (UUID)                                                                                      | The removed watch                                                            |

- `add` resolves `item` on the exchange and takes only an exact template ID or name (case ignored); a partial name is refused with `NOT_FOUND` rather than guessed, and the stored name is the market's own. At least one threshold is required (`NO_THRESHOLD`) and the low one must be below the high one (`INVALID_THRESHOLD`). The same item and grade already on the planner has its thresholds and cooldown changed instead of being added twice. A full planner answers `WATCH_LIMIT` (409).
- Writes use the planner's revision check. A save on the website between the read and the write makes the change run once more on the fresh record; a second conflict answers `PLANNER_CONFLICT` (409) and nothing is overwritten.
- After `add` and `remove` the member is enrolled in (or leaves) the price alert worker exactly as when the planner is saved, so Discord DMs follow the same rules as above.
- Per member: 40 reads (`search` and `list`, which also feed the bot's autocomplete) and 15 changes (`add` and `remove`) a minute (429 `limited`). Failures answer `unavailable` (503) without details.

Shared examples: `tests/fixtures/bot-api/market-watch.json`.

## Live verification still needed

The fixture Console has no transaction history, so N044 and N047 were verified against synthetic rows. The transaction field names (`created_at`/`completed_at`, `quantity`, `total_price`/`price`, `seller_id`) are read defensively; confirm them against the installed Console before relying on sales attribution.

## Solari price index

The Market page shows an index that starts at 100 and moves each day by the median change of the lowest asking price,
across the items seen both that day and the day before. A day with fewer than five such items adds no point.

## Most wanted items

The Market page lists the items the most members watch for a price. It shows counts only, and an item appears once at
least three members watch it.
