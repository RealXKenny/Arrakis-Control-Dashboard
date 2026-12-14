# Administrators

The `/admin` area holds operator tools that members never see: the health overview, stuck Solaris transfers,
unconfirmed weekly prize payments, marketplace moderation, site controls, the audit log and backup status. Since 2.0.24
it is part of three staff tiers (owner > administrator > moderator) and shows in the sidebar's Staff section for staff;
see [staff backends](staff.md). Every page and API call re-checks access on its own.

## Who is an administrator

Set `ADMINISTRATOR_DISCORD_ROLE_IDS` to one or more comma-separated Discord role IDs. A member is an administrator
while they hold one of those roles in `DISCORD_GUILD_ID`, checked freshly with the bot token on every admin page load
and API call (the same check moderator and backup-viewer roles use). Removing the role in Discord removes access on the
next request.

Administrators are also moderators (cases, marketplace, members), and owners are also administrators. Event review and
backup evidence stay separate roles. Owners can also give a member administrator access on `/owner/staff` without a
Discord role. With no role, grant or owner, nobody is an administrator and the admin API answers 403.

## Step-up before changing anything

Reading admin screens needs only the role. Actions that change data (resolving a transfer, hiding or removing a
listing) also need a **step-up** for the current session:

| Situation                                          | What counts as a step-up                                                                                             |
| -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Two-step verification is on for this administrator | A code from the authenticator app (or a recovery code), entered on this device. Unlocks this session for 15 minutes. |
| Two-step is off and `ADMIN_REQUIRE_TWO_STEP=false` | A sign-in within the last 15 minutes.                                                                                |
| Two-step is off and `ADMIN_REQUIRE_TWO_STEP=true`  | Nothing: the administrator must turn on two-step first.                                                              |

The unlock belongs to one session; other devices of the same administrator stay locked. **Lock administrator actions
now** on `/admin` ends it early.

## Two-step verification

On `/mod` (or `/admin`), **Set up an authenticator app** shows a setup key (and an `otpauth://` link for apps on the same device).
Any standard time-based authenticator works (6 digits, 30 seconds, SHA-1). Entering a code from the app turns it on and
shows ten single-use recovery codes once; save them. Each recovery code works once in place of an app code.

- The secret is stored sealed (AES-256-GCM, key derived from `AUTH_SECRET`); recovery codes are stored as SHA-256
  hashes only. Rotating `AUTH_SECRET` makes stored secrets unreadable, so administrators must set two-step up again.
- A code cannot be used twice, and every code check shares a budget of six attempts per five minutes per administrator.
- Making new recovery codes or removing two-step needs a current code.
- Every enrolment, verification, recovery-code use, failure and removal is written to the [audit log](../features/audit-logs.md)
  as `admin.two_step_*`.

Lost both the phone and the recovery codes? An operator with Redis access deletes the key
`arrakis:admin:v1:two-step:<discord user id>`; the administrator can then sign in again and set it up anew.

## Tools

| Page               | What it does                                                                                                                                |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `/admin/health`    | Request rates, errors, Console and Redis latency, jobs and caches ([details](monitoring.md#health-overview)).                               |
| `/admin/backups`   | Scheduled Redis backup status and files ([details](backups.md#scheduled-dashboard-backups)).                                                |
| `/admin/transfers` | Unfinished Solaris transfers; resolve ones whose outcome is unknown ([details](../features/solaris-exchange.md#resolving-stuck-transfers)). |
| `/admin/site`      | Announcement banner and maintenance mode ([details](staff.md#administrator-backend-admin)).                                                 |
| `/admin/audit`     | Search the stored audit log ([details](staff.md#administrator-backend-admin)).                                                              |
| `/admin/bot`       | Bot status, module switches, panel refreshes, announcements and channel/role settings ([details](../features/bot-control.md)).              |
| `/admin/prizes`    | Weekly Solaris and dungeon runs prizes whose payment the game server did not confirm (see below).                                           |

## Unconfirmed weekly prizes

A weekly prize is paid once, through the same offline-only, confirmed Console path as casino transfers. When the
Console's reply cannot prove the payment (a timeout, a 5xx, a reply whose balance or online status doesn't match), or the
dashboard stopped mid-payment, the prize is never resent: the winner sees "Waiting for an administrator to confirm the
payment" and the prize is listed on `/admin/prizes` with the balance just before it was sent (recorded from 2.0.21 on)
and the balance now. Check the winner's Solari Credit in the Console (its audit log lists each `players.add-currency`
call), then choose:

- **Paid**: the prize is marked paid. Nothing is sent, and the prize is credited to the week it was sent in, so it never
  counts as the winner's weekly Solaris gain.
- **Not paid**: the prize goes back to unpaid and the weekly worker pays it once the winner is next seen offline.

Both need the step-up and a reason, and are written to the audit log (`solaris.prize_resolved_paid`,
`solaris.prize_resolved_not_paid`).

Passkeys are not offered yet; the authenticator app covers the second step.
