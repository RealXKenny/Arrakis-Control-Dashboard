# Community events

Signed-in members open **More → Community events** (`/events`) for announcements, competitions, schedules, prizes, entry instructions and rules. The link remains inside More at every viewport size. Filters separate upcoming events, open entries or judging, and past events. Scheduled timestamps use the viewer’s timezone; unset dates display “Schedule to be announced”.

## First competition

The first read initializes one published **Base Building Competition** announcement, with **500,000 Solaris coins** and **a couple of new in-game items**. Dates, item names, entry instructions and judging criteria remain to be announced. Nothing here grants currency or items; organizers arrange the prizes.

Initialization is atomic and runs once per Redis store. Editing or deleting this announcement is respected: the seed marker prevents it from returning after deletion. Clearing or replacing the store also clears that marker, so preserve the key in Redis backups.

## Administrator workflow

Administrators manage events on **Admin → Events** (`/admin/events`, `/api/v2/admin/events`). Every change needs the administrator step-up (see [administrators](../administration/administrators.md)) and is written to the audit log.

1. Choose **New event** and enter a title, short description and full description.
2. Set an optional Solaris prize, other prizes, an optional **Solaris per attendee** reward (see below), entry instructions and rules.
3. Optionally select start and end times in your local timezone. An end time must follow the start time when both are provided.
4. Choose the event’s status and whether to feature it. Status changes are manual; passing a scheduled date does not change it automatically.
5. Save as a **Draft** to keep it private, or choose **Published** to make it visible to all signed-in members.
6. Select an existing event to edit it. Deletion requires confirmation, and an event whose attendance rewards were paid cannot be deleted (set it to Completed or Draft instead). Members see changes on their next page load or refresh.

The editor preserves unsaved details on a failed save and does not retry uncertain writes automatically. Each new draft uses one stable ID so a repeated request cannot create a second copy. Conflicting edits return a conflict rather than overwriting newer work; reload the page and open the latest record before editing again.

## Storage and limits

- Redis is the persistent store; no additional service or environment variables are required.
- `arrakis:{community-events}:records` is a single hash holding up to 50 events and a one-time seed marker. Its hash tag works on standalone Redis and Redis Cluster.
- `arrakis:{community-events}:series` holds one record per repeating event (at most 50), in the same hash slot.
- Atomic Lua writes enforce the count limit and expected revision. Event records do not expire automatically.
- Titles allow 120 characters; summaries 300; descriptions and rules 4,000 each; participation instructions 2,000; and other-prize details 500. Mutation bodies are bounded to 24 KiB.
- The prize pool is a whole number from zero to one trillion, for display only; organizers hand it out. The attendance reward (zero to 100 million per attendee) is the only amount the dashboard pays, and only into the player bank (below). Neither enters the Console currency APIs or casino wallets.

## Access and safety

All event content is rendered as text. There are no arbitrary HTML embeds, image URLs or inventory grants; the only payout is the attendance reward below. Redis outages show an unavailable state rather than an unsaved, invented announcement.

## Attendance rewards

An event's **Solaris per attendee** (`attendeeSolaris`, 0 = none) is paid into the player bank of each member staff confirm attended. Signing up alone is never paid (Kenny's choice, 2026-12-12).

1. **Mark who attended.** On **Admin → Events**, open the event: its attendance list shows every member who signed up (seat or waiting list) with their best known name, tick who attended and choose **Save attendance**. Or a moderator or higher runs the bot's `/server event-attendance` while everyone is in the event voice channel (optionally naming the channel or the event id): the bot sends who is in the channel to `POST /api/v1/bot/events/attendance`, the dashboard re-checks the presser's staff tier with Discord and ticks every signed-up member in it (shown as **Seen in voice**). Without an event id it picks the latest event that started in the last day (or starts within 30 minutes). Only signed-up members can be marked; the bot reports how many in the channel were not signed up.
   Members can also check themselves in (bot 2.1.1, #105): at the event's start time the bot posts a **Check in** button in its `EVENT_CHECK_IN_CHANNEL_ID` channel. The bot finds events to post from `GET /api/v1/bot/events/check-ins` (published, not cancelled, started less than 30 minutes ago). A press goes to `POST /api/v1/bot/events/check-in` with the presser's own Discord user id. Check-in is open from the start time for 30 minutes (`features/events/check-in.ts`); within it, a member who signed up (seat or waiting list) is marked present with source `check-in`, shown as **Checked in** in the attendance list. A member who did not sign up is told so and not marked. Check-in never pays: the administrator pays checked-in members with the other attendees.
2. **Pay.** Once the event has started (and was not cancelled) and with `BANK_ENABLED=true`, an administrator chooses **Pay attendees**. Each marked, unpaid attendee gets the reward credited to their bank as the idempotent vault step `event:<event id>`, so paying again after a timeout, a crash or a second press never credits anyone twice. The amount is locked at the first payout, so later edits to the event do not change what its attendees get. A bank too full to hold the reward is skipped and paid on a later run; a paid member can no longer be unmarked. One payout runs per event at a time (a two-minute lock).
3. **Tell them.** Each payment queues an `event-payout` DM for the bot's reminders feed (`/api/v1/bot/reminders`, with a `payout` object so the bot writes it in the member's language). Notices are dropped after a day; older bots skip the kind.

Attendance lives in `arrakis:{community-events}:attendance:<id>` (`a:<member>` marks, `p:<member>` payments, `amount`; kept 365 days after the last change), next to the event and its sign-ups. Marks and payouts are audited (`community.event_attendance`, `community.event_payout`).

## Results pages (#204)

Every finished event can get a results page at `/events/<id>/results` with placements, the prizes paid and photos staff add.

1. **Write the results.** On **Admin → Events**, open the event. Its **Results** section lists up to 10 places, each with the winner shown to members (a character, guild or team name), the Discord account ID whose player bank receives a Solaris prize (needed only for a Solaris prize), the Solaris prize and any other prize in words, plus a note for members. Tick **Published** and choose **Save results**. Saves use a revision check, so two administrators never overwrite each other.
2. **Pay the prizes.** Once the event is over (marked **Completed**, or past its end time, and not cancelled) and with `BANK_ENABLED=true`, choose **Pay prizes**. Each unpaid Solaris prize is credited to the winner's player bank as the idempotent vault step `event-prize:<event id>:<place>`, so paying again after a timeout, a crash or a second press never credits anyone twice. Before each credit a `paying:<place>` intent is stored, and from then on that place's winner account and amount cannot change; a credit the bank did not confirm stays **pending** and the next **Pay prizes** finishes it with the same winner and amount. A bank too full to hold the prize is skipped and can be paid later. One payout runs per event at a time (two-minute lock), and saves wait while it runs.
3. **Add photos.** Up to 6 photos (PNG, JPEG or WebP up to 700 KiB) can be added after the results are saved. Each is re-encoded to a static WebP of at most 1280 px and 256 KiB, like submission evidence; only the re-encoded copy is stored and served.

Members see the page once the event is over and the results are published; until then it answers not found. **Prizes paid match the bank records**: a place counts as paid on the page, in the totals and in the bot feed only while the `paid:<place>` marker AND the winner's bank step both exist. A marker without its bank step shows as **Marked paid, but the winner's bank has no record of it** in the editor and is never shown to members as paid. The page also shows the event's attendance count and attendance rewards paid. It never shows Discord account IDs.

Links: the Community events card shows **See the results**, the calendar lists a **See the results** link under the event, and the event's Discord post gets a **See the results** button (the post is re-rendered after each save and by the minute scan).

The bot posts the results too (bot #135): `GET /api/v1/bot/events/results` lists published results of finished, published events changed in the last 14 days, newest first, with names, prizes, which places are paid, the attendance summary, the photo count, the results page link and `channelId` (`COMMUNITY_EVENTS_CHANNEL_ID`, the channel the event was announced in). Shared examples: `tests/fixtures/bot-api/event-results.json`.

Storage: the hash `arrakis:{community-events}:results:<id>` (`record` JSON, `paying:<place>` and `paid:<place>` markers) plus one key per photo, `arrakis:{community-events}:results-photo:<id>:<photo>`; no expiry. Deleting an event removes its results, and is refused while any results prize was paid or is pending (like attendance rewards). Audit events: `community.event_results_saved`, `community.event_prizes_paid`, `community.event_results_photo_added`, `community.event_results_photo_removed`. Admin API: `GET`/`POST /api/v2/admin/events/<id>/results` (actions `save`, `pay`, `photo-remove`; step-up) and `POST /api/v2/admin/events/<id>/results/photos` (multipart). Photos: `GET /api/v2/events/<id>/results/photos/<photo>` (signed-in members for published results; administrators of the events page also for unpublished ones).

## Repeating events (#205)

An event can repeat **Every week** or **Every month**, with an optional **Last day**. Each date is its own ordinary event with its own id, so sign-ups and the waiting list, attendance and payouts, results, the Discord post and the Discord Events tab entry all stay per date.

1. **Start a series.** In the event form choose **Repeats** and, if you like, a **Last day (optional, UTC)**. The event needs a start time. Saving makes it date 1 of the series; its id becomes the series id (`<id>`, later dates `<id>-2`, `<id>-3`, ...). An existing plain event can be made to repeat the same way.
2. **New dates appear by themselves.** The announcement minute scan (`startCommunityEventAnnouncements`) first runs `extendAllSeries`, which creates the next date once it is within the window: 15 days ahead for weekly events (two or three dates), 32 days for monthly (one or two). New dates copy the series content and are posted in that same scan. A date whose time already passed (the dashboard was down) is skipped, not created late. A series stops at its last day, after 520 dates, or when the 50-event limit is reached (logged; it carries on once there is room).
3. **Edit one date or all later dates.** Opening a date of a series shows **Apply changes to**:
   - **This date only** changes just that date and marks it as changed on its own (the staff list says **Repeating date, changed on its own**); later all-dates edits leave it alone.
   - **This and all later dates** makes this date the series' new starting point. Every later date that was not changed on its own moves to its new time (the same number of weeks or months on, the same length) and takes the new content; each keeps its own status. This is also where **Repeats** and **Last day** can be changed; choosing **Does not repeat** stops the series after this date. Later dates that no longer fit are deleted, except dates where members signed up, were marked present or were paid: those are kept as dates changed on their own.
4. **Delete.** **This date only** deletes just that date; the series never creates it again. **This and all later dates** deletes this date and every later date and ends the series; later dates with paid attendance rewards or paid results prizes are kept as the record, the same rule as a plain delete.

Monthly dates keep the first date's day of the month and move to the last day of shorter months (31 January, 28 February, 31 March), always in UTC like every other event time. The Community events page shows **Repeats: Every week** (or month) under the schedule.

Storage: every date carries `series` (`id`, `index`, `every`, `until`, `detached`) in its event record; the series itself is one field of the `arrakis:{community-events}:series` hash (rule, starting point, the content new dates copy and `lastIndex`, the highest date ever created, which only grows). Each change runs one Lua script that re-checks the revision of every date it touches and of the series, then writes them all, so an all-dates edit changes every date or none, and two dashboard instances extending the same series cannot create a date twice. Code: `features/events/series.ts` (browser-safe rules), `features/events/server/series-store.ts`; the admin API takes `repeat` and `scope` (`one` or `following`) on `save` and `scope` on `delete`. Saves are audited as before with `seriesId`, `scope` and the number of dates changed.

## Discord announcements

Set `DISCORD_BOT_TOKEN` and `COMMUNITY_EVENTS_CHANNEL_ID` to reuse the main bot. Publishing automatically posts a Components V2 container with the title, prize pool, schedule, entry instructions, and a dashboard link. Later saves update the same post. Drafts remain private; unpublishing replaces an existing post with a generic withdrawn notice.

A background scan starts with the dashboard and retries known failures once per minute without overlapping runs. The editor distinguishes confirmed announcements from pending or unknown outcomes. An uncertain first creation is never automatically resent. Announcement state and temporary locks use Redis; see [Discord announcements](../integrations/webhooks.md) for permissions, retention, migration, and recovery limits. No separate bot process is required.

### Discord Events tab

Published events with a start time are also listed in the Discord server's **Events** tab, kept in step with every edit and removed when the event is unpublished, cancelled, completed or deleted. The bot needs the **Create Events** server permission; see [Discord announcements](../integrations/webhooks.md#discord-events-tab).

### Sign-ups from Discord

While an event takes sign-ups (published, scheduled, not started, status Coming soon or Open for entries), its post carries **Join**, **Leave** and **My status** buttons and a **Going** line with the aggregate counts (never names). The post is sent with the main bot's token, so Discord delivers the presses to the bot (2.0.24 or later), which calls `POST /api/v1/bot/events/rsvp` with `BOT_API_TOKEN` and the presser's Discord user ID. Registrations are keyed by Discord user ID on the dashboard too, so a Join press and **Register for event** are the same seat, capacity and waiting list ([event registration](event-registration.md)). Every sign-up change, from either place, re-syncs the post; a busy or rate-limited edit is caught up by the minute scan. The buttons disappear when sign-ups close. The bot answers privately in the member's Discord language with their status and calendar links.

Reminders before the start are the bot's DMs at `EVENT_REMINDER_MINUTES` (with a **Leave event** button). Set `EVENT_REMINDER_CHANNEL_ID` to also post each reminder in a channel, mentioning the signed-up members.

## Community polls from Discord (bot #104)

Staff run community polls in Discord with the bot's `/poll`: a question with 2 to 10 answers, an end time and,
optionally, a role members need to vote. Each member has one vote and can move it until the poll closes. The
Community events page shows the polls under the events: every answer with its votes and share, who can vote, when the
poll closes or closed, the winning answer once it has closed, and a link to the Discord post. Votes are only cast in
Discord.

The bot keeps the votes. It sends the dashboard a snapshot of a poll when it starts, at most every 30 seconds while
votes come in, and when it closes: `POST /api/v1/bot/polls` with `{ guildId, poll: { id, question, options: [{ label,
votes }], role, status, createdAt, endsAt, closedAt, url } }` (bot token, 120 a minute). Only `DISCORD_GUILD_ID`'s polls
are kept (`saved: false` otherwise), `url` must be a `https://discord.com/channels/…` message link, and an open snapshot
that arrives after the closed one is ignored, so a closed poll never reopens. Snapshots live in Redis
(`arrakis:community-polls:v1`, one field per poll); the newest 50 by start time are kept and the page shows 20. When
Redis fails the route answers 503 and the bot sends the poll again with its next change or when it closes; the page
then shows a notice in place of the polls. No member names or voter lists reach the dashboard.

## Calendar apps

- `GET /api/v2/events/calendar.ics`: an iCalendar feed of every published event that has a start time (two hours long when no end is set; cancelled events are marked cancelled). Calendar apps fetch it without a sign-in, so it carries only what the Discord post already shows, never drafts, sign-ups or names. 30 requests per address per minute, cached five minutes.
- `GET /api/v2/events/<id>/calendar.ics`: one event as a downloadable file for Apple Calendar, Outlook and others.
- Google Calendar and Outlook (Outlook on the web: Outlook.com and Microsoft 365 accounts) links are prefilled "add event" pages; desktop Outlook and Apple Calendar take the `.ics` file. The subscribe link passes the feed as `webcal:` to Google, Apple Calendar and Outlook.
- Add to your calendar (#206): every link and file carries the event's start and end in UTC (`20270328T003000Z`, `2027-03-28T00:30:00Z`), never a wall-clock time with a time zone, so the calendar app shows the event at the right time in the member's own time zone, on both sides of a daylight saving change. Each entry links back to the event's card (`/events#<id>`): in the description, as the iCalendar `URL`, and as Outlook's location.
- Discord refuses a whole message when a link button's URL is longer than 512 characters (`DISCORD_LINK_URL_MAX`). Links for the Discord post and the bot's RSVP reply are built with that limit: when the full description would make a Google or Outlook link too long, the link carries only "Details and sign-up: <event link>", and when even that does not fit, the post has no calendar buttons rather than being refused. The page's own buttons keep the full description.

**Community events** shows a Subscribe row and per-event **Google Calendar**, **Outlook** and **Apple Calendar (.ics)** links next to the start and end in the member's local time; **Community calendar** shows the Subscribe row. The Discord post has the same three per-event links. The bot's RSVP reply (`POST /api/v1/bot/events/rsvp`) keeps only the Google and `.ics` links of the shared contract.

## APIs and verification

- `GET /api/v2/events`: published events for members.
- `GET /api/v2/events/calendar.ics`, `GET /api/v2/events/<id>/calendar.ics`: public calendar feed and file (see above).
- `GET`/`POST /api/v2/admin/events`, `GET`/`POST /api/v2/admin/events/<id>/attendance`: administrators only, step-up before every write; list, save, delete; mark attendance, pay.
- `POST /api/v1/bot/events/attendance`: bot only (`BOT_API_TOKEN`); body `{ eventId (or null for the current event), staffUserId, present: [Discord user ids] }`; answers counts only, never names.
- `GET /api/v1/bot/events/check-ins`: bot only (`BOT_API_TOKEN`); no parameters; the events whose check-in is open now (`id`, `title`, `startsAt`, `closesAt`, public `url`), never who signed up.
- `POST /api/v1/bot/events/check-in`: bot only (`BOT_API_TOKEN`); body `{ eventId, userId }`; answers `outcome` (`checked-in`, `already`, `not-signed-up`, `full`, `not-open`, `closed`) with the event's title, check-in times and reward per attendee; 404 `NO_EVENT` for an unknown, draft, cancelled or unscheduled event.
- `POST /api/v1/bot/events/rsvp`: bot only (`BOT_API_TOKEN`); body `{ eventId, userId, action: "join" | "leave" | "status" }`; answers the member's own status, aggregate counts and calendar links.

Unit and API tests cover validation, privileges, publication boundaries and conflict handling. Browser tests exercise the member page and the create/draft/publish/edit/delete workflow through the real API handlers with an isolated Redis protocol fixture. `tests/integration/redis-events.test.ts` exercises the Lua scripts against an explicitly configured disposable loopback Redis; use the existing `npm run test:integration` setup, never production storage.
