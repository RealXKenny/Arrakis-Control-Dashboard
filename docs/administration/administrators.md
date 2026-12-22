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

| Situation                                          | What counts as a step-up                                                                                                                       |
| -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Two-step verification is on for this administrator | A code from the authenticator app (or a recovery code, or one of their passkeys), entered on this device. Unlocks this session for 15 minutes. |
| Two-step is off and `ADMIN_REQUIRE_TWO_STEP=false` | A sign-in within the last 15 minutes.                                                                                                          |
| Two-step is off and `ADMIN_REQUIRE_TWO_STEP=true`  | Nothing: the administrator must turn on two-step first.                                                                                        |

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

## Passkeys (#138)

Staff with two-step verification on can add passkeys (a fingerprint, face, phone or hardware security key) under
**Passkeys for staff checks** on `/sessions`. Wherever a staff page asks for a code, **Use a passkey** then opens the
same 15-minute step-up; the authenticator code and recovery codes keep working as the fallback.

- Adding or removing a passkey needs two-step verification on and a live step-up in this session (a code or a passkey
  within 15 minutes), so a stolen session alone cannot add one. Turning two-step off removes every passkey.
- Up to 10 passkeys per member, each with an optional name (40 characters). The page shows only names and dates.
- The check is standard WebAuthn, done on the server with Node's own crypto (no extra package): ES256, EdDSA (Ed25519)
  and RS256 (2048-bit or larger). The challenge is random, kept five minutes for one session and spent on the first try,
  right or wrong. The origin, the host name (relying party id), user presence and the signature are checked; a
  signature counter that goes backwards is refused. Attestation is not requested (`none`), because the step-up does not
  care which make of authenticator is used. User verification (PIN or biometrics) is asked for but not required, so a
  security key without a PIN still works.
- Passkeys are bound to the dashboard's host name. After moving the dashboard to another domain, staff confirm with
  their code and add new passkeys. Passkeys do not work when the dashboard is opened by IP address.
- Passkey checks share the six-attempts-per-five-minutes budget with codes. Audit events:
  `admin.two_step_passkey_added`, `admin.two_step_passkey_verified` (failures carry the exact reason) and
  `admin.two_step_passkey_removed`.
- Storage: `arrakis:admin:v1:passkeys:<discord user id>` (public keys and counters only, no expiry),
  `arrakis:admin:v1:passkey-challenge:<session digest>` (five minutes) and a five-second change lock. The database
  viewer never shows `arrakis:admin:` values.
- API: `POST /api/v2/admin/security` with `passkey-options` (`purpose: register | verify`), `passkey-add`,
  `passkey-verify` and `passkey-remove`; `GET` also lists `passkeys`. Bodies up to 24 KiB.

Lost both the phone and the recovery codes? An operator with Redis access deletes the key
`arrakis:admin:v1:two-step:<discord user id>` (and `arrakis:admin:v1:passkeys:<discord user id>`); the administrator
can then sign in again and set it up anew. A passkey alone is enough to confirm actions while the phone is lost.

## Tools

| Page               | What it does                                                                                                                                |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `/admin/health`    | Request rates, errors, Console and Redis latency, jobs and caches ([details](monitoring.md#health-overview)).                               |
| `/admin/backups`   | Scheduled Redis backup status and files ([details](backups.md#scheduled-dashboard-backups)).                                                |
| `/admin/transfers` | Unfinished Solaris transfers; resolve ones whose outcome is unknown ([details](../features/solaris-exchange.md#resolving-stuck-transfers)). |
| `/admin/site`      | Announcement banner and maintenance mode ([details](staff.md#administrator-backend-admin)).                                                 |
| `/admin/audit`     | Search the stored audit log ([details](staff.md#administrator-backend-admin)).                                                              |
| `/admin/bot`       | Bot status, module switches, panel refreshes, announcements and channel/role settings ([details](../features/bot-control.md)).              |
| `/admin/prizes`    | Weekly race prize amounts and the holiday bonus week, plus prizes whose payment the game server did not confirm (see below).                |
| `/admin/economy`   | Solari in circulation and the last 30 days' sources, sinks and movements by day ([details](../features/economy-overview.md)).               |

## Staff activity summary

The Admin page (`/admin`) has a **Staff activity** card (#107) with one row for each of the last four weeks, newest first. The weeks are rolling seven-day windows ending now, like the page's other charts.

| Column              | What it counts                                                                                                                                                                                  |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Cases opened        | Reports that week in the moderator cases, including reports later merged into another case (#106), by their own report time.                                                                    |
| Cases closed        | Cases closed that week (`closedAt`, the same field as the moderator dashboard's "resolved in 7 days").                                                                                          |
| Reports answered    | Dashboard cases given a decision that week (their first `decide`), plus player reports staff reviewed in Discord (`moderation.player_report` audit events from the bot), shown as "in Discord". |
| Average answer time | From the report to that decision, for the reports answered that week. Discord answers use the ticket's opened and resolved times the bot sends.                                                 |
| Open backlog        | Cases reported before the week ended that had no decision and were not closed by then.                                                                                                          |

Nothing new is stored: the card reads the moderator cases (kept 90 days, at most 200 cases) and one audit log read covering the four weeks (`AUDIT_LOG_REDIS`). That read is capped at the newest 5,000 events, so on a busy dashboard older weeks may not be fully covered; those weeks say "Discord answers incomplete". Without the audit log, Discord answers are left out and the card says so. Assistance abuse cases come from help requests and count like other cases.

## Weekly race prize amounts

The top of `/admin/prizes` sets the prize per place, in whole Solaris, for the four weekly races: the Solaris leaderboard, dungeon runs, PvP kills and playtime (#250). Tick **Set the amounts here** for a race and enter up to ten amounts, first place first; a ticked race left empty pays nothing. An unticked race keeps using its server setting (`SOLARIS_WEEKLY_PRIZES`, `DUNGEON_WEEKLY_PRIZES`, `PVP_WEEKLY_PRIZES`, `PLAYTIME_WEEKLY_PRIZES`). Saving needs the step-up and writes `admin.race_prizes_saved` to the audit log with the races that changed and the new amounts.

A change applies from each race's next week. Each race week fixes its amounts the first time it is read (`arrakis:{race-prizes}:v1:week:<board>:<week>`, kept 120 days), so the week in progress pays what its page has shown all week, and its close and payments use the same amounts. Two administrators saving at once cannot both win: the second gets a conflict and reloads.

**Holiday bonus week** (#252, on by default) doubles every prize in the race week that contains December 28, the Monday-to-Sunday New York time week between Christmas and New Year (December 28, 2026 to January 3, 2027). Every race page shows a "Holiday bonus week" note that week, and the doubled amounts are paid exactly like normal prizes. Untick it before that week starts to pay normal amounts.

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
