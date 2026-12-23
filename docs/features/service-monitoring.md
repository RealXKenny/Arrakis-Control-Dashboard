# Service monitoring

Service status combines independent, member-safe Console readings. Every provider response is validated and projected before rendering; operator reasons, requester details, raw command output, credentials and privileged payloads are not returned.

## Restart countdown and history (N071)

The active restart queue is the only source of dashboard restart countdowns. It supplies structured entry IDs, `counting`/`restarting` states, numeric restart times and battlegroup/map/service targets. Reads are coalesced for 15 seconds, the visible browser view refreshes every 20 seconds, and failures or hidden documents clear the reading. Countdown text says when play may be interrupted; it does not treat an estimate from unstructured output as confirmed. Verified restart history separately reports completion/failure, timestamps and duration without calling a restart an incident.

The documented daily-restart and IP-change endpoints return command output, not a stable structured next-run timestamp. The dashboard therefore does not invent their dates, canceled states or countdowns. Active-queue changes require a reload in the calendar. Upcoming published events and active queue entries also appear in the actionable inbox's Events and Maintenance categories, subject to the member's existing notification preferences.

## Health and restart timeline (N072)

A leased background worker reads `GET /api/server/status?raw=0` once per minute with a five-second provider deadline and no automatic provider retry. It stores only the observation time, sanitized overall state, and bounded game-map/status pairs. Provider failure becomes an **unavailable probe observation**, never proof that the game server is down. Redis retains seven days, caps reads and storage at 10,081 observations, and expires the key after eight days. Standalone and Cluster use the same single sorted-set key per Console origin.

The timeline derives separate degraded, outage and unavailable episodes. Exact duplicate observations are collapsed. A different non-healthy state starts a new severity episode; a gap over three minutes ends coverage without establishing recovery; only a later healthy reading records recovery. Ongoing means the latest non-healthy observation is recent, not that its root cause is known. Members can filter health observations separately from verified restart rows. Health storage and restart-history failures remain independent and explicit.

The daily totals on the status page forgive short gaps: a day with five minutes or less of downtime counts as up
and is not listed, because one slow check looks the same as an outage. This also applies to days already recorded.
Only daily totals are kept, so several short gaps that add up to more than five minutes still count.

The worker follows `docs/architecture/background-workers.md`: one responsibility, a cross-instance Redis lease, timeout, retry budget and no HTTP entry point. It performs no Console mutation or game write. Focused unit tests cover projection, deduplication, state changes, gaps, recovery and sanitization. `tests/integration/redis-health.test.ts` covers real standalone/Cluster persistence when a disposable target is configured; the browser suite covers filtering, mobile layout and automated accessibility.

## Population activity (N073)

The existing recorder stores one aggregate online-player observation per minute for seven days, capped at 10,081 entries. The portal groups observations by the viewer's local weekday/hour, reports sample counts and observed busy/quiet hours, and distinguishes missing data from a real zero. It does not predict future activity.

The structured status response provides only aggregate population. Although the restart-queue endpoint accepts a map query, its implementation can fall back to the battlegroup-wide count when the scoped read fails, so the response cannot reliably establish per-map historical coverage. The dashboard consequently keeps per-map/per-server filters unavailable rather than mislabeling aggregate values as map data.

## Backup confidence (N078)

Fresh `BACKUP_VIEWER_DISCORD_ROLE_IDS` verification gates all scheduled status and inventory reads. Console transport must be HTTPS or loopback. The scheduled system status reports enabled/interval, last run/result, next run and stale/missing timestamps. Independent database and encrypted-system inventories each return at most 100 sanitized rows with creation metadata and automatic markers, never archive names, paths, messages, passphrases or credentials.

Archive presence is not a successful-run result. These sources provide only the latest scheduled success/skipped/failed/running state, not per-archive success/failure or trusted restore-rehearsal evidence. Those unavailable categories remain explicit; the dashboard performs no backup, restore or administrative mutation.

## Dashboard data backups (#120)

Staff who can open `/admin/backups` also see a **Dashboard data backups** card here. It covers the dashboard's own Redis backups, not the game server's archives in Backup confidence above it. It shows the newest backup's time, size and key count, the schedule and whether that backup's restore check passed. It warns when a backup is older than its schedule, an attempt failed or the restore check failed. See [backups](../administration/backups.md#restore-check-and-the-status-card).

## Capability report (N080)

The manual report probes 13 fixed read-only endpoints: structured status, readiness, services, performance, restart queue/history/schedule, IP-change monitoring, population, database/system inventories and database/system schedules. One-minute coalescing and six requests/account/minute bound provider work. Responses classify available, permission, unsupported (501), rate-limited and unavailable/unrecognized results; a 404 alone is not called unsupported.

Only labels, categories, check time, last success and stale state reach the browser. Last success is process-local and becomes stale after 15 minutes when a later probe fails. No provider payload, infrastructure detail or credential is exposed, and no elevated scope is requested.

## Outage banner (#177)

While the game server's Console cannot be reached, or the Console reports the game server itself down, one banner sits under the top bar on every page (signed in or out, never inside the Discord Activity). For a Console outage it says when data was last received, which is the age of every Console reading the pages are showing; for a game server outage it says how long it has been down. It clears on its own when the server is back.

- Two sources decide it (`features/server-status/outage.ts`, pure): the `status-checks` worker's latest board (once a minute, shared by every process; ignored once older than three minutes, so a stopped worker never raises a false alarm) and this process's own Console circuit breaker (`provider-health.ts`, open after five failed reads in a row), which usually notices first. A refused API key (degraded) is not shown as an outage.
- The root layout renders the first state; the banner (`components/outage-banner.tsx`) then asks `GET /api/v2/status/outage` every 20 seconds while the tab is visible, and at once when it becomes visible, because the root layout does not re-render on client navigation. With the one-minute worker this puts the banner up, and takes it down, within about a minute. A failed request keeps the last state.
- The outage start comes from the board's state-change events (30 days kept); older starts show no time.

## Verification and limitations

Focused monitoring and inbox unit/API suites, the production build and smoke tests, and status/inbox Chromium tests cover authorization, independent source failures, sanitization, preference controls, 390px layout and axe accessibility. Native screen readers, physical devices and a live Console deployment remain unverified. No daily/IP-change schedule parsing, per-map population inference, incident-cause inference or restore-rehearsal claim is added.

## Incidents (#156)

Staff can tell members what is going on. Moderators and above see **Post an incident** on the Service status page:
a title, an impact (minor, major, critical) and a first update (state **Investigating**). Each later update picks a
state (Investigating, Identified, Monitoring, Resolved) and a message. Open incidents show above the service cards
for every signed-in member, newest first, with every update; resolving one moves it to **Past incidents** below the
cards, where it stays for 90 days. Administrators can also **Remove** an incident posted by mistake.

- Storage: one JSON board `arrakis:{status-incidents}:v1:board` (`{ revision, incidents }`), replaced whole under a
  UUID revision compare-and-set (`409 INCIDENTS_CONFLICT` when someone else posted first; reload and retry). No key
  expiry: resolved incidents older than 90 days are pruned on every read and write; open incidents stay until
  resolved. Limits: 10 open, 100 on the board, 30 updates per incident, titles 120 and messages 1,000 characters
  (control characters stripped), 256 KiB in total. A damaged board answers 503 instead of an empty list.
- API: `GET /api/v2/status/incidents` (signed-in members, 30/min) returns `{ revision, open, history }`;
  `POST` (moderator+, re-checked with Discord, same origin, 8 KiB body) takes `{ action: 'open', revision, title,
impact, state, message }`, `{ action: 'update', revision, id, state, message }` or `{ action: 'remove', revision,
id }` (administrators). Every change is audited as `staff.status_incident` (action, incident id, state; never the
  text).
- Incident text is written by staff and shown as plain text. It is not translated, not sent to Discord or the game,
  and separate from the automatic health and restart timeline below, which only reports what the checks observed.

## Redis memory alerts (#158)

Redis keeps everything in memory, so running out of it stops sign-ins, sessions and every saved feature at once. Staff
get warned before that happens.

- **Alert.** The `status-checks` worker reads `INFO memory` from every Redis node once a minute. The limit is the node's
  `maxmemory`, or the machine's memory (`total_system_memory`) when Redis has no limit set. When the fullest node
  reaches **80%** of its limit, the **Redis** card on the Service status page turns **Degraded** with "Memory use passed
  80% of its limit." and the change is recorded in the status history like any other. The card shows `RAM <percent>%`
  beside its answer time. The alert clears only once use is back **below 75%**, so a node hovering near the line does
  not flip the card every minute. The server log gets one WARN when it turns on and one INFO when it clears. A failed
  memory read leaves the card as the PING says; it never turns an answering Redis into an outage.
- **Weekly growth report.** The `redis-memory-report` worker runs hourly and does its work once per UTC day: it walks
  every key with `SCAN` (each node of a Cluster), measures it with `MEMORY USAGE` and adds it to its key group (the key
  with hash-tag braces dropped and id-like parts, such as Discord ids, hex digests, UUIDs and dates, replaced by `*`, at
  most five parts). It stops at 500,000 keys or four minutes and then marks the snapshot partial (totals are lower
  bounds). The day's snapshot (largest 1,000 groups, the rest summed as `(other)`) is kept for 35 days; when the snapshot
  from seven days earlier exists, the report names the **five groups that grew the most** by bytes. Owners see it on the
  [database viewer](../administration/database-viewer.md) (`/owner/database`). Groups never contain ids, so the report
  names no member.
- Storage: `arrakis:{redis-memory}:latest` (last reading, 1 day), `:alert` (alert state, no expiry), `:snapshot:<day>`
  (35 days) and `:report` (14 days). Only the two leased workers write them.
- Limits: `MEMORY USAGE` samples large collections (Redis' default of five elements), so sizes are estimates. A key
  that expires between `SCAN` and `MEMORY USAGE` counts as 0 bytes.

## Failing requests

The status check watches the share of requests that end in a server error. At 10% or more over five minutes (with at least 50 requests), the Dashboard card shows as degraded, a warning is logged, and each user in `OWNER_DISCORD_USER_IDS` gets a direct message. It clears below 5%, with a second message. The messages need `DISCORD_BOT_TOKEN`. The count covers the instance that runs the check, and starts again when it restarts.

## Weekly owner report

On Mondays from 13:00 UTC each owner (`OWNER_DISCORD_USER_IDS`) gets one direct message: failing background jobs, the share of failed requests, how long the dashboard has been running, and the memory, processor time and Redis memory it uses. It needs `DISCORD_BOT_TOKEN`.
