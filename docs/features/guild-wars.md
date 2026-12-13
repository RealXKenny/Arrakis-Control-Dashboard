# Guild wars scoreboard

The PvP leaderboard has a **Guild wars** tab next to **All time** and **This week**: weekly guild-vs-guild PvP standings. Every Monday at 00:00 UTC a new week starts, the same weeks as the weekly races.

## How a guild scores

The Console reports running PvP totals per character (`GET /api/players/combat?leaderboardLimit=all&killsLimit=50`: kills and deaths per controller id, plus the 50 most recent kills with killer and victim names). The `guild-wars` background worker reads it every five minutes, and every 15 minutes re-reads who is in which guild (`GET /api/guilds`, then `GET /api/guilds/{id}/members` for each guild).

- What a character's kills and deaths grew by since the last reading counts for the guild that character is in at that moment. A member who changes guild mid-week takes nothing earned before with them; characters in no guild count for nobody.
- A character is matched to a guild by id (any of the roster's player, pawn or controller ids), otherwise by name when exactly one guild lists that name.
- A character seen for the first time only sets its starting totals. When the Console's totals go down (its combat history was reset), the new total becomes the starting point and nothing already earned is taken away. A jump of more than 1,000 kills or deaths in one reading is treated as a bad reading and adds nothing.
- Guilds are ranked by kills; equal kills go to the guild with fewer deaths, then to whoever got there first. The tab shows kills, deaths, K/D, fighters (members with at least one kill this week) and the top fighter.
- **Rivalries** count each kill in the Console's recent kill feed whose killer and victim are in two different guilds. Kills inside one guild never count. The feed holds the latest 50 kills, so a very busy five minutes can miss a few; standings come from the totals and are not affected.
- When a roster read fails, the last good roster is kept. When the Console does not record combat, the tab says so.

A week closes 15 minutes after it ends and its top three guilds (with at least one kill) stay on the tab as last week's winners. Week records are kept for eight weeks. There are no prizes. Character and guild ids never leave the server; the page and the bot feed show names only.

## Bot

The bot reads the scoreboard from `GET /api/v1/bot/weekly-leaderboards` (`guildWars`: the top ten guilds, the top five rivalries and last week's winners, or `null` when the Console does not record combat) for `/leaderboard pvp`, the live PvP post and the weekly results post.
