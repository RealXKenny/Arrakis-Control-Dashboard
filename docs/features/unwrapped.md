# Unwrapped

`/unwrapped` is the year in review: a short run of full-size cards that look back on the current year, one set for the whole server and one for the signed-in member. It is listed under **Community → Events & seasons**, after the Solaris leaderboard.

`/unwrapped` opens on the member's own year; **The server** shows everyone's. Each starts sealed: **Unwrap** plays it as a video, built with [Remotion](https://www.remotion.dev) and rendered live in the member's browser. No server renders anything and nothing is uploaded. It loops, about four seconds a scene. **Pause** stops it; tapping, the arrow keys, Home, End, **Previous** and **Next** stop on a scene. Under `prefers-reduced-motion` it does not play by itself.

## Scenes

A reading that is missing, unsupported or unavailable has no scene; nothing is estimated or shown as zero in its place.

**You**: hours played and your standing by time played; the vehicles in your garage; Solaris rank and standing; your busiest month at the bank; dungeon bests and fastest clear; journal level; a player type drawn from the above; a summary card.

**The server**: releases shipped, hours played and the five characters with the most, dungeon runs and the fastest clear, Solaris held, roadmap items released.

Playtime, Solaris and dungeon figures are all-time or current, because the game server does not date them. Bank months count the transfers the bank history still holds. Remotion is used under its free licence for individuals and teams of up to three.

## Sound

A soundtrack synthesized in the browser, with a chime for each new scene. **Sound on** and **Sound off** switch it.

## Sharing

Under **You**, **Create a share link** makes a page at `/wrapped/<code>` that anyone with the link can open, without signing in. It is off until the member asks. The page holds a snapshot of their year taken at that moment: character name, time played, vehicle names, bank transfer counts by month, dungeon records, Solaris rank and balance and journal level. Other players' names are left out. **Update the shared page** takes a new snapshot behind the same link, and **Stop sharing** ends the link at once. A link expires 180 days after its last update. Search engines are asked not to index it.

## Privacy

Only character names reach the browser. The personal recap resolves the member's linked character freshly through the Discord adapter on every request and reads only that character's records and the member's own journal; a client-supplied player or character id is never accepted.

## Load

Unwrapped adds no new upstream reads or cache families. The server recap uses the same shared cached readings as the dungeon leaderboard and the roadmap, and only peeks at the Solaris and playtime boards, so opening Unwrapped never starts a crawl. Each source has eight seconds before its cards are left out. The personal recap is only requested once the member opens **You**.

## Limits

- `GET /api/v2/unwrapped?view=server` is limited to 30 requests per member per minute; `view=personal` to 10.
- An unreachable adapter returns an unavailable state for the personal recap, never an empty year.
