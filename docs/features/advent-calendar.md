# Advent calendar

`/advent` (Community → Events & seasons → Advent calendar) is a Christmas advent calendar: 25 doors, one for each day from December 1 to Christmas Day, each with a free in-game item. Members sign in, open a door and the item is delivered to their linked character.

## When doors open

- Door N opens at **12:00 AM Eastern Time** (`America/New_York`) on December N. Daylight saving is handled, though December is always Eastern Standard Time (UTC-5), so a door opens at 05:00 UTC.
- Doors stay open once opened, so a member who misses a day can still claim it later. Every door closes when the calendar ends at 12:00 AM Eastern on January 1.
- The calendar repeats every December. Claims are stored per year (`arrakis:advent:<year>:…`), so next December starts fresh. From February to November the page shows when the first door opens; in January it shows that the calendar has ended.
- A door's gift is only revealed once the door has opened, in the page and in the API.

## Gifts

The gifts are set in `src/features/advent/calendar.ts` (`ADVENT_GIFTS`), one item per day, chosen from the bundled Dune: Awakening item list (the bot's `data/admin-items.json`, the same template ids the Console's `give-item-id` takes). Each has a picture under `/items/`, and `tests/unit/advent/calendar.test.ts` checks that every day has a valid item with a picture. Change an entry there to change a gift; a change only affects doors not yet claimed.

| Day | Gift                        | Day | Gift                            |
| --- | --------------------------- | --- | ------------------------------- |
| 1   | Cup of Water × 10           | 14  | Complex Machinery × 20          |
| 2   | Sapho Juice × 5             | 15  | Healkit Mk4 × 5                 |
| 3   | Healkit Mk2 × 5             | 16  | Industrial-grade Lubricant × 50 |
| 4   | Melange Spiced Coffee × 5   | 17  | Spice-infused Fuel Cell × 50    |
| 5   | Plant Fiber × 250           | 18  | Duraluminum Ingot × 100         |
| 6   | Iron Ingot × 100            | 19  | Power Pack Mk4                  |
| 7   | Iodine Pill × 10            | 20  | Spice Melange × 100             |
| 8   | Particulate Filter × 5      | 21  | Double-sealed Stilltent         |
| 9   | Silicone Block × 100        | 22  | Hajra Literjon Mk6              |
| 10  | Steel Ingot × 100           | 23  | Plastanium Ingot × 50           |
| 11  | Large Blood Sack            | 24  | Melange Spiced Liquor × 10      |
| 12  | Large Vehicle Fuel Cell × 3 | 25  | The Emperor's Wings Mk6         |
| 13  | Melange Spiced Wine × 5     |     |                                 |

## Claims and delivery

- **One gift per door for each player**: one claim per Discord account per door, and one per character per door, so a second account linked to the same character cannot open the same door again.
- The recipient is the member's own linked character, checked freshly when the door is opened; nothing about the recipient comes from the request.
- Opening a door records the claim at once, even while the member is in game. Items can only be added safely while the character is **offline**, so the item is delivered right away when the character is offline, and otherwise by the `advent-delivery` background worker within a minute or two of logging out (it reads `GET /api/players?status=online`, like the weekly prize payouts).
- Delivery uses the season reward path (`POST /api/players/{id}/give-item-id`): a durable, once-only send marker is written before the Console is contacted, and the item counts as delivered only when the Console's receipt confirms the exact item, grade and amount for that offline character. A delivery that cannot be confirmed shows **Being checked** and is never resent; an administrator checks it with the audit events `advent.door_opened`, `advent.gift_delivered` and `advent.gift_uncertain`.
- Without `DUNE_API_KEY` (players write access) over HTTPS, doors can still be claimed; the items are delivered once delivery is configured.

## API

- `GET /api/v2/advent?view=public` needs no sign-in (the bot's `/advent` reads it): the calendar's state and the gifts of opened doors.
- `GET /api/v2/advent?view=member` adds the member's own claims. Session required, 60 per account per minute.
- `POST /api/v2/advent` `{ "action": "open", "day": 3 }` opens a door for the member's own character. Same-origin, session required, 10 per account per minute.
- `POST /api/v2/advent` `{ "action": "reminder", "on": false }` turns the member's last door reminder off (or back on). The member view carries `lastDoorReminder`.

## Last door reminder

On December 24, from 12:00 PM Eastern until door 25 opens at midnight, every member who opened at least one door that year gets one Discord DM from the bot saying the last door opens tonight (bot #152). It goes through the bot reminders feed (`GET /api/v1/bot/reminders`, kind `advent-last-door`, one item per member with id `advent:<year>:last-door:<discord id>`, so the bot sends it once) and links to `/advent`. Members turn it off with the checkbox under the calendar; the opt-out is kept with no year (`arrakis:advent:last-door-reminder:off`), so it also holds next December. Openers are a per-year set (`arrakis:advent:<year>:openers`) written when a door is first opened; doors opened before 2.0.43 are found once by a bounded SCAN of that year's claim hashes. The feed hands out at most 200 members per read, a different share each minute, so a large calendar is still covered within a few minutes. Nothing is sent while `ADVENT_CALENDAR=false`, and an older bot skips the new kind.

## Settings

| Variable          | Default | Meaning                                                                                                                                                                            |
| ----------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ADVENT_CALENDAR` | `true`  | `false` turns the calendar off; the page says so and no door can be opened                                                                                                         |
| `HOLIDAY_THEME`   | `auto`  | The holiday look: `auto` shows Christmas lights and falling snow from December 1 and the New Year look from December 31 to January 2 Eastern; `on`, `off`, `christmas`, `new-year` |

Both looks are pure CSS in `src/styles/holiday.css`, switched on by `data-holiday="christmas"` or `data-holiday="new-year"` on the page. The lights and sparkles twinkle only when the device allows motion. The Christmas look also lets snow fall over every page: two fixed, click-through layers on `<body>`'s own pseudo-elements that slide down one tile at a time (a composited transform, nothing is repainted and no ancestor of the map moves). The snow falls behind the page frame (`.app-frame` is one layer above it), so it shows on the open background between panels but never over a card, its text or its corners. There is no snow when the device asks for less motion, in forced colours or in print.

At midnight on New Year's Eve in each member's own time zone (the browser's clock), short fireworks burst over the Portal banner for 30 seconds (`src/features/portal/components/new-year-fireworks.tsx`, timing in `src/features/portal/fireworks.ts`). A Portal left open from 11 PM waits for midnight; opening it in the first ten minutes of January 1 still starts the show. It plays once per browser session, draws on a click-through canvas, and never shows when the device asks for less motion (it also stops if that setting changes mid-show) or when `HOLIDAY_THEME` is `off`.
