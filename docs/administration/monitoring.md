# Monitoring

The dashboard has a small Prometheus metrics endpoint (below) but no built-in alerting or admin health page. Monitoring means
scraping that endpoint and watching the process, its logs, Redis and the Console from outside.

## Metrics endpoint

Set `METRICS_TOKEN` (32 to 256 random characters) and scrape `GET /api/metrics` with `Authorization: Bearer <token>`. Without the
variable the endpoint answers 404; a wrong or missing token gets 401. Responses are never cached and contain no member data:

| Metric                                                                                                       | Meaning                                                                                    |
| ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------ |
| `arrakis_info{version}`                                                                                      | Running version (always 1)                                                                 |
| `arrakis_process_uptime_seconds`, `arrakis_process_resident_memory_bytes`, `arrakis_process_heap_used_bytes` | Process health                                                                             |
| `arrakis_event_loop_delay_seconds{quantile}`                                                                 | Event loop delay since start (0.5, 0.99, max); rising values mean the server is overloaded |
| `arrakis_shared_cache_{hits,stale_hits,misses,refreshes,refresh_failures}_total{family}`                     | Shared upstream cache per reading family (Console, roadmap, leaderboards)                  |

Prometheus example:

```yaml
scrape_configs:
  - job_name: arrakis-dashboard
    scheme: https
    metrics_path: /api/metrics
    authorization: { credentials: '<METRICS_TOKEN>' }
    static_configs: [{ targets: ['dashboard.example.com'] }]
```

Counters are per process and reset on restart. Per-route request rates, Redis latency and job status are not exported yet.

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
