# Incoming webhook limits

The dashboard takes deliveries on three public webhook addresses. Anyone can post to them, and only a shared secret
tells a real delivery from a forged one. Since 2.1.1 (#119) the dashboard slows down callers that keep getting it
wrong and tells staff once per incident.

| Webhook             | Address                            | Secret                    | Requests per address per minute |
| ------------------- | ---------------------------------- | ------------------------- | ------------------------------- |
| Ko-fi donations     | `POST /api/v2/support/kofi`        | `KOFI_VERIFICATION_TOKEN` | 20 (was 60)                     |
| GitHub release      | `POST /api/v2/updates/github`      | `UPDATE_WEBHOOK_SECRET`   | 20 (was 60)                     |
| Dune Docker updates | `POST /api/v2/updates/dune-docker` | `DUNE_WEBHOOK_SECRET`     | 10 (was 30)                     |

A webhook whose secret is not set answers 404 and counts nothing.

## What counts as a refused request

Every answer a webhook gives before the secret is proven: a wrong or missing secret or signature, a body over the size
limit, a malformed delivery (wrong content type, unreadable data), a Dune Docker delivery signed more than ten minutes
ago, and a request over the per-minute limit. Once the secret checks out, a delivery is trusted and is not counted.

## Slowing down

- Five refused requests from one address within ten minutes block that address on that webhook for 15 minutes.
- A blocked address gets `429 Too Many Requests` with `Retry-After` before its body is read or its secret is checked,
  so a guessing caller learns nothing more.
- Addresses come from the trusted proxy entry (`TRUSTED_PROXY_COUNT`), the same as every other rate limit, so a forged
  `X-Forwarded-For` cannot block Ko-fi's, GitHub's or the Console's own address.
- When the address cannot be told (no trusted proxy entry), the caller is never blocked, because every request would
  then share one address and a forger could lock out the real sender. Its refusals still count towards an incident.

## Logging

To keep an attacker from flooding the logs, the dashboard writes a `WEBHOOKS` warning for the first refused request of
each address in a ten-minute window, a warning when an address is blocked, and an error when an incident opens. The
log names the webhook and the reason, and a short hash of the address instead of the address. A Dune Docker delivery
that is too old is also logged every time, because it usually means a clock is wrong.

The audit log (Staff > Audit log, search `webhook.`) records:

| Event                    | When                     | Details                                                    |
| ------------------------ | ------------------------ | ---------------------------------------------------------- |
| `webhook.client_blocked` | An address is blocked    | webhook, reason, strikes, address                          |
| `webhook.abuse_incident` | An incident opens (once) | webhook, latest reason, refusals, strikes, whether blocked |

## One alert per incident

An incident opens on a webhook when an address is blocked, or when the webhook refuses 20 requests within ten minutes
from any mix of addresses (a spread-out attack). Opening is a single Redis `SET NX`, so exactly one request across all
dashboard instances raises the alert:

- one `webhook.abuse_incident` audit event, always;
- one post in the staff channel `WEBHOOK_ALERT_CHANNEL_ID`, when it and `DISCORD_BOT_TOKEN` are set. The post names the
  webhook, what happened and the latest reason, never the address or any payload.

Every later refusal keeps the incident open for another hour. Only after an hour without a refused request can a new
incident, and a new alert, start.

## Storage

Counters live in Redis under `arrakis:{webhook-guard:<webhook>}:*` (one hash tag per webhook, so the Lua script works on
Redis Cluster): a per-address strike counter (ten minutes), a per-address block (15 minutes), a per-webhook refusal
counter (ten minutes) and the incident marker (one hour after the last refusal). Addresses are hashed in key names.
Without Redis the same rules run in the process's memory. If the counters cannot be read, requests go on to the
webhook's own checks, which still refuse a wrong secret.

## What to do on an alert

1. Open Staff > Audit log and search `webhook.` to see the address and reason.
2. If the reason is a wrong secret from an address you do not know, the block already slows it down; block it at the
   proxy or firewall if it continues.
3. If the real sender is being refused (a rotated secret not updated on one side, a wrong clock for Dune Docker), fix
   that side; its block ends by itself after 15 minutes.
4. If the secret may have leaked, rotate it in the sender (Ko-fi API page, GitHub webhook settings, Console webhook)
   and in the dashboard settings. See [incident response](incident-response.md).
