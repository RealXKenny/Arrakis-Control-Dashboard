# Live map stream

## Purpose

Follows your own character on the map from the Console's realtime stream, about five times a second, instead of
asking every three seconds. Roadmap item #33. Off unless `CONSOLE_REALTIME_STREAM=true`; without it the map keeps polling
exactly as before.

## Requirements

- A Console with **Realtime Data** and its position agent (see the Console's realtime guide and
  [RedBlink integration](../integrations/redblink-dune-docker.md)).
- `DUNE_API_KEY` with **Realtime Data → Read** and **Players → Read**, and the agent's player positions turned on
  (`DUNE_REALTIME_AGENT_PLAYERS=true` on the Console host).
- `DUNE_API_URL` over HTTPS, or HTTP on loopback.

## How it works

1. The map polls `GET /api/v2/map/player-live` as before. When the stream is on, the answer carries `stream: true`.
2. Once that poll has matched your character, the browser opens `GET /api/v2/map/player-live/stream?map=` (server-sent
   events) and stops polling.
3. The dashboard server holds **one** connection to the Console's `GET /api/realtime/stream` for all viewers (the
   Console allows four streams per key), keeps the latest state in memory and closes it 30 seconds after the last viewer
   leaves. It applies `snap` (full state) and `pos` (`d`: `[id, x, y, z]` rows, `r`: removed ids) events.
4. Each member's stream sends only that member's own position, matched with the same rules as the polling endpoint
   (single online player in the partition, matching pawn, ready source, fresh data, within 300 metres). It sends
   `position` when the position changes, at most five times a second, and at least every two seconds as a keep-alive.
   Other players' positions and raw objects are never sent.

## Safety

- The session and the character link are checked again every 30 seconds. A signed-out session ends the stream with
  `event: end` and `{"reason":"signed-out"}`; a changed link ends it with `unlinked`.
- Streams end after ten minutes with `renew`; the browser reconnects through the normal checks.
- Two open streams per member and 500 per server; 12 stream openings per member per minute.
- If the Console refuses the stream (401, 403 or 404), the server waits five minutes before trying again; other
  failures retry from 2 seconds up to one minute.
- In the browser, any stream error falls back to polling for at least a minute. After 30 seconds without a match the
  browser also returns to polling, so idle tabs do not keep the Console stream open.

## Assumptions to confirm on a live server

The Console documents the event names and fields but not every detail. The dashboard assumes that `pos` ids are the
same `i` values that `snap` objects carry, and that a `pos` event without `t` is current. An id it has not seen in a
`snap` is ignored until the next `snap`. If a Console version differs, the map simply falls back to polling.

## For developers

- `src/features/map/server/realtime-feed.ts`: the shared upstream subscription and SSE parser.
- `src/features/map/server/live-player-stream.ts`: the per-member stream and slot limits.
- `src/app/api/v2/map/player-live/stream/route.ts`: the route.
- `src/features/map/hooks/use-live-player.ts`: polling, switching to the stream, and the fallback.
