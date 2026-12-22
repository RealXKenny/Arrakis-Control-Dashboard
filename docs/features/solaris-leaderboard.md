# Solaris leaderboard

`/solaris` ranks the characters on the server by the Solaris they hold, runs a weekly race for the most Solaris earned, and pays weekly prizes. It is listed under **Community → Events & seasons**, next to the dungeon leaderboard.

## Wealthiest tab

- **Highlights**: characters ranked, the Solaris they hold together (with the share held by the top ten), the wealthiest character and the median balance. All of it is computed in the browser from the cached board.
- **Your standing**: the rank, total, banked and carried Solaris of the member's own linked character, also highlighted in the table, plus any weekly prize waiting to be collected.
- **Ranking**: rank, character, bank, coins, in bases, total and share of all Solaris, 25 per page, with a name search. Equal totals share a rank (1, 2, 2, 4).

A character's total is its **banked Solari Credit** (what the Character page shows as "Personal reserves"), plus the **Solaris coins** it carries, plus the **Solaris coins stored at the bases it owns** (owner only, so a base shared with co-owners is never counted twice). Because stored coins count, moving coins between your pockets and your base never changes your total or your weekly gain.

## Weekly leaderboard and prizes

The **This week** tab ranks characters by how much their total grew since the week started. Weeks run from Monday 12:00 AM New York time to the next Monday. Everything that adds Solaris counts (selling, contracts, trading, casino winnings moved back into the game) and spending lowers the gain. A character's total is its banked Solari Credit plus the Solaris coins it carries plus the coins stored at the bases it owns, so banking coins, withdrawing them or storing them at a base changes nothing, and Solaris earned straight into the bank counts like any other. The table shows what each character holds now in those three places. A character first seen during the week starts from its first reading. A prize paid during the week (Solaris or dungeon) is subtracted, so a prize never counts as the next week's gain.

When 2.0.13 started counting stored coins, a week's starting totals were raised by each character's stored coins the first time they were read, so the upgrade itself is nobody's gain.

The `solaris-weekly` background worker does all of this automatically, every 30 seconds:

1. It reads the shared Solaris board, which also keeps the board fresh when nobody has the page open.
2. It reads the characters online right now again (bank, carried and stored coins), every `SOLARIS_LIVE_SECONDS` (30 by default; `0` turns it off). Only a character in the game can change its Solaris, so this keeps every online player's total current between the 10-minute full crawls without reading the whole roster.
3. It records both readings in the week they were retrieved in (each character's starting total is kept for the week). A character missing from one reading, because it went offline or could not be read for a moment, keeps its last total, and a full crawl never replaces a newer live total.
4. Fifteen minutes after a week ends, it closes the week and fixes the winners and their prizes. Closing never contacts the game.
5. It pays every unpaid prize whose winner is offline right now, at most ten per minute. Winners who are online are tried again every minute until they log out.

Prizes are set with `SOLARIS_WEEKLY_PRIZES`, one whole amount per place, for example `500000,250000,100000` for the top three (up to ten places). Empty turns prizes off; the weekly ranking and last week's winners are still shown. The amounts in force when a week closes are the ones that week pays.

Prizes are paid automatically, and a winner can also collect one on the page with **Collect prize**; either way a prize is open for eight weeks and paid at most once. The full prize amount is paid, never the weekly gain shown next to the winner. Payment uses the same safeguards as casino transfers:

- the recipient is the character that won, fixed when the week closed (for Collect prize, also the member's own linked character, checked freshly), never a value from the request;
- the character must be **Offline**, because the Console writes the Solaris to the database and a live session could overwrite it. Automatic payment checks `GET /api/players?status=online` first; a row without a status counts as online, and nothing is paid when the list cannot be read in full;
- the balance is read first, a durable "sending" marker is written before the Console is called, and the payment counts only when the Console's reply confirms the exact new balance;
- a payment the Console refused can be paid again; a payment that could not be confirmed is **never resent** and is shown as waiting for an administrator (audit events `solaris.prize_paid`, `solaris.prize_rejected` and `solaris.prize_uncertain`, with `board` set to `solaris` or `dungeons`; automatic payments are recorded with the actor `system:weekly-prizes`).

Last week's winners show whether each prize is **Paid**, **Pays when offline** (not paid yet, paid the next time the winner is logged out) or **Being checked** (an administrator must confirm it). Older weeks, up to half a year back, are on the **Past weeks** card below it (see [weekly races](weekly-races.md#past-weeks-117)).

Prize payment needs `DUNE_API_KEY` with write access to players and an HTTPS (or loopback) `DUNE_API_URL`, like season reward delivery.

## Data source

The Console has no wealth ranking of its own, so one refresh reads the documented player routes (`players:read`):

| Console route                                   | Used for                                                                    |
| ----------------------------------------------- | --------------------------------------------------------------------------- |
| `GET /api/players?status=all&page&pageSize=100` | The character directory (one row per character, id in `actor_id`), 20 pages |
| `GET /api/players/{id}/currency`                | Banked Solari Credit (the row labelled "Solari Credit", or currency 0)      |
| `GET /api/players/{id}/solaris-coin`            | Solaris coins in the character's inventories (`total`)                      |
| `GET /api/players/{id}/bases?access=owner`      | The bases the character owns (rows naming another relationship are skipped) |
| `GET /api/bases/{base}/inventory`               | Solaris coins stored at each owned base (`items[]`, template `SolarisCoin`) |
| `GET /api/players?status=online`                | Who is online: live polling, and before a prize is paid automatically       |
| `POST /api/players/{id}/add-currency`           | Only when a winner collects a weekly prize (`players` write access)         |

Characters are read 8 at a time; a character whose bases cannot be read is left out as unreadable rather than undercounted. Balances are kept as exact whole-number strings (the Console stores BIGINT), so sorting and sums never lose digits.

## Privacy

Only character names, ranks and balances reach the browser. Player ids stay in the server's cached reading and the weekly records, where they are used only to find the member's own entry and prizes.

## Caching and refresh

The board is one [shared cache](../architecture/caching.md) reading (`solaris-board`), fresh for 10 minutes and kept for 7 days. A refresh costs three requests per character plus one per owned base, so it is coordinated across every process and replica and never runs per viewer. Its requests are paced (#214): they start evenly over the four-minute crawl window, at most 25 per second and 6 at a time, and the crawl starts four minutes before the board goes stale, so the game server never sees a burst and the board still turns over every 10 minutes. The live re-read of online characters spreads its requests over 20 seconds the same way; above about 125 online characters the 25-per-second cap makes it take longer, still inside its one-minute lock. Opening the page renders the cached board without waiting; a stale board starts one background refresh, and the page checks back every minute until the new reading lands. The live reading of online characters (`solaris-live`, taken every `SOLARIS_LIVE_SECONDS` by the worker, up to 300 online characters) is laid over the board for viewers while it is newer than the full crawl. It costs three requests per online character plus one per owned base each time, so it grows with the number of players in the game, not with the roster. Weekly records are kept in Redis for eight weeks.

If the Console is unreachable, the last good reading stays on screen with a "Cached" badge and its original retrieval time. With no reading at all the page shows an unavailable state, never zeros.

## Limits

- `GET /api/v2/solaris?view=board|weekly` is limited to 60 requests per member per minute, `view=personal` to 10, and prize collection (`POST`) to 5.
- Balances that cannot be read are left out and counted on the page, never shown as zero. When more than a quarter fail, the refresh is rejected and the last good board stays.
- A player directory whose rows carry no usable character id is rejected instead of being cached as an empty board.
- Servers with more than 2,000 characters rank the first 2,000 and say so.
