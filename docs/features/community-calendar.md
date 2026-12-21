# Community calendar

Signed-in members can open the calendar from Community. It combines published events with start times, the current linked character's own guild-operation signups, their guild's events (operations a leader marked
**Guild event**, #128, shown whether or not they signed up; see [Guilds](guilds.md#guild-events-on-the-calendar-128)), and active countdowns from the Console restart queue. Scheduled event details include only the caller's own registration/waiting-list status; unreadable registration state is reported separately. Agenda, week and month views use the viewer's local timezone and can be filtered by category. An event without a start time remains on the Community events page and is counted as unscheduled rather than placed on a guessed date.

Guild commitments require a fresh linked-character and roster membership check on every navigation. A failed check hides those commitments and reports that they could not be verified. The calendar does not send signups, expose signup rosters, store snapshots or grant game permissions. Events, operations and restart data are read independently; a failed source is shown explicitly. The active queue is a snapshot and a page reload is needed to see a reschedule or cancellation. Daily and IP-change restart schedules are not represented by the queue.

Published event records do not provide a confirmed-versus-tentative flag, so the calendar labels their state as unspecified rather than guessing. Items are ordered by start time and exact source-scoped identities are deduplicated; the calendar does not guess that differently identified records represent the same activity. The actionable inbox includes scheduled published events for the next seven days and active queued restarts for the next 24 hours, using the existing per-account notification preferences. Daily/IP-change schedule integration remains unavailable because the Console exposes command output rather than a trustworthy structured next-run timestamp.

## My events calendar (#162)

Above the public **Subscribe** row, members can create a private **My events calendar** link: an iCalendar feed
(`/api/v2/calendar/personal/<token>.ics`) with only the community events they joined (registered, or on the waiting
list as `TENTATIVE`), the guild operations they signed up for and their guild's events (#128). Leaving an event or an operation removes it from the
feed at the calendar app's next refresh (the feed asks for hourly refreshes). Subscribe through Google Calendar, Apple
Calendar/Outlook (`webcal:`) or by pasting the link.

- **Reset link** replaces the secret at once; the old link answers 404 from that moment. **Turn off** deletes it.
- The link carries a 256-bit random token. Redis keeps its SHA-256 (`arrakis:{calendar-feed}:token:<hash>`, value: the
  owner's Discord ID) and the owner record (`arrakis:{calendar-feed}:owner:<id>`: hash, AES-GCM sealed token with an
  `AUTH_SECRET`-derived key, creation time). Both expire after 90 days without a read; every read extends them. A
  changed `AUTH_SECRET` makes the stored copy unreadable, so the page offers a new link.
- Calendar apps cannot sign in, so every read re-checks the owner with Discord: still in the server (503 when Discord
  cannot confirm, so apps keep their last copy), still holding `VERIFIED_MEMBER_ROLE_ID` when set, and not restricted
  by staff (404 otherwise). Guild operations use the same fresh linked-character roster check as the calendar page;
  when it fails, operations are left out rather than the whole feed failing. An unreadable registration fails the feed
  (503) instead of serving a shorter list.
- Responses are `private, no-store`, `Referrer-Policy: no-referrer` and `noindex`. No other member's name, roster or
  sign-up count is in the feed. Requests are limited to 30 per address per minute; link changes to 6 per member per
  minute and are audited as `calendar.feed_updated` (action only).
- `GET /api/v2/calendar/personal-feed` returns the member's link (or `{ enabled: false }`);
  `POST` with `{ "action": "create" | "reset" | "remove" }` (same origin, 256-byte body) changes it.

Browser verification covers a guild event shown to a member who never signed up and hidden from someone outside the guild (#128), authenticated access, populated and unavailable sources, another member's inability to see a personal operation, local-time rendering, keyboard controls, category filters, 320–1920px layouts and automated accessibility checks.
