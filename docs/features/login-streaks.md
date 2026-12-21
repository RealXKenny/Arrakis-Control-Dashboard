# Daily login streaks

The Playtime leaderboard has a **Daily streak** tab next to **All time** and **This week**. Playing on several days in a row builds a streak, and each day of the streak pays Solaris into the member's [player bank](bank.md).

## How a day counts

- A streak day runs from the daily 4:00 AM Eastern server reboot (America/New_York, daylight saving included) to the next one, the same schedule as the map's reboot countdown.
- The `weekly-races` background worker reads the whole player directory (`GET /api/players?status=all`) every five minutes, the same crawl the weekly playtime race uses. Every character whose `actual_online_status`/`online_status` reads `Online` has played that streak day. A few minutes in the game is enough, as long as one five-minute check sees the character online.
- The first day seen after the character's last played day adds one to the streak. A day seen after a missed day (or the first day ever) starts again at day 1. Missing a whole streak day ends the streak; the page shows 0 until the member plays again.
- If no directory row reports a connection status at all, the tick records nothing, so a changed Console shape never looks like nobody played.
- Records are keyed by actor id and stay on the server. The tab shows the 25 longest streaks still running (names only), plus the member's own streak, best streak, whether today is done and what the next day pays.

## Rewards

`LOGIN_STREAK_REWARDS` (Pterodactyl: **Login Streak Rewards**) lists whole Solaris per streak day, day 1 first. Days past the list earn the last amount. The default, chosen by the owner, is `5000,10000,15000,20000,25000,30000,50000`: 5,000 on day 1 rising to 30,000 on day 6, then 50,000 every day from day 7 while the streak lasts. Empty turns rewards off; streaks are still tracked and shown.

- The amount is fixed when the day is recorded, so changing the list never changes days already earned.
- Earned days wait 30 streak days for collection. The member presses **Collect rewards** and every waiting day is credited to their bank at once. Nothing is sent to the game, so it works while the character is online. Withdraw to the character from the Bank page.
- Collecting needs `BANK_ENABLED=true`; while the bank is closed, rewards wait and the tab says so.
- The member's freshly checked linked character (pawn or controller id) must match the character that earned the day; nothing about the recipient comes from the request.
- The first account that collects a day keeps it (`SET NX` marker per character and day), and the credit is the idempotent vault step `streak:<character>:<day>`, so collecting again after an interruption never pays twice. A bank that would go over its Solaris limit stops the collection; the remaining days stay collectable.
- Audit events: `bank.streak_reward_paid`, `bank.streak_reward_refused`.

## Storage

`arrakis:streaks:board` (one document: name, last played day, streak and best per character, forgotten after 90 days without play), `arrakis:streaks:earned:<character>` (earned days, 30-day window) and `arrakis:streaks:claim:<character>:<day>` markers. Only the leased worker writes the board and earned lists.

## API

`GET /api/v2/login-streaks?view=board|personal` (members, 60 board and 10 personal reads per account per minute) and `POST /api/v2/login-streaks` with `{ "action": "claim" }` (same origin, 5 per account per minute).

## From Discord (/daily, #72)

The bot's `/daily` shows the same streak and collects the same rewards (bot 2.1.1). There is no separate Discord streak: the count, best streak and earned days come from this page's records, and collecting in Discord uses the same once-per-character-and-day claim markers as **Collect** here, so each streak day pays once whichever side collects it.

`POST /api/v1/bot/streaks` (bot token, 240 per minute, `DISCORD_GUILD_ID` only, restricted members refused) takes `{ userId, guildId, username, roles, action }` for the member who ran the command:

- `view` answers `{ status: "ok", streak, day, ladder, bankOpen, url }`, where `streak` is the personal view (`linked`, `streak`, `best`, `playedToday`, `nextReward`, `rewards`), `day` the running streak day and its end, and `ladder` the configured `LOGIN_STREAK_REWARDS`.
- `collect` credits every uncollected streak day to the member's bank and answers `collected: { days, amount, full }` plus the refreshed view. An unlinked member gets `NOT_LINKED`, nothing to collect `NOTHING_TO_COLLECT`, a closed bank `FEATURE_DISABLED`.

The linked character is looked up fresh from the Discord member; nothing about the recipient comes from the request. Example: `tests/fixtures/bot-api/streaks.json`.

## Not yet verified live

That `status=all` directory rows carry the connection status on every Console version.
