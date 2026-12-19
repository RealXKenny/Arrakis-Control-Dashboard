# Monitoring

The dashboard has a Prometheus metrics endpoint (below) and an administrator [health overview](#health-overview) at
`/admin/health`, but no built-in alerting. Monitoring means scraping that endpoint and watching the process, its logs,
Redis and the Console from outside.

## Metrics endpoint

Set `METRICS_TOKEN` (32 to 256 random characters) and scrape `GET /api/metrics` with `Authorization: Bearer <token>`. Without the
variable the endpoint answers 404; a wrong or missing token gets 401. Responses are never cached and contain no member data:

| Metric                                                                                                              | Meaning                                                                                                                                |
| ------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `arrakis_info{version}`                                                                                             | Running version (always 1)                                                                                                             |
| `arrakis_process_uptime_seconds`, `arrakis_process_resident_memory_bytes`, `arrakis_process_heap_used_bytes`        | Process health                                                                                                                         |
| `arrakis_event_loop_delay_seconds{quantile}`                                                                        | Event loop delay since start (0.5, 0.99, max); rising values mean the server is overloaded                                             |
| `arrakis_shared_cache_{hits,stale_hits,misses,refreshes,refresh_failures}_total{family}`                            | Shared upstream cache per reading family (Console, roadmap, leaderboards)                                                              |
| `arrakis_http_requests_total{route,method,status}`, `arrakis_http_request_duration_seconds{route,method}`           | API requests and latency per route template (identifiers become `:id`; status as `2xx`…`5xx`)                                          |
| `arrakis_upstream_requests_total{provider,method,route,outcome}`, `arrakis_upstream_request_duration_seconds`       | Console and Discord adapter calls and latency                                                                                          |
| `arrakis_redis_command_duration_seconds{command,outcome}`                                                           | Redis latency per command name (never keys)                                                                                            |
| `arrakis_job_runs_total{job,outcome}`, `arrakis_job_duration_seconds{job,outcome}`                                  | Background jobs: seasons, casino recovery, reward recovery, Solaris weekly, health observations, backups                               |
| `arrakis_bot_up`, `arrakis_bot_heartbeat_age_seconds`, `arrakis_bot_info{version}`                                  | The Discord bot (#95): 1 when it checked in within three minutes and is connected to Discord; seconds since its last check-in          |
| `arrakis_bot_gateway_ping_seconds`, `arrakis_bot_resident_memory_bytes`, `arrakis_bot_event_loop_delay_p99_seconds` | The bot's gateway ping, memory and event-loop delay at its last check-in                                                               |
| `arrakis_bot_commands_total`, `arrakis_bot_command_errors_total`                                                    | Commands run and command/button errors since the bot started (bot 2.1.1 or later; reset when the bot restarts, which `rate()` handles) |

Prometheus example:

```yaml
scrape_configs:
  - job_name: arrakis-dashboard
    scheme: https
    metrics_path: /api/metrics
    authorization: { credentials: '<METRICS_TOKEN>' }
    static_configs: [{ targets: ['dashboard.example.com'] }]
```

Counters are per process and reset on restart. Histograms use the buckets 5 ms to 10 s. Each metric keeps at most 200
label combinations; anything beyond collapses into `other`, so unusual paths cannot grow memory. The Chat Bridge and the
updater run as separate processes and are not in these numbers; watch their log lines.

The bot never opens an HTTP port of its own, so its numbers come from its once-a-minute check-in
(`POST /api/v1/bot/heartbeat`, Bearer `BOT_API_TOKEN`) and are served here with the same `METRICS_TOKEN`. One scrape of
the dashboard covers both apps. The **Discord bot, last 24 hours** card on the Service status page shows the same
numbers per hour: commands and errors per hour, average gateway ping and peak memory. It keeps one sample per check-in
in `arrakis:status:v1:bot-samples` (a sorted set, 25 hours, at most 3,000 samples); hours without a check-in stay
empty rather than showing zero.

## Health overview

Administrators (see [administrators](administrators.md)) open `/admin/health` for the same numbers without Grafana:
version, uptime, memory, event loop delay, request and server-error totals, the busiest API routes, Console and adapter
calls and Redis commands (median and 95th percentile, from the histogram buckets), background job state from the
shared worker health records (last run, failures, back-off), and shared-cache hit rates. It refreshes every 15 seconds
while open. It reads only process memory and worker health keys; no member data is shown.

### Browser policy reports (#213)

Below the live numbers, the **Browser policy reports** card lists what visitors' browsers blocked under the
dashboard's Content Security Policy over the last 30 days, grouped by rule (`script-src-elem`, `img-src`, ...), what
was blocked (an origin such as `https://cdn.example`, or `inline`, `eval`, `data`, `blob`, `self`) and page path (ids
shown as `:id`), with a count and when it was last seen. The 25 most common groups are shown. A group that keeps
growing usually means a page needs something the policy does not allow; groups naming `chrome-extension` or unknown
origins on every page are usually visitors' browser extensions.

- Every page's policy carries `report-to csp` (with `Reporting-Endpoints: csp="/api/v2/security/csp-report"`) and the
  older `report-uri /api/v2/security/csp-report`, so current and older browsers report. Pages that set their own
  policy (pictures, the service worker) do not report.
- `POST /api/v2/security/csp-report` needs no sign-in, because browsers send reports without one. It accepts
  `application/csp-report`, `application/reports+json` and `application/json` up to 16 KiB, at most 60 requests a
  minute per address, reads at most 20 reports per request, keeps only reports about the dashboard's own pages
  (`APP_URL`), and answers 204. Only the rule, the blocked origin or keyword and the page path are kept; query
  strings, fragments, script samples and full URLs are never stored.
- Storage: two hashes per UTC day under `{policy-reports}` (`counts:<day>` and `seen:<day>`), expiring after 31
  days, so reports are removed after 30 days without a cleanup job. A day keeps at most 500 groups; later new groups
  are counted together and shown as "past the daily group limit".
- The page column is often `/`: the dashboard keeps only `/` in the address bar on every page (see `AGENTS.md`), and
  browsers report the address the page shows. Group by rule and blocked item first.
- `eval` under `script-src`: zod 4 probes once with `Function("")` whether it may compile faster parsers. The policy
  blocks it (zod then uses its normal parser), but Firefox and Safari reported that block on every page. The root
  layout's `arrakis-zod-boot` head script (`src/components/layout/zod-jitless-boot.ts`) sets zod's `jitless` flag
  before any page code loads, so the probe no longer runs; an `eval` group that appears now is worth a look.
- Code: `src/features/policy-reports/` (`model.ts` browser-safe parsing and grouping, `server/store.ts`,
  `server/http.ts`, `components/policy-reports-card.tsx`), wired in `src/proxy.ts`.

## What to watch

| Signal                    | How                                                                                      | Alert when                                 |
| ------------------------- | ---------------------------------------------------------------------------------------- | ------------------------------------------ |
| Process up                | `GET /` returns 200 (any uptime monitor)                                                 | non-200 or timeout                         |
| Readiness line            | Console/log line `Arrakis Control Dashboard is listening` after each start               | missing after a restart                    |
| Fail-closed configuration | Log line `Production configuration is invalid; refusing to start`; HTTP 500 on all pages | any occurrence                             |
| Rate limiter storage      | Audit event `security.control_failure`; HTTP 503 `RATE_LIMIT_UNAVAILABLE`                | any occurrence (Redis unreachable)         |
| Failed sign-ins           | Audit `auth.login_failed` (`reason` in `data`)                                           | many from one `ip`, or many `rate_limited` |
| Administrator denials     | `admin.access_denied`, `admin.reauth_required`                                           | bursts, or unknown actors                  |
| Rejected origins          | `security.origin_rejected`                                                               | bursts (a probing client)                  |
| Administrator changes     | `admin.operation`, `admin.sessions_revoked`                                              | outside expected change windows            |
| Console reachability      | Log lines `Provider network failure`, `Console API request failed`                       | repeated                                   |
| Overload                  | HTTP 503 `SERVER_BUSY`                                                                   | sustained                                  |
| Redis                     | memory, evictions, connection errors, replication lag (Redis tooling)                    | evictions > 0, memory near `maxmemory`     |
| Startup warnings          | `REDIS_URL carries no password`, `unencrypted redis://`                                  | present in production                      |

## Log shipping

Ship stdout (Pterodactyl console, `journalctl`, or your process manager's log) to external storage. Audit events are single lines
beginning `AUDIT ` followed by JSON; parse those separately. The Redis copy of the audit trail is bounded and is not an archive
([logging](../configuration/logging.md)).

## Health check script (example)

```bash
#!/usr/bin/env bash
set -euo pipefail
code=$(curl -s -o /dev/null -w "%{http_code}" --max-time 10 https://dashboard.example.com/)
[ "$code" = 200 ] || { echo "dashboard returned $code" >&2; exit 1; }
[ "$api" = 401 ] || { echo "unexpected admin API status $api" >&2; exit 1; }
```

`401` on the admin API when signed out confirms authentication is enforced and the app is serving real routes.

## Performance

Compare latency and error rate with the previous release for a day after each update. Tune `API_MAX_CONCURRENCY` and
`API_GLOBAL_READ_LIMIT` only after load testing ([common issues](../troubleshooting/common-issues.md#performance)).
