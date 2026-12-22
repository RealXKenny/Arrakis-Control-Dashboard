# Staff backends (moderator, administrator, owner)

The dashboard has three staff tiers. A higher tier includes every lower one:

| Tier          | Who                                                                           | Backend  |
| ------------- | ----------------------------------------------------------------------------- | -------- |
| Owner         | `OWNER_DISCORD_USER_IDS` (user IDs) or a role in `OWNER_DISCORD_ROLE_IDS`     | `/owner` |
| Administrator | A role in `ADMINISTRATOR_DISCORD_ROLE_IDS`, or an owner-given dashboard grant | `/admin` |
| Moderator     | A role in `MODERATOR_DISCORD_ROLE_IDS`, or an owner-given dashboard grant     | `/mod`   |

Running the bot too? Map its six staff roles to these tiers with [Staff roles](staff-roles.md).

Event-reviewer (`EVENT_REVIEWER_DISCORD_ROLE_IDS`) and backup-viewer (`BACKUP_VIEWER_DISCORD_ROLE_IDS`) roles stay
separate and are not part of this ladder.

Staff see a **Staff** section at the bottom of the sidebar (and the mobile menu) with Moderation, Administration and
Owner, each opening its pages as tabs. The menu is only a hint taken from the roles saved at the last Discord check;
every staff page and API call re-checks the tier with Discord (bot token, `GET /guilds/{id}/members/{user}`) and
answers 403 otherwise. Removing a role in Discord removes access on the next request. A dashboard grant only counts
while Discord confirms the member is still in the server. Owners named by user ID need a session for `DISCORD_GUILD_ID`.

## Step-up

Anything that changes someone's access, the site or the staff list needs a step-up for the current session, the same
as the admin tools: an authenticator code when the staff member has set one up (on `/mod`, **Two-step verification**),
otherwise a sign-in within the last 15 minutes. With `ADMIN_REQUIRE_TWO_STEP=true` or the owner switch below, an
authenticator app is mandatory for every staff tier. Notes and lookups need no step-up.

## Moderator backend (`/mod`)

- **Dashboard**: open, unassigned and oldest cases, new and closed cases this week, open cases by type, the case
  queue oldest first, a 14-day chart of new cases, restricted members, hidden or removed listings, staff activity per
  day and the latest staff actions (moderation and member actions only), a tool launcher, and the two-step setup.
- **Cases** (`/moderation`) and **Marketplace** (`/moderation/marketplace`): as before.
- **Members** (`/mod/members`): search by Discord name, server nickname, **character name** or Discord user ID, then
  open a member: their name in the server, character, last time seen on the dashboard, staff tier, whether they have a
  dashboard account and their access state, plus **one history**: Discord bans, unbans, kicks, timeouts and AutoMod
  actions (sent by the bot from the server's audit log), dashboard timeouts, bans, lifts, sign-outs and staff grants
  (from the audit trail, so `AUDIT_LOG_REDIS=true`), staff notes and when they signed up. Character names come from
  the member's own linked-character reads, so someone who never opened the dashboard is found by Discord name only
  (Discord's member search). Moderators can:
  - keep **staff notes** (up to 50 per member, kept a year, visible to all staff);
  - **time out** a member for 1 hour, 6 hours, 1, 3 or 7 days with a reason;
  - **lift** a timeout or ban;
  - **sign out everywhere** (ends every session of that member);
  - put the member on the **watchlist** (see below).

### Player watchlist (#171)

Staff who can open the Members page can put a member on the watchlist from the member's card: the in-game character
to look for (starts as the character the dashboard last saw for them), an optional note (up to 500 characters) and a
number of days (1 to 90, 14 by default). The **Watchlist** card under the search lists everyone on it, newest first,
with **Open** to jump to the member.

- The `weekly-races` worker's five-minute player directory crawl (the one the daily login streaks use) compares each
  watched character name (case and extra spaces ignored) with the characters reported `Online`. When a watched
  character goes from not online to online, the login time is recorded. It adds no Console reads of its own.
- Every staff member who can open the Members page right now (fresh Discord tier, owner lockdown and the page access
  choice for `mod-members` all apply) gets a **Watchlist** alert in their [actionable inbox](../features/actionable-inbox.md)
  for 24 hours after each login: "<character> logged into the game", the note and the end date, linking to
  `/mod/members?id=<user id>`. Members never see the source.
- Entries end by themselves after their days: the worker removes them and records `staff.watchlist_expired`. Adding
  and removing are recorded as `staff.watchlist_add` (with the days) and `staff.watchlist_remove`, and all three show
  on the member's history.
- Up to 200 entries. Adding a member who is already on the list replaces their entry and reports their next login
  again. A full list answers 409 until someone is removed. Watching is not an access change, so like notes it needs
  no step-up and works on any member.
- A status the directory does not report changes nothing; an unreadable status never looks like a logout. A
  character renamed in the game is no longer matched until the entry is updated.

A timeout or ban signs the member out at once and refuses sign-in (Discord or email) until it ends or is lifted; the
sign-in page says their access is paused by the server staff. It never touches Discord or the game. Staff can only act
on members below their own tier, never on themselves, and nobody can act on an owner.

## Administrator backend (`/admin`)

Everything moderators have, plus:

- **Dashboard**: players online with 24-hour and 7-day peaks and an hourly chart, every service status check with its
  30-day uptime and the latest status changes, the bot check-in, sign-ins and refusals per hour (24 hours), the audit
  event mix, dashboard memory, event-loop delay, upstream errors and background workers, Solaris in circulation and the
  richest characters (from the cached Solaris board, never a fresh crawl), transfers and weekly prizes waiting for an
  administrator, and a launcher for every admin tool.
- **Site controls** (`/admin/site`): an **announcement banner** at the top of every page (information or warning,
  optionally hidden after 1 hour to 1 week), and **maintenance mode**: members see your message instead of the
  signed-in pages, while staff keep full access. Sign-in, public pages and APIs keep working.
  **Large trades** (#168): bank trades where both sides together move at least this many Solaris need a second
  confirmation from both players (see [Player bank](../features/bank.md)). Whole Solaris, 1 to 14 digits; **Turn off**
  removes it. Saves are recorded as `staff.site_large_trade`.
  **Feature switches** (#211): switch the **Casino**, **Player bank**, **Bounties** or **Poker Activity** off for
  everyone, and back on, without a restart. A switched-off feature leaves every menu (sidebar, top bar, mobile drawer,
  phone tab bar, command palette) and its tabs (`/pvp?tab=bounties`, `/guild?tab=bank`); its pages show "This feature
  is turned off by the administrators right now" (the poker Activity answers not found); and every API call under its
  paths answers 503 `FEATURE_OFF`, including the bot's `/api/v1/bot/bank`, `/api/v1/bot/bank-trades` and
  `/api/v1/bot/bounties` (and `/api/v1/bot/duel` when the casino or the bank is off), so `/bank`, `/trade` and the bounty commands in Discord are refused too. The bank switch
  covers the player bank, trades, auctions, recurring transfers and guild banks. Background workers keep running, so
  transfers, auctions, recurring payments, bounty refunds and casino rounds already under way still settle, and staff
  tools such as `/admin/transfers` stay open. Rewards other features pay into the bank (streaks, races, events) still
  arrive and show once the bank is back on. A switch can only close a feature; it never opens one that its server
  setting (`BANK_ENABLED`, `POKER_ACTIVITY_ENABLED`) keeps closed, and the page says when that is the case. Switches
  live in the site settings record (`featuresOff`, who and when) with its 10-second cache, so a change reaches every
  instance within about ten seconds; if the settings cannot be read, every feature counts as on. Members already on a
  casino or bank page keep the open page until they leave the section, but its actions are refused at once. Changes
  are recorded as `staff.site_feature` with the feature and `on`. Code: `features/staff/feature-switches.ts`
  (browser-safe list and API paths), `features/staff/server/feature-switches.ts`, checked in `route()`
  (`src/server/http.ts`) and `runPagesApiHandler` (`src/server/pages-api.ts`).
- **Audit log** (`/admin/audit`): filter the stored audit events by action (part of the event name), person (Discord
  ID), outcome and a date range (whole New York days, both ends included). Filters combine and are kept in the page
  address, so a reload or a shared link opens the same list. **Download CSV** exports exactly the filtered list
  (newest first, at most 500 rows; columns `id`, `at_utc`, `event`, `outcome`, `actor`, `details`; no network
  addresses; cells that start with `=`, `+`, `-` or `@` get a leading apostrophe so spreadsheets never run them).
  Each request reads at most the 5,000 newest events in the chosen date window, so narrow the dates to reach older
  events. Every download is recorded as `staff.audit_export`. Needs `AUDIT_LOG_REDIS=true`.
- **Bans**: on `/mod/members`, administrators can also ban a member from the dashboard with no end date.
- The existing tools: health, Solaris transfers, weekly prizes, base backup converter and Redis backups
  (see [administrators](administrators.md)).

## Owner backend (`/owner`)

Everything administrators have, plus:

- **Dashboard**: a security score out of 100 weighted over your authenticator app (20), mandatory two-step (20), audit
  log storage (15), verified member role (15), bot token (10), scheduled backups (10), lockdown off (5) and maintenance
  off (5); the staff roster (owners by user ID and dashboard grants, with whether each is still in the server); Discord
  roles configured per tier; staff actions per day and per person over 14 days and refused staff actions; and which
  optional integrations are configured (on/off only, never values).
- **Staff** (`/owner/staff`): give a member dashboard **moderator** or **administrator** access without a Discord role
  (they must be in the server), with an optional note, or remove it. Removing a grant also signs them out. The same
  page has **Page access** (see below).
- **Security** (`/owner/security`):
  - **Require an authenticator app** for every staff action (the same effect as `ADMIN_REQUIRE_TWO_STEP=true`, which
    still wins when set). Set up your own app first; the switch refuses otherwise.
  - **Emergency lockdown**: takes every staff tool away from moderators and administrators at once until an owner
    unlocks it. Owners keep access.
  - **Sign out granted staff** on every device.
  - **Download JSON** on the audit log: the filtered list with every stored field (the newest 500 events when no
    filter is set).
- **Database** (`/owner/database`): a read-only browser for the dashboard's Redis and the bot's PostgreSQL. See
  [Database viewer](database-viewer.md).

## Page access (choose which tier opens each page)

On `/owner/staff`, **Page access** lists every moderation and administration page with the lowest tier that can open
it: Moderator, Administrator or Owner. Higher tiers always open it too. **Save page access** (step-up needed) stores
the table; **Use the defaults** then Save puts every page back to how it was before (moderator for `/mod` and
`/mod/members`, administrator for every `/admin` page).

| Page                  | Default       | API routes that follow it                                                    |
| --------------------- | ------------- | ---------------------------------------------------------------------------- |
| `/mod`                | Moderator     | none of its own (its readings load on the server)                            |
| `/mod/members`        | Moderator     | `/api/v2/staff/member`                                                       |
| `/admin`              | Administrator | none of its own                                                              |
| `/admin/site`         | Administrator | `/api/v2/staff/site`                                                         |
| `/admin/audit`        | Administrator | `/api/v2/staff/audit` and `/audit-export` only when set to Owner (see below) |
| `/admin/health`       | Administrator | `/api/v2/admin/health`                                                       |
| `/admin/bot`          | Administrator | `/api/v2/admin/bot`                                                          |
| `/admin/transfers`    | Administrator | `/api/v2/admin/transfers`, `/api/v2/admin/bank-transfers`                    |
| `/admin/events`       | Administrator | `/api/v2/admin/events` and attendance                                        |
| `/admin/rules`        | Administrator | `/api/v2/admin/rules`                                                        |
| `/admin/prizes`       | Administrator | `/api/v2/admin/prizes`, `/api/v2/admin/race-prizes`                          |
| `/admin/base-backups` | Administrator | `/api/v2/admin/base-backups`                                                 |
| `/admin/backups`      | Administrator | `/api/v2/admin/backups`                                                      |

How it works:

- The page and the API routes behind it read the same choice (`staffPageGateFor` and `requireStaffPageApi` in
  `features/staff/server/`), so a page that a tier cannot open also refuses that tier's API calls, and a page opened
  to moderators works for them end to end. The Staff menu shows each link only to the tiers that open it.
- Changes apply without a restart: the instance that saves uses them at once, other instances within 10 seconds (the
  site settings cache).
- **Owners can never lock themselves out.** The owner pages (`/owner`, `/owner/staff`, `/owner/security`,
  `/owner/database`) are not in the table and always stay owners only, and owners open every page whatever is chosen.
  The lowest tier you can pick is Moderator, so no staff page can be opened to members.
- The audit log keeps its narrower rules: moderators only ever read moderation and member-action events, and the CSV
  export stays administrator and up. Setting the Audit log page to Owner closes the audit API to everyone below owner.
- Actions inside a page keep their own checks. For example, opening `/mod/members` to moderators never lets them ban
  (administrators only) or act on a tier at or above their own, and restarting the bot on `/admin/bot` stays owner only.
- The emergency lockdown still wins: while it is on, nobody below owner opens any staff page.
- Every save is recorded as `staff.page_tiers` with the pages that changed (`page:old>new`).

## Audit events

Every staff action is recorded through the [audit log](../features/audit-logs.md): `staff.member_lookup`,
`staff.member_note`, `staff.member_note_removed`, `staff.member_timeout`, `staff.member_ban`, `staff.member_lift`,
`staff.member_sign_out`, `staff.watchlist_add`, `staff.watchlist_remove`, `staff.watchlist_expired`, `staff.site_*`, `staff.grant`, `staff.revoke`, `staff.require_two_step`, `staff.lockdown`,
`staff.unlock`, `staff.sign_out_staff`, `staff.page_tiers`, `staff.audit_export`, `staff.status_incident`, `owner.database_redis_key`,
`owner.database_postgres_rows`, `owner.database_redis_csv` and `owner.database_postgres_csv`, with the acting member and their tier. Refused actions
are recorded with outcome `denied`; refused sign-ins of restricted members as `auth.login_failed` with reason
`restricted`.

## Storage

Redis keys under the `{staff}` tag: `arrakis:{staff}:v1:settings` (banner, maintenance, lockdown, two-step switch, page access choices),
`arrakis:{staff}:v1:grants`, `arrakis:{staff}:v1:restrictions` (expired timeouts drop out on the next read or write)
`arrakis:{staff}:v1:notes:<user id>`, `arrakis:{staff}:v1:directory` (hash: user id → Discord names and character seen,
for search), `arrakis:{staff}:v1:watchlist` and `arrakis:{staff}:v1:watchlist-seen` (hashes: user id → entry and
what the worker last saw; no key expiry, entries end by their own date) and `arrakis:{staff}:v1:discord-actions:<user id>` (up to 100 Discord moderation actions, kept a year).
The bot sends those with `POST /api/v1/bot/moderation-events` (`BOT_API_TOKEN`; the bot needs View Audit Log). Player
warnings from `/moderation warn` and their removal (bot 2.1.1, `warn` and `warning-removed`, with the points in the
reason) arrive the same way and show on the member's history. Player
report verdicts recorded in Discord (bot 2.0.28) arrive through `POST /api/v1/bot/player-reports` as one
`moderation.player_report` audit event each (verdict, reporter, reported name, staff note cut to 200 characters,
moderator); a report that named a Discord member shows on that member's history. Each report id is kept once under
`arrakis:{staff}:v1:player-report:<id>` for a year, so the bot can resend safely. The verdict needs the audit log in
Redis (`AUDIT_LOG_REDIS=true`) to show in the app. Locked out because a lockdown or a lost authenticator? An operator with Redis
access can delete `arrakis:{staff}:v1:settings` (it only holds the switches above; page access goes back to the
defaults too).

## Dashboards and missing data

Each dashboard reads its sources in parallel with a short deadline. A source that is slow, failing or not configured
(for example the audit log without `AUDIT_LOG_REDIS=true`) shows a note in its panel instead of holding up the page.
Charts that use the audit log need it stored in Redis.

The Discord panels (tickets, honeypot and staff applications on the moderator dashboard; members, messages,
suggestions, giveaways, levels, reminders and voice rooms on the admin dashboard) come from the bot, which sends
only counts every 5 minutes to `POST /api/v1/bot/stats` once its `DASHBOARD_URL` and `DASHBOARD_API_TOKEN` are set
(bot 2.0.24 or newer). The owner dashboard lists the feed under integrations; it shows as off after 20 minutes
without a reading.
