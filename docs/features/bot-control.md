# Bot control from the portal

The **Discord bot** page (`/admin/bot`, administrators) shows whether the bot is up and lets staff pause or resume its
modules without a restart (**Overview**), refresh the bot's panels (**Panels**), post announcements (**Announcements**)
and change the bot's channel and role settings (**Settings**).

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

## Reply times (#146)

The **Overview** tab shows a **Reply times** card under the bot status. It comes from the bot's once-a-minute check-in
(`POST /api/v1/bot/heartbeat`, optional `replies` field from bot 2.1.1): how long commands took over the bot's last
hour, measured by the bot from when a command starts running until it finishes, including every dashboard or Console
call it waits for (Discord's delivery time is not included). The card shows the share within one second, the median and
the 95th percentile, then the same for the most used commands (up to 15, by full name such as `/bank balance`). It reads
**On target** when at least 95% finished within one second (`REPLY_GOAL_SHARE` in `src/features/bot/control.ts`), else
**Below target**, and marks commands under 95%. Only command names and numbers are sent; the heartbeat schema
(`features/server-status/server/bot-heartbeat.ts`) refuses anything else. The latest check-in is kept as before; there
is no history of reply times yet. A bot older than 2.1.1 shows "This bot version does not report reply times yet".

## Command usage (#142)

Under Reply times, a **Command usage** card shows how often each command was used over the last 30 days and which
commands nobody used. It comes from the bot's five-minute stats feed (`POST /api/v1/bot/stats`, optional `commandUsage`
section from bot 2.1.1 with a database): the bot counts every slash and Apps command that starts running per UTC day
and full name in its PostgreSQL table `bot_command_usage`, and sends the 30-day totals, every used command by count
(most used first, at most 300) and the commands in its command list with no use (at most 300). `since` is the first day
with counts when the bot has counted for less than 30 days, shown as "Counted since".

The card shows the total uses, how many commands were used and how many were not, the 15 most used commands with their
share of all uses (`COMMAND_USAGE_TOP` in `src/features/bot/control.ts`), the rest in a closed **Other used commands**
box and the unused ones in a closed **Not used in the last 30 days** box. Only command names and counts are accepted:
the stats schema (`features/bot/server/bot-stats-store.ts`) refuses names that do not look like a command and any extra
field. The reading is the stats feed's latest (kept 7 days); a bot that has not sent it shows a note instead.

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

`POST /api/v2/admin/bot` with `{ action: "module", module, paused, revision }` needs the administrator tier and the admin step-up
(20 per minute). `revision` must be the one the page read; a change made from a stale page gets `409 STATE_CONFLICT`
(Lua compare-and-set on `arrakis:bot-control:v1:switches`). Every change, refused or saved, is an `admin.bot_<action>`
audit event (`admin.bot_module` here) with the details of the change. The page refreshes every 15 seconds while open and shows **Waiting for
the bot** until the bot's report matches the switch.

The switches record also keeps `pausedAt` (when each paused module was paused, epoch ms). Pausing an already paused
module does not move its time, and resuming removes it. The public **Service status** page lists paused modules with
that time, but not who paused them. The bot never receives `pausedAt`, so the bot API answer is unchanged.

**Pause history** on the Overview tab lists the last 50 pauses and resumes, newest first, with the Discord id of the
administrator and the time. It is read from the audit log (successful `admin.bot_module` events, walking up to 10,000
entries), so it needs `AUDIT_LOG_REDIS=true` and only goes back as far as the audit log keeps events
(`AUDIT_LOG_RETENTION_DAYS`, `AUDIT_LOG_MAX_ENTRIES`). Refused changes are not listed.

A damaged switches record is read as "nothing paused", so storage trouble can never stop a module by itself.

## The bot's server directory

The pickers need the server's channels and roles, which only the bot can see. Shard 0 sends them to
`POST /api/v1/bot/guild` a minute after it starts and every five minutes: channel and role names and ids, whether a role
is managed by an integration or carries moderation or admin permissions (`elevated`), the labels of the panels it keeps,
and each channel/role setting it reads with the value it runs on. No members, messages or permissions beyond that flag.
It is kept in Redis (`arrakis:bot-control:v1:guild`, 7 days). Until it arrives the Panels, Announcements and Settings
tabs say so, and every job that needs it is refused with `409 BOT_DIRECTORY_MISSING`.

## Jobs: panels, announcements and restart

| Action               | Body                                                                                                                       | Checked against the directory                                                                                    |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `refresh-panel`      | `{ label }`                                                                                                                | A panel the bot reported (`UNKNOWN_PANEL`)                                                                       |
| `refresh-all-panels` | `{}`                                                                                                                       |                                                                                                                  |
| `announce`           | `{ channelId, title (200), body (3,500), roleId/null, buttons?, translate? }` (up to 5 `{ label (80), url (https, 512) }`) | A text or announcement channel; a role that is not managed and not @everyone (`UNKNOWN_CHANNEL`, `UNKNOWN_ROLE`) |
| `restart`            | `{}`                                                                                                                       | Owner tier only (`OWNER_REQUIRED`)                                                                               |

Jobs are kept in `arrakis:bot-control:v1:actions` (newest 50, at most 10 waiting, else `429 TOO_MANY_JOBS`). One Lua
script moves waiting jobs to **sent** as it hands them to the bot, at most five per check and only to the shard that
reports `takesActions` (the ready primary shard), so a job is never handed out twice and an announcement is never posted
twice. The bot reports `{ id, ok, message }` on its next check; only a sent job can be finished. A sent job with no
answer after two minutes shows **No answer** (the bot most likely restarted while running it). The bot posts
announcements as a Components V2 card that pings only the chosen role, with any link buttons in one row under the text,
and runs a restart only after it reported the job. Job params are strings, so link buttons reach the bot as
`params.buttons`, one JSON array (`[{"label":…,"url":…}]`); a job without buttons has no such param. Bots before 2.0.32
ignore it and post the announcement without buttons.

Staff can attach up to 4 pictures, GIFs or videos (PNG, JPG, GIF, WebP, MP4, WebM or MOV, 50 MB each) to an
announcement (bot 3.0.3). The page uploads each to `POST /api/v2/admin/bot/files`; it waits in
`data/announcement-uploads` (or `ANNOUNCEMENT_UPLOAD_DIR`) until the bot fetches it with `POST /api/v1/bot/files`,
and is deleted after 32 days. All waiting files together may take 1 GB. A server without Discord boosts refuses files
over 10 MB, and the job then reports the refusal.

Announcements get the bot's **Translate · Übersetzen · Traduire** button by default (bot 2.0.32): members who press it
get a private copy in their Discord language from the bot's AI model. Unticking **Add a Translate button** sends
`translate: false`, which reaches the bot as `params.translate` = `off`; when it is on no param is sent. The button's
label (33 characters) shares the message's 3,500 characters like link button labels.

## Scheduled announcements (#152)

An announcement can wait for a time instead of going out at once. **Post at (optional)** on the Announcements tab takes a
date and time in the browser's own time zone; the page sends it as `postAt` (epoch milliseconds) on the same `announce`
action. The server checks the time against its own clock (at least a minute and at most 30 days ahead, else
`400 BAD_SCHEDULE_TIME`), checks the channel and role exactly like a post sent now, and saves the job's params instead of
queueing them. The **Preview** under the form shows the ping, title, message and buttons as the bot will post them, with
the channel and time; Discord formatting is shown as typed.

The **Scheduled announcements** card lists waiting posts soonest first, with their time and channel, then those that
finished in the last seven days (**Sent to the bot**, **Failed** with the reason, or **Cancelled**). **Cancel** sends
`{ action: "cancel-announcement", id }` (audited as `admin.bot_cancel_announcement`); it only works while the post is
still waiting (`409 NOT_SCHEDULED` once it has been handed over).

| Part    | Detail                                                                                                                                   |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Storage | Redis hash `arrakis:bot-control:v1:scheduled`, field = id, no expiry; finished entries are removed after seven days                      |
| Limit   | 20 waiting at once (`429 TOO_MANY_SCHEDULED`)                                                                                            |
| Worker  | `scheduled-announcements`, every 30 seconds                                                                                              |
| Timing  | The worker queues a due post as a normal `announce` job; the bot asks for jobs every 15 seconds, so it posts within a minute of the time |

Each state change that can race runs in one Lua script: adding (with the limit), cancelling (only while waiting) and
taking due posts. A due post is marked **posting** before its job is queued, so a dashboard that stops between the two
never queues it twice; one left **posting** for five minutes is marked failed so staff can check the channel and schedule
it again. When the bot's job queue is full (ten waiting jobs) the post is marked failed with that reason instead of being
retried, because the job could have been saved before the error. Once queued, the job shows under **Recent jobs** with the
bot's own answer. The job carries the administrator who scheduled it, and nothing new reaches the bot: bots of any
version post a scheduled announcement like any other.

## Settings: channels and roles

`{ action: "setting", key, value, revision }` saves one override (`value: null` goes back to the bot's environment
value) with a revision compare-and-set on `arrakis:bot-control:v1:settings`. The key must be one the bot reported, and
the value a channel of the right kind (a category for `*_CATEGORY_ID`) or, for a role setting, a role that is not
managed, not @everyone and not `elevated`, so no setting can hand out moderation or admin power. The bot itself keeps
staff tier roles, the staff application reviewer/accepted roles, `BOT_CONTROL_CHANNEL_ID` and `AUDIT_CHANNEL_ID` out of
its list, and only applies keys from its own catalog.

Every check answers `settings: { revision, values }`. The bot saves a new revision in PostgreSQL and applies it the next
time it starts, before it reads its environment; it reports `settings: { appliedRevision, savedRevision }`. The page shows
**Restart needed** while the applied revision differs from the saved one, and owners can restart the bot from the page.
A damaged settings record reads as no overrides, so storage trouble never moves the bot to other channels.

### Channel lists (#57)

A setting of kind `channels` (keys ending in `_CHANNEL_IDS`) holds up to 25 channels, saved as their ids separated by
commas, such as `300000000000000002,300000000000000001`. The first one is **Chatbot channels** (`CHATBOT_CHANNEL_IDS`,
bot 2.1.1): the channels where the chatbot answers pings; pings anywhere else get a short pointer to them. The page shows
the picked channels as chips with a remove button, a picker that adds one more, and **Use the default** to go back to the
bot's environment value (removing the last channel does the same). Every change saves the whole list with the same
revision check. The server takes only distinct channels the bot reported that are not categories, and never a list on a
single-id setting. History entries name every channel in the list.

Bots older than 2.1.1 don't report list settings. A 2.1.1 bot talking to an older dashboard gets HTTP 400 for the
directory, sends it again without list settings and keeps them out until it restarts, so deploy the dashboard first.

## Settings history and undo (#153)

Every module pause or resume and every channel or role override saved on the Bot page is added to a settings history:
when, the Discord id of the staff member, what changed (module or setting) and the old and new value (**Running** or
**Paused**; a channel, a role or **Default** for the environment value). The **Settings** tab lists the newest 50.
Changes that change nothing, such as pausing a module that is already paused, are not added.

**Undo** sends `{ action: "undo", id }`. It puts the old value back through the same revision compare-and-set as a
normal change, adds that as a new history entry marked as the undo of the earlier one, and is audited as
`admin.bot_undo`. It needs the same administrator tier and step-up as any change. Undo is refused (and the page shows
**Changed again since** instead of the button) when the setting no longer has the value that change set, so an undo
never throws away someone's newer change: undo the newer change first. Putting back an old channel or role is checked
against the bot's current server directory like any other change, so an old value that has since become a moderator
role, or a channel that no longer exists, is refused.

The history is a Redis list, `arrakis:bot-control:v1:history`: the newest 200 entries, no expiry, one JSON entry each
(`id`, `at`, `actor`, `kind`, `target`, `before`, `after`, `undoOf`). It is kept in its own key rather than inside the
switches or settings records, because those are read with strict schemas and an older dashboard would read a record with
an extra field as damaged after a rollback. The change and its history entry are therefore two writes: when the history
write fails, the change is already saved and audited, and the page reports "Saved, but the change could not be added to
the settings history." A history that cannot be read shows as empty; the rest of the page keeps working. Changes made
before 2.1.1 are not in the history; pauses and resumes from before then remain in **Pause history** on the Overview tab.

## XP boosts and level roles (#88)

The Discord bot page also holds double XP boosts (15 minutes to 7 days, 20 at most) and level roles (25 at most), saved through `/api/v2/admin/community-xp` behind the administrator step-up. Roles with moderation or admin power, managed roles and @everyone are refused. The bot reads them from `POST /api/v1/bot/community-xp` every minute.
