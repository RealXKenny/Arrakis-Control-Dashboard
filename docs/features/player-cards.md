# Player cards

A member can publish one public card for their linked character at an unguessable link, `/card/<slug>`. The card is
off until they turn it on in the **Privacy** centre, and it stops working as soon as they turn it off or make a new
link. The slug is 16 random letters and digits, so cards cannot be listed or guessed.

## What a card shows

The member picks the sections:

| Section               | Default | Shows                                                                                        |
| --------------------- | ------- | -------------------------------------------------------------------------------------------- |
| Solaris ranking       | on      | Solaris held and the rank on the Solaris leaderboard                                         |
| PvP kills and deaths  | on      | Kills, deaths and the PvP rank                                                               |
| Playtime              | on      | Time played and the playtime rank                                                            |
| Processed Ice         | off     | Processed Ice and its rank                                                                   |
| Base building         | off     | Base building figures and rank                                                               |
| Hall of fame wins     | on      | Weekly race wins and podiums from the [hall of fame](hall-of-fame.md)                        |
| Achievement badges    | off     | Names of the game and Discord achievements the member has earned                             |
| Ko-fi supporter badge | off     | A badge when the member supported the server on Ko-fi ([Ko-fi donations](kofi-donations.md)) |

Everything on a card already shows on the signed-in leaderboards. A card adds no private data: no Discord identity,
bases, positions or inventory, and the supporter badge never shows an amount, a count or a date. Links shared in chat
apps get a preview picture (`src/app/card/[slug]/opengraph-image.tsx`).

## Settings API

`GET /api/v2/player-card` returns the member's own settings and `PUT /api/v2/player-card` changes them (signed in,
20 changes a minute). Code: `src/features/player-card/`.
