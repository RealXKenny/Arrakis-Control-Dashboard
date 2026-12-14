# Bot control from the portal

The **Discord bot** page (`/admin/bot`, administrators) shows whether the bot is up and lets staff pause or resume its
modules without a restart. It is the first part of the portal's bot dashboard; panels, announcements and channel/role
settings follow in later releases.

## How control is handed over

The bot has no HTTP listener and the dashboard never calls it. The bot **pulls** instead:

1. Every 15 seconds each bot shard sends `POST /api/v1/bot/control` (Bearer `BOT_API_TOKEN`, 60 per minute) with its
   version, the switch revision it runs on and, for each module it knows, whether it is set up (`configured`) and
   running.
2. The dashboard stores that report (Redis `arrakis:bot-control:v1:report`, kept 7 days) and answers the switches staff
   set: `{ ok, apiVersion: "1", revision, updatedAt, paused: [<module id>] }`.
3. The bot pauses every listed module and resumes the rest. It saves the answer in PostgreSQL (when set up), so after a
   restart it runs on the last switches it saw, even while the dashboard is down. A failed check changes nothing.

Environment variables stay the defaults: a module the bot has not set up (for example `CHATBOT=off`) shows as **Not set
up**, and resuming it here does not turn it on. A paused module keeps its configuration and data; only its message
handling stops. Slash commands keep working.

## Modules

| Id                 | Pauses                                                        |
| ------------------ | ------------------------------------------------------------- |
| `chatbot`          | Answers to pings and automatic replies in public channels.    |
| `ticket-assistant` | The ticket helper's answers inside new tickets.               |
| `leveling`         | XP and level roles for chat messages.                         |
| `suggestions`      | Suggestion thread summaries and tagging.                      |
| `music-requests`   | Songs typed into the music request channel.                   |
| `honeypot`         | Softbans in the trap channel. Pausing lets spam bots through. |

The catalog lives in `src/features/bot/control.ts`; the bot's copy must use the same ids. Unknown ids in a report are
dropped, so an older dashboard and a newer bot still agree on the modules they share.

## Changing a switch

`POST /api/v2/admin/bot` with `{ module, paused, revision }` needs the administrator tier and the admin step-up
(20 per minute). `revision` must be the one the page read; a change made from a stale page gets `409 STATE_CONFLICT`
(Lua compare-and-set on `arrakis:bot-control:v1:switches`). Every change, refused or saved, is an `admin.bot_module`
audit event with the module and the new state. The page refreshes every 15 seconds while open and shows **Waiting for
the bot** until the bot's report matches the switch.

A damaged switches record is read as "nothing paused", so storage trouble can never stop a module by itself.
