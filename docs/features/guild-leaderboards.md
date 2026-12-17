# Guild leaderboards

The **Guilds** page (`/guilds`) has two tabs: **Recruiting** (the recruitment directory) and **Leaderboard** (#149). The leaderboard ranks guilds by what their members have on the player boards, with a **This week** and an **All time** view (`/guilds?tab=leaderboard&view=weekly|all`). Every guild name links to that guild's page.

## What counts

Each guild adds up four amounts over its members. They come from the records the player boards already keep, so a guild's totals always match its members' rows on those boards:

| Category     | This week (since Monday 00:00 UTC)                                                                                  | All time                                                                   |
| ------------ | ------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Solaris      | Weekly Solaris gain from the [Solaris weekly board](solaris-leaderboard.md) (weekly prizes paid out are not a gain) | Solaris the members hold now: banked, carried and stored at owned bases    |
| Playtime     | Time played this week, from the [playtime race](weekly-races.md)                                                    | The Console's total playtime, from the same record                         |
| PvP kills    | Kills this week, from the [PvP race](weekly-races.md)                                                               | The Console's total PvP kills, from the same record                        |
| Dungeon runs | Dungeon runs this week, from the [dungeon weekly race](dungeon-leaderboard.md)                                      | Every dungeon run recorded since the guild leaderboard started (see below) |

Members count for the guild they are in now. Characters are placed in guilds with the [guild wars](guild-wars.md) roster, which the `guild-wars` worker re-reads every 15 minutes: by character id first, otherwise by a name exactly one guild lists. Characters in no guild count for nobody. Until that roster has been read once, the tab says so instead of showing an empty board.

## Score

The four amounts have very different sizes (millions of Solaris, a handful of kills), so they are not simply added. Each category is worth up to **25 points**: the guild with the most in that category gets 25, and every other guild gets its share of the leader's amount (a guild with half the leader's playtime gets 12.5). The score is the sum, from 0 to 100, rounded to one decimal. Equal scores go to more Solaris, then more playtime, kills and dungeon runs, then the guild name.

The board shows the top 50 guilds with their score, Solaris, playtime, kills, dungeon runs and members (characters that added anything to the board).

## Guild page

`/guilds?guild=<guild id>` shows one guild: its rank and score on both boards (or "Not on this board yet") and, when the guild is recruiting, its recruitment listing with the usual Apply button. A guild that is not recruiting still has a page. The page shows nothing the directory and the leaderboard do not already show.

## How it is kept up to date

The leased `guild-leaderboards` [background worker](../architecture/background-workers.md) runs every ten minutes. It reads only the other workers' Redis records (`solaris-weekly`, `weekly-races`, `dungeon-weekly`, `guild-wars`), never the Console or the game, and stores both boards in `arrakis:guild-boards:view` (one day expiry, so a stopped worker shows up as an empty board rather than old numbers). A view built last week is never shown as this week's.

The Console has no all-time dungeon count per character, and the dungeon weekly records are kept for eight weeks. The worker therefore adds each finished dungeon week to a running tally (`arrakis:guild-boards:dungeon-runs`, no expiry) exactly once, remembered by week id, and the all-time view adds the running week on top. The tally starts with the weeks that were still kept when 2.1.1 was first deployed, so older runs are not included.

Character ids stay on the server: the stored view holds only guild ids, guild names and totals.

## Limits

- Amounts follow the player boards' own rules and timing: Solaris every 30 seconds to 10 minutes, races every five minutes, dungeon runs every minute, rosters every 15 minutes, and the board itself every ten minutes.
- Removing the tally key resets the all-time dungeon column to the weeks still kept.
