# Weekly PvP and playtime races

The PvP and Playtime leaderboards each have a **This week** tab next to **All time**. Every Monday at 12:00 AM New York time a new week starts, the same weeks as the Solaris and dungeon runs races.

## How a score is counted

The Console only reports running totals: all-time PvP kills (`GET /api/players/combat?leaderboardLimit=all`, per controller id) and total seconds played (`total_playtime_seconds` on `GET /api/players?status=all`, per actor id). The `weekly-races` background worker reads both every five minutes and records them into the running week:

- A character's score is how much its total grew since the week began. The week begins from each character's last total of the previous week, so nothing from before the week counts.
- A character seen for the first time starts from its first total. The very first reading after the update only sets these starting points.
- If the Console's total goes down (its combat history was reset), the week keeps what the character had already earned.
- Playtime in the Console usually updates when a character logs out, so playtime scores move at logout. A week is capped at 604,800 seconds.
- Most kills (or most time) wins; equal scores go to whoever got there first.

A week closes 15 minutes after it ends and its winners are fixed with the prizes set at that moment. Week records are kept for eight weeks. Character ids never leave the server; pages and the bot feed show names only.

## Prizes go to the player bank

Set `PVP_WEEKLY_PRIZES` and `PLAYTIME_WEEKLY_PRIZES` (Pterodactyl: **Weekly PvP Prizes**, **Weekly Playtime Prizes**) to one whole Solaris amount per place, for example `500000,250000,100000` (up to ten places). Both are empty by default: the races rank players but pay nothing. Administrators can also set the amounts, and the doubled holiday bonus week, on **Admin > Prizes**; saved amounts replace the setting from the next week (see [administrators](../administration/administrators.md#weekly-race-prize-amounts)).

Unlike the Solaris and dungeon prizes, these prizes are never sent to the game. The winner presses **Collect prize** on the tab and the Solaris are credited to their [player bank](bank.md), so it works while they are in the game. They withdraw it to their character from the Bank page like any other bank Solaris.

- Collecting needs the bank open (`BANK_ENABLED=true`); while it is closed, prizes wait and the tab says so.
- The winner is the character recorded when the week closed. The member's freshly checked linked character (pawn or controller id) must match it; nothing about the recipient comes from the request.
- The first account that collects a prize keeps it (`SET NX` marker per board, week and place). The bank credit is an idempotent bank step keyed by board, week and place, so collecting again after an interruption never pays twice.
- A bank that would go over its Solaris limit refuses the credit and the prize stays collectable.
- Prizes can be collected for eight weeks. Audit events: `bank.race_prize_paid`, `bank.race_prize_refused`.

## Past weeks (#117)

Below last week's winners, each weekly race tab (Solaris, dungeon runs, PvP and playtime) has a **Past weeks** card: a week picker going back up to 26 weeks and, for the chosen week, the final top ten, how many characters placed, and every prize with whether it was paid (**Paid**, **Not collected yet** or **Pays when offline**, **Being checked**, or **Not collected in time** once the eight-week collection window has passed).

Week records are only kept for eight weeks, so the race workers (`solaris-weekly`, `dungeon-weekly`, `weekly-races`) archive the final results. After each tick, at most once every two minutes per race, `syncRaceHistory` in `src/features/race-history/server/history.ts`:

- reads every closed week still on record (the last eight) and builds a compact record: top ten (names and scores only, never player ids), entrants, and the prize-winning places with their current payment status;
- stores them in one JSON document per race, `arrakis:race-history:v1:<board>` (`solaris`, `dungeons`, `pvp`, `playtime`), keeping the newest 26 weeks, with a 30-week expiry refreshed on every write;
- writes only when something changed (a new week, or a prize that was paid since), keeps a week's archived copy when its record cannot be read, and never fails the worker's tick.

A week's standings are fixed when it closes, so the archive only changes when weeks close or prizes are paid. Because it re-reads the records, it also backfilled the weeks already closed when it shipped. A prize still unpaid when its week is more than eight weeks old is shown as expired; the stored status is not rewritten.

`GET /api/v2/race-history?board=solaris|dungeons|pvp|playtime` (members, 30 reads per account per minute, no-store) serves the archive newest first as `{ ok, board, weeks, weeksKept }`. It reads Redis only, never the Console; it answers 503 `UNAVAILABLE` when storage cannot be read.

## API

`GET /api/v2/weekly-races?board=pvp|playtime&view=weekly|personal` (members, 60 weekly and 10 personal reads per account per minute) and `POST /api/v2/weekly-races?board=…` with `{ "action": "claim", "weekId": "YYYY-MM-DD" }` (same origin, 5 per account per minute).

The bot reads both races from `GET /api/v1/bot/weekly-leaderboards` (`pvp` standings carry `kills`, `playtime` standings carry `seconds`) for its live leaderboard posts, `/leaderboard` and the weekly results post. Winners' `payment` is `paid` (in their bank) or `waiting` (not collected yet).

## Season ranking and your records

Each race page adds up the archived weekly top tens of a calendar month (a week belongs to the month of its Monday):
10 points for first place down to 1 for tenth, with equal points ranked by weeks won.

The Achievements page shows your own best score, best place and number of weeks placed for each race. It only knows
the weeks in which your character reached the top ten.
