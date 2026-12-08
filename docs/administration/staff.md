# Staff backends (moderator, administrator, owner)

The dashboard has three staff tiers. A higher tier includes every lower one:

| Tier          | Who                                                                           | Backend  |
| ------------- | ----------------------------------------------------------------------------- | -------- |
| Owner         | `OWNER_DISCORD_USER_IDS` (user IDs) or a role in `OWNER_DISCORD_ROLE_IDS`     | `/owner` |
| Administrator | A role in `ADMINISTRATOR_DISCORD_ROLE_IDS`, or an owner-given dashboard grant | `/admin` |
| Moderator     | A role in `MODERATOR_DISCORD_ROLE_IDS`, or an owner-given dashboard grant     | `/mod`   |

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

- **Overview**: links to the tools, members who are timed out or banned, recent staff activity (moderation and
  member actions only), and the two-step setup.
- **Cases** (`/moderation`) and **Marketplace** (`/moderation/marketplace`): as before.
- **Members** (`/mod/members`): look up a member by Discord user ID: their name in the server, staff tier, whether they
  have a dashboard account and their access state. Moderators can:
  - keep **staff notes** (up to 50 per member, kept a year, visible to all staff);
  - **time out** a member for 1 hour, 6 hours, 1, 3 or 7 days with a reason;
  - **lift** a timeout or ban;
  - **sign out everywhere** (ends every session of that member).

A timeout or ban signs the member out at once and refuses sign-in (Discord or email) until it ends or is lifted; the
sign-in page says their access is paused by the server staff. It never touches Discord or the game. Staff can only act
on members below their own tier, never on themselves, and nobody can act on an owner.

## Administrator backend (`/admin`)

Everything moderators have, plus:

- **Site controls** (`/admin/site`): an **announcement banner** at the top of every page (information or warning,
  optionally hidden after 1 hour to 1 week), and **maintenance mode**: members see your message instead of the
  signed-in pages, while staff keep full access. Sign-in, public pages and APIs keep working.
- **Audit log** (`/admin/audit`): search the stored audit events by event name, member ID and outcome (needs
  `AUDIT_LOG_REDIS=true`).
- **Bans**: on `/mod/members`, administrators can also ban a member from the dashboard with no end date.
- The existing tools: health, Solaris transfers, weekly prizes, base backup converter and Redis backups
  (see [administrators](administrators.md)).

## Owner backend (`/owner`)

Everything administrators have, plus:

- **Overview**: how many owners, owner/admin/moderator roles and dashboard grants are configured, and a security
  checklist (your authenticator app, mandatory two-step, audit log storage, bot token, verified member role, lockdown,
  maintenance).
- **Staff** (`/owner/staff`): give a member dashboard **moderator** or **administrator** access without a Discord role
  (they must be in the server), with an optional note, or remove it. Removing a grant also signs them out.
- **Security** (`/owner/security`):
  - **Require an authenticator app** for every staff action (the same effect as `ADMIN_REQUIRE_TWO_STEP=true`, which
    still wins when set). Set up your own app first; the switch refuses otherwise.
  - **Emergency lockdown**: takes every staff tool away from moderators and administrators at once until an owner
    unlocks it. Owners keep access.
  - **Sign out granted staff** on every device.
  - **Download** the newest 500 audit events as JSON.

## Audit events

Every staff action is recorded through the [audit log](../features/audit-logs.md): `staff.member_lookup`,
`staff.member_note`, `staff.member_note_removed`, `staff.member_timeout`, `staff.member_ban`, `staff.member_lift`,
`staff.member_sign_out`, `staff.site_*`, `staff.grant`, `staff.revoke`, `staff.require_two_step`, `staff.lockdown`,
`staff.unlock`, `staff.sign_out_staff` and `staff.audit_export`, with the acting member and their tier. Refused actions
are recorded with outcome `denied`; refused sign-ins of restricted members as `auth.login_failed` with reason
`restricted`.

## Storage

Redis keys under the `{staff}` tag: `arrakis:{staff}:v1:settings` (banner, maintenance, lockdown, two-step switch),
`arrakis:{staff}:v1:grants`, `arrakis:{staff}:v1:restrictions` (expired timeouts drop out on the next read or write)
and `arrakis:{staff}:v1:notes:<user id>`. Locked out because a lockdown or a lost authenticator? An operator with Redis
access can delete `arrakis:{staff}:v1:settings` (it only holds the switches above).
