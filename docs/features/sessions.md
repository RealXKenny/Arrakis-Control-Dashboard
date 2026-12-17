# Sessions

## Purpose

How sign-ins persist and how they end.

## Lifecycle

1. **Creation** at interactive sign-in: a random session ID is generated, the session record (user, guild, role IDs, linked
   character, `verifiedAt`, `authenticatedAt`, `expiresAt`) is stored in Redis under `arrakis:session:<sha256(id)>` with a TTL of up
   to 30 days, and only the ID is placed in the httpOnly cookie. A fresh sign-in never inherits an old ID.
2. **Use:** each request looks the session up. If it is more than 30 minutes since Discord last confirmed the member, the dashboard
   re-checks the role ([authentication](../configuration/authentication.md#re-verification)).
3. **Update:** background updates (re-verification, setting a password) use a conditional write, so a session that was signed out or
   revoked meanwhile is **not** resurrected.
4. **End:** sign-out (POST), expiry, a failed re-check, or revocation.

## Revoking sessions

| Mechanism               | Scope                  | Who                                                     |
| ----------------------- | ---------------------- | ------------------------------------------------------- |
| Sign out                | this browser's session | the member                                              |
| Signed-in devices page  | one other session      | the member (`/sessions`, **Sign out** on a device)      |
| Sign out everywhere     | all of a member's      | the member (`/sessions`, typed confirmation)            |
| Failed Discord re-check | that member's session  | automatic (`auth.session_revoked`)                      |
| Delete the Redis keys   | one or all sessions    | an operator with Redis access (everyone signs in again) |

"Sign out everywhere" stores a per-member marker (`arrakis:session-epoch:<sha256(user id)>`, kept 30 days, never moved backwards).
A session whose interactive sign-in is not newer than the marker is rejected and deleted on its next use, including sessions on
other devices and any background write still carrying the old sign-in time. Signing in again afterwards works immediately.
It is the **Sign out everywhere** button on **Personal → Signed-in devices** (`/sessions`), which asks you to type
`SIGN OUT EVERYWHERE` first and then takes you to the sign-in page. It can only revoke the caller's own sessions; there is
still no way for one administrator to end another member's sessions from the dashboard (remove their Discord role instead,
see [session management](../administration/session-management.md)).

## Signed-in devices

`/sessions` (also in the account menu) lists the member's live sessions, most recently used first, with **This device**
marked. Each entry shows a coarse label such as "Firefox on Windows", when that sign-in happened and roughly when it was
last used. **Sign out** on another entry ends just that session; the current browser uses the normal Sign out.

- Storage: one Redis hash per member, `arrakis:session-devices:<sha256(user id)>`, one field per session digest, holding
  only the sign-in time, last-used time and the coarse label. No IP address, raw user agent, session ID or cookie is
  stored or sent to the browser; the browser sees an opaque ID derived from the digest. Kept 30 days, at most 50 entries
  (the least recently used is dropped). Works on standalone Redis and Cluster (single-key operations only).
- "Last used" is written at most every five minutes per session and server process, never on every request, and a failed
  write never affects the page. Sessions from before 2.0.6 appear once they are used again.
- The list is a hint, the session record is the authority: every entry is re-checked against its session (owner,
  expiry, sign-out-everywhere marker) when the list loads, and dead entries are removed. Signing out a device re-checks
  that the session belongs to the caller before deleting it.
- API: `GET /api/v2/auth/sessions` lists; `POST` with `{action: "revoke", id}` or
  `{action: "revoke-all", confirmation: "SIGN OUT EVERYWHERE"}`. Same-origin, JSON, 1 KiB bodies, 20 requests per member
  per minute (fails closed), no-store responses. Audit events: `auth.session_revoked` (reason `member_device_sign_out`)
  and `auth.sessions_revoked_all`.

## Passkeys for staff checks (#138)

Staff (moderator and up) also see **Passkeys for staff checks** on `/sessions`: the passkeys that can replace the
authenticator code for the staff step-up, with **Add a passkey** and **Remove**. Members never see the card, and its API
re-checks the staff tier on every request. See [Passkeys](../administration/administrators.md#passkeys-138).

## New sign-in alerts (#139)

When the account signs in on a browser it has not signed in on before, the member's [inbox](actionable-inbox.md) gets
an **Account** alert: "New sign-in on Firefox on Windows", the time (UTC) and, when the host reports it, the rough
location (country). **Review sign-ins** opens `/sessions?device=<id>`, which marks that sign-in **From your alert** and
moves focus to it, so it can be signed out at once. If that sign-in has already ended, the page says so.

- How a browser is recognised: every sign-in sets a device cookie (`arrakis_device`, `__Host-arrakis_device` in
  production; random, `httpOnly`, `sameSite=lax`, 400 days). The member's record keeps only
  `sha256(user id, cookie)`, so the cookie means nothing for another account and cannot be read back from Redis.
- No alert for: a browser already in the record (repeat sign-ins), the member's very first recorded browser (a new
  account, or the first sign-in after 2.1.1, so nobody is warned about the browser they always use), and a browser that
  still held a valid session of the same member. Signing out keeps the device cookie, so signing back in on the same
  browser does not alert. Clearing cookies or a private window makes the browser new again.
- Rough location: the two-letter country from the request header named by `SIGN_IN_COUNTRY_HEADER` (for example
  `cf-ipcountry` behind Cloudflare). Unset, no location is shown. Only set it when the reverse proxy always writes that
  header itself; otherwise a visitor could choose the country their own alert shows. `XX` and `T1` (Tor) count as no
  location. No IP address is stored.
- Storage (both keys in one Cluster hash slot, updated by one Lua script): `arrakis:{sign-in:<sha256(user id)>}:devices`
  (known browsers, first and last sign-in times, at most 50, the least recently used dropped, expires 400 days after the
  last sign-in) and `arrakis:{sign-in:<sha256(user id)>}:alerts` (newest 20 alerts, expires 30 days after the last one).
  The inbox shows alerts from the last 14 days.
- Recording never blocks or fails a sign-in; when Redis cannot be written the sign-in goes ahead without an alert.
  Alerts follow the member's [notification preferences](notification-preferences.md) (category **Account**, on by
  default) and reach device notifications like other inbox alerts.

## Cookie details

Name `dashboard_session` (`__Host-dashboard_session` in production: HTTPS, path `/`, no `Domain`), `httpOnly`, `sameSite=lax`.
The device cookie for new sign-in alerts (`arrakis_device` / `__Host-arrakis_device`) uses the same attributes and lasts
400 days; it is never used for authorization.
A session cookie larger than 4096 characters or with control characters is rejected.

## Limitations

No second sign-in factor for members (staff have two-step verification and passkeys, but only for the staff step-up), and no administrator action to end another member's sessions. Without Redis (development) sessions disappear on restart.

## Related

[Session management for operators](../administration/session-management.md) · [Authentication security](../security/security-overview.md)
