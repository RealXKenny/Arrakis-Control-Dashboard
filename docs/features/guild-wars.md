# Guild wars scoreboard

The PvP leaderboard has a **Guild wars** tab next to **All time** and **This week**: weekly guild-vs-guild PvP standings. Every Monday at 12:00 AM New York time a new week starts, the same weeks as the weekly races.

## How a guild scores

The Console reports running PvP totals per character (`GET /api/players/combat?leaderboardLimit=all&killsLimit=50`: kills and deaths per controller id, plus the 50 most recent kills with killer and victim names). The `guild-wars` background worker reads it every five minutes, and every 15 minutes re-reads who is in which guild (`GET /api/guilds`, then `GET /api/guilds/{id}/members` for each guild).

- What a character's kills and deaths grew by since the last reading counts for the guild that character is in at that moment. A member who changes guild mid-week takes nothing earned before with them; characters in no guild count for nobody.
- A character is matched to a guild by id (any of the roster's player, pawn or controller ids), otherwise by name when exactly one guild lists that name.
- A character seen for the first time only sets its starting totals. When the Console's totals go down (its combat history was reset), the new total becomes the starting point and nothing already earned is taken away. A jump of more than 1,000 kills or deaths in one reading is treated as a bad reading and adds nothing.
- Guilds are ranked by kills; equal kills go to the guild with fewer deaths, then to whoever got there first. The tab shows kills, deaths, K/D, fighters (members with at least one kill this week) and the top fighter.
- **Rivalries** count each kill in the Console's recent kill feed whose killer and victim are in two different guilds. Kills inside one guild never count. The feed holds the latest 50 kills, so a very busy five minutes can miss a few; standings come from the totals and are not affected.
- When a roster read fails, the last good roster is kept. When the Console does not record combat, the tab says so.

A week closes 15 minutes after it ends and its top three guilds (with at least one kill) stay on the tab as last week's winners. Week records are kept for eight weeks. There are no prizes. Character and guild ids never leave the server; the page and the bot feed show names only.

## Seasons (#130)

The **Guild war seasons** tab on `/pvp` (`/pvp?tab=seasons`, a season with `&season=YYYY-MM`) adds the weekly results up into monthly seasons.

- A season is one calendar month in UTC. A week belongs to the season of the month its Monday falls in, so every week counts for exactly one season and a week that runs over the month's end still counts in full for the month it started in.
- After each tick the `guild-wars` worker folds every closed week from the last eight weeks that is not yet in its season. Folding is idempotent (a season lists the weeks it holds), so a week closed while the worker was down is folded in once it runs again, and seasons that were running before this shipped are filled from the weeks still on record.
- Standings rank guilds by season kills, then fewer deaths, then name, and show deaths, fighters (members with at least one kill in the season), and weeks won (weeks the guild finished first).
- The tab also shows the season's top ten fighters, its five biggest rivalries, and a week-by-week table: each week's winner, total kills, and the biggest climb and fall in rank between that week and the week before (only guilds ranked in both weeks count).
- A season is **final** once its last week has been folded in, or one day after that week ends at the latest. Until then the tab says "Standings so far".
- Records: `arrakis:guild-wars:season:<YYYY-MM>` (one JSON document, no expiry) and the sorted set `arrakis:guild-wars:seasons` (season ids by month start). The newest 36 seasons are kept; older ones are deleted. Each season keeps at most 500 guilds, 1,000 fighters (the lowest kill counts are dropped first) and 500 rivalries.
- Without Redis the seasons live in memory and are lost on restart. A failed season read logs a warning and the tab shows its unavailable state; the other PvP tabs are not affected.
- Character ids are stored (fighters are counted per character) but never leave the server. The page shows names, and guild ids only for links to guild pages. There are no prizes, and the bot feed is unchanged.

## Bot

The bot reads the scoreboard from `GET /api/v1/bot/weekly-leaderboards` (`guildWars`: the top ten guilds, the top five rivalries and last week's winners, or `null` when the Console does not record combat) for `/leaderboard pvp`, the live PvP post and the weekly results post.
