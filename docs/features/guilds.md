# Guilds

## Purpose

Browse guilds, manage your own roster, publish a recruitment listing and talk to the dashboard administrators.

## Guild noticeboard

The My guild roster page includes a private noticeboard for freshly verified current guild members. Leaders can edit the message of the day and priorities, create or edit announcements, pin important posts and confirm removals. The daily message stays until a leader changes it; it does not reset at midnight. Announcements render as plain text, with author names and local timestamps.

Each guild keeps at most 20 announcements, with 5 pinned; titles allow 100 characters, announcement text 3,000, and the daily message and priorities 1,000 each. Inactive boards expire 90 days after their last successful update and are removed when the guild is disbanded through the dashboard. Reads do not extend retention.

Every read and save rechecks linked-character pawn/controller IDs against the current Console roster. Only role 100 can save. Failed verification hides private data, and stale edits return a conflict instead of overwriting another leader's update. Failed saves keep the draft; use Refresh noticeboard to load the latest revision before deliberately saving again. There is no automatic save retry, polling or Discord announcement delivery for this first stage.

## Operations planner

Open **My guild → Operations** (`/guild?tab=operations`) to plan spice runs, Deep Desert trips, boss runs or other guild activities. Verified leaders can create or edit future runs, set a meeting point and notes, allocate pilot/scout/escort/harvester/support slots, mark runs completed or cancelled, remove sign-ups and confirm removal of old plans. Current members can read the schedule, join a role, switch roles or withdraw before the run starts. Sign-ups show the last verified character name; members who leave the guild cannot act, and leaders can remove their old sign-ups to free slots.

Times are entered in the device's timezone, stored in UTC and displayed in each viewer's local timezone. A run must start in the future within one year and last no more than 24 hours. The schedule has Upcoming and active / Past and closed filters, with manual refresh. The server closes sign-ups and withdrawals at the start time. Changing an operation keeps existing sign-ups; tell members about changed times or meeting points yourself. Occupied roles cannot be removed or reduced below their current sign-up counts.

Each guild keeps at most 20 operations, with 50 slots per operation across six distinct roles (pilot, scout, escort, harvester, support and supplier). Waitlists with explicit seat invitations, readiness cards, role briefings, private waypoints, convoy plans and after-action reports are described in [guild operations and logistics](guild-logistics.md). One freshly verified character can hold one role per operation; linking another dashboard account to the same character does not add a second reservation. Atomic revision checks protect the last role slot and prevent stale edits. Conflicts require explicit refresh; failed saves and refreshes keep the current draft, and writes never retry automatically. Views use opaque sign-up IDs and an own-signup flag, without Console player IDs.

Operations stay private to verified members. Management requires a fresh role-100 check on every request. Guild records use bounded Cluster-compatible Redis storage, are removed on dashboard disbanding, and have retention refreshed by changes and extended to cover scheduled runs plus 90 days. Reads do not extend retention. Planning does not move items, currency or characters, send Discord announcements or reminders, or synchronize an external calendar.

## Resource requests

Open **My guild → Resources** (`/guild?tab=resources`) to ask guildmates for materials and arrange deliveries. Current members can create requests with a whole quantity, unit, drop-off point, notes and priority. The requester or a freshly verified leader can edit, cancel or remove a request. Existing pledges lock its material and unit, and the requested quantity cannot fall below what is already pledged.

Suppliers can volunteer a quantity, update or withdraw an outstanding promise, and report delivery after delivering resources in game. The requester or a leader reviews the claim and confirms actual receipt, returns it to promised for correction, or releases an unconfirmed pledge. Even a leader cannot confirm their own delivery. Reported amounts do not count as received until confirmed. Once confirmed deliveries cover the requested amount, the request becomes fulfilled automatically and appears under Completed and cancelled. Confirmed receipts stay recorded; the same supplier can pledge another partial delivery while resources are still needed.

Quantities remain exact whole-number strings of up to 18 digits. The guild retains at most 20 requests, each character may keep 5 open requests, and a request retains up to 20 pledge/delivery records. One character may hold one outstanding pledge per request, including across linked dashboard accounts. Atomic UUID revision checks prevent over-pledging and stale edits. Failed saves and refreshes preserve request and pledge drafts; refresh manually before deliberately retrying, without automatic write retries. Open requests sort urgent first, then newest first.

Every read and action rechecks linked-character membership. Responses use display names, opaque pledge IDs and caller-relative ownership flags, without Console player IDs. Only the requester or leader can manage someone else's pending pledge; confirmed deliveries cannot be edited individually. Inactive guild resource records expire 90 days after the last successful change, reads do not extend retention, and dashboard disbanding removes them. This tracker records coordination only: it never transfers inventory or currency, verifies physical delivery through Console, or sends automatic announcements.

## Shared base directory

Open **My guild → Bases** (`/guild?tab=bases`) to find private guild locations. Current members can search by name, location, contact, instructions or notes, and filter by map, purpose and active/archived status. Search stays in the browser and is not placed in URLs. Listings cover Hagga Basin and Deep Desert, with headquarters, storage, crafting, staging, outpost or other purposes.

Freshly verified leaders can create and edit a name, location/grid reference, contact person, access instructions and optional notes. They can archive outdated directions, restore them after checking details, or confirm removal. Editing an archived listing keeps it archived. These are manually maintained directions: a listing does not verify base ownership, grant game permissions, publish a marketplace blueprint or import a base. Confirm current details with the listed contact before travelling.

Every read verifies current linked-character membership; each change rechecks role 100. Records expose verified editor names and timestamps, without account or Console character IDs. The directory retains at most 50 listings, with 32 KiB per record and 16 KiB mutation bodies. Atomic UUID revisions prevent stale overwrites and concurrent quota overruns. Failed saves keep drafts; failed verification hides private details while retaining the draft for a successful refresh. Refresh explicitly before retrying; writes never retry automatically. Inactive directories expire 90 days after their last successful change, reads do not extend retention, and dashboard disbanding removes the directory.

## Recruit onboarding

Open **My guild → Onboarding** (`/guild?tab=onboarding`) for the guild's welcome message, rules, useful locations and checklist. Leaders maintain up to 20 checklist items, assign a different current member as mentor (or clear an assignment), review retained progress and confirm removal of old progress records. Members mark or undo their own checklist items and explicitly acknowledge the current guild rules. These are self-reported coordination records; they never change guild ranks or game access. Mentor assignments do not send automatic messages or grant access to another recruit's progress.

Members see the guide, their own progress and mentor; only freshly verified leaders see the progress overview and assignment controls. Every read and write verifies linked-character membership by roster IDs. Progress uses a guild-specific character reference, so multiple dashboard accounts linked to the same character share a record. Names never authorize access. Departed mentors appear unavailable; leaders can remove former members' progress. Welcome/location edits preserve progress, while edited or removed checklist items lose their completion marks and changed rules require a new acknowledgment. Unchanged items retain their marks.

Onboarding keeps at most 200 progress records and accepts a verified roster of up to 500 members. The guide allows 2,000-character welcome/location text, 4,000-character rules and 200 characters per checklist item. All records share a bounded 256 KiB Redis document with atomic UUID revision checks. Concurrent changes return a conflict instead of losing progress. Failed saves and refreshes preserve guide drafts; failed refresh verification hides private information. Refresh explicitly before retrying, without automatic write retries. Inactive guild onboarding expires together 90 days after the last successful change; reads do not extend retention, and dashboard disbanding removes the document.

## Guild polls

Open **My guild → Polls** (`/guild?tab=polls`) to choose times, projects or objectives. Freshly verified leaders publish a question, optional details, 2–10 distinct choices and a future closing time within 90 days. Times are entered in the device timezone, stored in UTC and displayed locally. Published questions, choices and deadlines stay fixed so existing votes retain their meaning. Leaders can close voting early without reopening, or confirm removal of a poll and its votes.

Current members hold one single-choice ballot per verified character, including across linked dashboard accounts. They may change choices or withdraw before closing. Every request rechecks current membership; departed members cannot act, but their existing votes remain counted. Members see aggregate totals and percentages plus their own choice, without voter names or IDs. Choices are stored privately server-side; this is not a secret-ballot system. Refresh manually to see other members' latest votes. The interface moves elapsed polls into Closed polls, and the server enforces deadlines again in Redis at commit time so delayed requests cannot vote after closing.

Each guild retains at most 20 polls with 500 voters and 128 KiB per poll. Atomic UUID revisions prevent duplicate ballots, stale overwrites and concurrent quota overruns. Conflicts require explicit refresh; failed saves/refreshes preserve creation drafts and never retry automatically. Failed refresh verification hides private information. Retention is refreshed by changes and covers at least the scheduled closing time plus 90 days; reads do not extend it. Dashboard disbanding clears all polls. Polls never automatically schedule operations, spend resources, change ranks/permissions or send announcements.

## Discord reminders

The guild leader opens **Operations → Discord reminders** to turn on reminders from the Arrakis bot (the dashboard needs `BOT_API_TOKEN`, and the bot needs `DASHBOARD_URL` plus the same token as `DASHBOARD_API_TOKEN`). Settings, per guild:

- Up to three reminder times before each scheduled operation, from 5 minutes to 2 days (default 60 and 10 minutes).
- **Direct message** to each member signed up, or **post in a Discord channel** (by channel ID) mentioning them.
- Tell sign-ups when the leader changes the operation's time or meeting point, or cancels or deletes it.
- With channel posts, announce when a guild poll opens and when it closes.

Members see a one-line summary of what is on. Sign-ups hold game member IDs, so the dashboard remembers which Discord account used each member ID when someone opens the guild's operations (kept 90 days); a member who never opened them is not mentioned. Members who registered for a published community event get a Discord DM at `EVENT_REMINDER_MINUTES` (default `60,10`, `0` turns it off).

The dashboard never contacts Discord. The bot reads `GET /api/v1/bot/reminders` (Bearer `BOT_API_TOKEN`) every minute, posts each item once (it remembers item IDs) and skips reminders more than 15 minutes late and announcements more than 2 hours old, so a bot that was offline does not send stale reminders. The feed holds Discord user IDs of the members to remind and nothing else about them. Redis keys: `arrakis:{guilds}:discord-reminders:v1:settings`, `:members:<guild>` and `:changes:<guild>` (one day).

## Guild events on the calendar (#128)

When scheduling an operation, the leader (or a rank with the **events** permission) can tick **Guild event: show it on
every member's calendar**. A guild event is an ordinary operation (role slots, sign-ups, briefings and reports all work
the same) with these differences:

- Every current member sees it on the [community calendar](community-calendar.md) and in their private
  [My events calendar](community-calendar.md#my-events-calendar-162) feed, signed up or not. Its card in the planner
  and its calendar entry say **Guild event**.
- The inbox alert for it counts as addressed to the member (the **Mentions** filter shows it).
- When the guild has Discord reminders on, its reminders and its time, meeting-point and cancellation notices go to
  every member the dashboard can reach (a member who has opened the guild's operations) who is still on the guild
  roster, plus the sign-ups. The roster comes from the shared guild roster index (re-read at most every 10 minutes);
  when it cannot be read, only the sign-ups are reminded, never someone who may have left. In channel mode the post goes
  out even when nobody can be mentioned.
- Nothing leaves the guild: the calendar and the feed read guild events only after the same fresh linked-character and
  roster check as sign-ups, and only for the guild the member is in now.

The flag is stored on the operation (`calendar: true`; absent means an ordinary operation, so existing operations are
unchanged) and can be switched on or off while the operation is still scheduled.

## From Discord (`/guild`, #69)

The bot's `/guild` command shows a member's guild at a glance: how many guildmates are online (with up to 10 names), the guild bank balance, the next three scheduled operations and this week's guild wars standing. It reads `POST /api/v1/bot/guild-overview` (`features/bot/server/guild-overview.ts`, gathered in `features/guilds/server/overview.ts`).

- The bot sends only the Discord member who ran the command. Their character comes from a fresh Discord adapter link check and their guild from the same shared roster index as the portal (`guildOfCharacter`). Membership is then verified against the live roster with `requireGuildMember`, as on this page, before any guild-private detail is read. A member the live roster no longer lists gets "no guild".
- Each section is read on its own; one that cannot be read (for example the online list during a Console hiccup) comes back `null` and the rest still answers. The bank is only included while `BANK_ENABLED` is on. The online list (`GET /api/players?status=online`) is shared for one minute.
- Refusals: `NOT_LINKED` (409), `WRONG_GUILD` and `RESTRICTED` (403). An unreadable link, guild index or roster answers 503.

## Pages

| Page            | Route     | Who                                                                            |
| --------------- | --------- | ------------------------------------------------------------------------------ |
| Guild directory | `/guilds` | Everyone signed in: published recruitment listings and your application status |
| My guild        | `/guild`  | Your roster; leaders also get Settings (listing, rank permissions) and support |

## Roles and permissions

Every guild tool re-reads the Console roster on each request and matches your linked character (pawn or controller ID) to a row.
That row's role decides what you can do. Cached names or IDs never authorize edits, and Console writes are never retried.

| Rank    | Console role | Notes                                                                                               |
| ------- | ------------ | --------------------------------------------------------------------------------------------------- |
| Leader  | 100          | Cannot be removed or demoted from the dashboard; always holds every permission below                |
| Officer | 50           | Can be demoted; promoting an Officer transfers leadership and requires typing `TRANSFER LEADERSHIP` |
| Member  | 1            | `add member` accepts roles 1 to 99                                                                  |

Any other role number the Console reports is treated as a member with no management permissions.

### Rank permissions (#116)

The leader chooses what Officers and Members may manage on **My guild → Settings → Rank permissions**. Naming an officer is the
existing **Promote** action on the roster. The leader's own column is fixed: the leader can always do everything.

| Permission   | What it unlocks                                                                                                                      | Default     |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------ | ----------- |
| Guild bank   | Withdraw from the guild bank, see every request, approve or decline members' withdrawal requests ([bank](bank.md))                   | Officers    |
| Projects     | Leader actions in Projects, Stockpile, Crafting directory and Commissions ([guild projects](guild-projects.md))                      | Leader only |
| Recruits     | Read and answer applications (accepting invites the player in game), applicant chat, and onboarding management                       | Leader only |
| Guild events | Create, edit, cancel and complete operations, save operation templates, manage sign-ups, briefings, convoys and after-action reports | Leader only |

The defaults match what each rank could do before ranks became configurable, so upgrading changes nobody's access.

Fleet dispatch management (booking or withdrawing other members' vehicles), Landsraad targets, guild settings, the roster and disbanding stay with the leader.

How it is enforced:

- Settings are one JSON document per guild (`arrakis:{guilds}:ranks:<guildId>`), saved whole by the freshly verified leader
  through `POST /api/v2/guilds/[guildId]/ranks` with a UUID revision check (`GUILD_RANKS_CONFLICT`, 409, when another tab saved
  first). It has no expiry and is deleted when the guild is disbanded. Saves are audited as `guild.ranks_updated`.
- `GET /api/v2/guilds/[guildId]/ranks` lets any current member see the rules and what their own rank may do; only the leader sees
  who saved last.
- Each tool checks its own permission on every request (`requireGuildMember().permissions` for App Router tools,
  `requireGuildPermission()` for the application inbox and applicant chat). A refused action answers `GUILD_PERMISSION_REQUIRED`
  (403).
- If the settings cannot be read (Redis outage or a corrupt document), Officers and Members get **no** management permission for
  that request rather than the defaults, so an outage can never hand back something the leader removed. The leader is unaffected.
- A permission never changes an in-game rank or grants anything in the game. Contributions still need a reviewer other than the
  contributor, and requesters still confirm their own commissions.

Still leader-only (not delegable in this version): guild settings and the recruitment listing, logo, roster changes (add, promote,
demote, remove), disband, rank permissions themselves, noticeboard, polls, shared base directory, Discord reminders, logistics
(templates, fleet, Landsraad) and resource-request management.

## Leader actions (`/guild`)

- **Add member** by player ID, **promote / demote**, **remove**, with the member's expected rank checked so stale screens cannot
  change the wrong person (`GUILD_MEMBER_CHANGED`).
- **Disband guild** requires typing `DISBAND GUILD`, deletes the Console guild and all of the guild's dashboard data (listing,
  logo, applications, chats, support thread) together.
- **Settings:** recruitment listing text, contact, published flag, application questions, logo ([recruitment](guild-recruitment.md)),
  and rank permissions. The public guild name always comes from the Console's record for the guild ID; leaders cannot publish a
  different name.
- **Applications** are on the **Onboarding** tab for the leader and any rank given the Recruits permission.
- **Support:** a private conversation between the leader and the dashboard administrators (100 messages of 1000 characters, 90 days).

All guild changes are audited (`guild.add`, `guild.remove`, `guild.promote`, …, `guild.settings_updated`).

## Limitations

Guild data lives in Redis under one hash tag (`{guilds}`); in Cluster mode it sits on one shard. Rank changes may need the player to
log in again to take effect in-game (the Console reports `relogRequired`).

## Troubleshooting

`GUILD_LEADER_REQUIRED` (403): your linked character is not the leader, or the Console is unreachable
(`PLAYER_VERIFICATION_UNAVAILABLE`, 503). Check the character link and key scopes.

`GUILD_PERMISSION_REQUIRED` (403): your rank does not hold the permission this tool needs. Ask the leader to change
**Settings → Rank permissions**, or check that Redis is reachable (permissions are withheld while the settings cannot be read).

## Related

[Recruitment](guild-recruitment.md) · [API: guilds](../api/guilds.md) · [Notifications](notifications.md)

## Export guild data

Under **My Guild**, **Download as JSON** saves the roster, noticeboard, checklists, projects, resource requests, operations and polls that you can already see. A section that cannot be read is named in the file. The guild bank has its own CSV download.
