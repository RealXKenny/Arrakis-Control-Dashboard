# Notification preferences (N093)

Open **Notifications → Actionable inbox → Notification preferences**. Preferences apply to the inbox's Assets, Supply, Market, Operations, Events, Maintenance and Assistance categories, including urgent alerts. They do not change existing chat/support notifications, sound settings, game state or source permissions. Unsupported market/stockpile/generator monitoring remains unsupported; a preference does not enable those engines. Existing records without newer feature fields receive enabled, zero-cooldown defaults when read.

## Controls

- Enable or disable each category independently. All categories default on.
- Configure each category's cooldown from zero through 10,080 whole minutes (seven days). Zero is the default and disables cooldowns. **Reviewed** starts a cooldown for that specific alert; it does not pause unrelated alerts in the category or mark game work complete.
- Enable quiet hours using start/end local times and a saved IANA timezone, such as `America/New_York`. Defaults are disabled, 22:00–07:00, UTC. **Use device timezone** fills the timezone field; it is saved only with the form. Overnight windows work across midnight. Start is inclusive, end exclusive. Enabled windows require different start/end times. Daylight-saving skipped/repeated hours follow the selected timezone's local clock.
- **Dismiss** hides the current alert version. A changed title, detail, priority or destination changes its content fingerprint and may bring it back. **Snooze** pauses the alert identifier for 15 minutes, one hour, eight hours or 24 hours, even if the reading changes.
- **Show muted alerts** reveals currently authorized suppressed alerts and their reasons. **Restore alert** removes that alert's dismissal, snooze and review timestamp. Category and quiet-hour rules still apply.
- Form edits are drafts until **Save notification preferences**. **Discard preference changes** restores the last confirmed configuration. **Reload saved settings** discards the local draft and checks the current authorized inbox/settings again.

Rules use the server-supplied check/confirmation time. Inbox categories marked urgent (see Quiet hours below) are not hidden during quiet hours. Quiet-hour boundaries, snooze expiry and cooldown expiry take effect on the next inbox check or confirmed settings action; there is no catch-up burst or automatic unmuting of stale source snapshots. Device notifications (below) are the only background delivery. Refresh after a window ends. Existing hidden-document clearing and fresh guild-source verification remain in force.

Defaults preserve N092's behavior. Muting is presentation policy, never authorization: source reads still require existing session/character/guild checks, and current authorized summaries are returned even when muted. Preferences send no email, Discord messages or sounds; device notifications below are opt-in per browser.

## Quiet hours (#131)

Under **Urgent during quiet hours** in the same card, a member ticks the inbox categories (for device notifications and the inbox view) and the Discord DM kinds that should still arrive during quiet hours. Both lists are empty by default and are saved with the rest of the preferences (`quiet.urgent`, `quiet.urgentDms`); records saved before #131 read as empty lists.

- **Time zone.** Quiet hours follow the time zone saved with them, for the inbox, device notifications and Discord DMs alike.
- **Device notifications.** During quiet hours the worker (`planPush` in `features/inbox/server/push.ts`) pushes only alerts in urgent categories and leaves the rest unseen. The first check after quiet hours end pushes every alert that arrived during them in one notification. An alert that cleared before quiet hours ended is not pushed.
- **Discord DMs.** In the bot reminders feed, after the mute switches and the daily digest, optional DMs for members in quiet hours are held (`features/inbox/server/dm-quiet.ts`), except kinds marked urgent and critical upkeep alerts, which are always sent. When quiet hours end, the held DMs arrive as one `inbox-digest` item with `digest.source: 'quiet'`, id `inbox-quiet:<user id>:<local day>` and the title "Alerts from your quiet hours"; the bot writes it in the member's language under that heading. Members on the daily digest keep getting the digest instead.
- **Storage.** Per member under the hash tag `{dm-quiet:<user id>}`: `pending`, `seen`, `done:<day>` and `sealed:<day>`, with the same limits and expiry as the daily digest, plus the set `arrakis:dm-quiet:v1:members` of members with something held or sealed, so the feed only checks those. Settings are read with `peekNotifications`, which does not extend the 90-day retention.
- **Failures.** If a recipient's preferences can't be read, their DM is kept out of that poll and stays due, so a read failure never wakes a member in quiet hours. Held bundles take at most 150,000 bytes of one feed answer.
- **Limits.** One quiet-hour bundle is cut per member and local day; DMs held in a second quiet window on the same day arrive after the next day's quiet hours. A bundle the bot could not send within 3 hours is not sent later.
- **Rollback.** Turning quiet hours off sends what is held on the next poll. Deploying an older dashboard leaves the `dm-quiet` keys to expire on their own (3 to 4 days); the member set has no expiry and can be deleted.

## Persistence, privacy and concurrency

Redis stores one versioned record at `arrakis:notifications:v1:<SHA-256(account ID)>`. It contains a UUID revision, configuration and at most 120 recently touched alert controls. Controls store opaque per-account alert IDs, content fingerprints and server-generated dismissal/review/snooze metadata. Alert text, source records, coordinates, guild rosters and inventory snapshots are not persisted. Adding a 121st distinct control evicts the oldest touched control; an evicted dismissal may appear again. Restoring leaves a revision so stale tabs cannot recreate removed controls.

The stored record is bounded to 64 KiB, with 90-day inactivity retention refreshed on read/write. Each read and atomic compare-and-set uses one Redis key, compatible with standalone and Cluster without multi-slot operations or database-selection commands. Concurrent first saves and config/action races have one winner. Corrupt, oversized, wrong-type or unavailable storage fails closed instead of silently replacing preferences with defaults. No automatic mutation retry occurs. An uncertain/timed-out save requires explicit reload before another attempt. Snooze/review timestamps are generated by the server; callers cannot submit deadlines.

## API

`GET /api/v2/inbox/preferences` returns `{ record, checkedAt }`. A missing record returns validated defaults with a null revision. `GET /api/v2/inbox` includes the same envelope in `notifications` alongside `data`. A preference read failure prevents loading/rendering an inbox that ignores stored controls.

`POST /api/v2/inbox/preferences` accepts one strict action:

| Action      | Fields beyond `action`                                                                   |
| ----------- | ---------------------------------------------------------------------------------------- |
| `configure` | `revision`, `config` (schema version 1, all seven feature settings, quiet-hour settings) |
| `dismiss`   | `revision`, opaque 64-character hex `id`, 64-character hex content `fingerprint`         |
| `snooze`    | `revision`, `id`, `minutes` (15, 60, 480 or 1440)                                        |
| `review`    | `revision`, `id`                                                                         |
| `restore`   | `revision`, `id`                                                                         |

Responses return the confirmed record and server check time. Subsequent writes must carry its UUID revision. Stale revisions return 409; drafts remain visible. Request bounds are 16 KiB (a "Mark all as read" of 120 alert ids needs about 8 KiB). Unknown fields, ownership claims, timestamps, invalid zones and out-of-range values are rejected. Both endpoints derive ownership only from the verified session, do not require a game guild or character link, return no-store JSON and share a 30-request/account/minute budget that fails closed. Mutations require same-origin JSON requests. Invalid or invented opaque IDs can affect only the caller's bounded private controls, never another account or source eligibility.

## Operations and verification

No dependency, environment setting or explicit migration is required: records initialize lazily. Deployment rollback can stop reading these keys without touching source/progression data; retention eventually removes inactive preferences. Do not delete production records to reset a test. Schema version 1 rejects unknown versions rather than guessing their meaning.

Run standard checks, production build/smoke and the browser suite. Focused tests live in `tests/unit/inbox/preferences.test.ts`, `tests/api/notification-preferences.test.ts`, `tests/browser/notification-preferences.spec.ts` and `tests/integration/redis-notification-preferences.test.ts`. Real disposable standalone/Cluster integration covers account isolation, retention, concurrent first writes/config/action races, server timestamps, restore revisions, 120-control bounds and corrupt/wrong-type/oversized storage. Never configure integration targets against production; the test harness flushes its target.

Browser coverage includes persistent dismiss/snooze/review/restore, category and timezone quiet-hour controls, urgent muting, cross-account privacy, stale-tab conflicts, failed saves, touch-enabled workflows, five viewport widths from 320 to 1440px and WCAG AA automation with the editor open. Native Safari, physical devices and screen-reader products remain unverified.

### Validation evidence (15 November 2026)

- Local unit/API/architecture: 1,657 passed; 32 existing Windows platform cases skipped.
- Full Chromium browser suite: all 189 cases passed, including all three notification-preference workflows. A 320px editor overflow found during focused testing was fixed and the assertion retained.
- Formatting, typecheck, lint, documentation links/formatting, AI configuration checks, production build and both production smoke suites passed.
- [Implementation CI](https://github.com/RealXKenny/Arrakis-Control-Dashboard/actions/runs/43746900012) passed all required checks, four browser shards, production smoke and 175 real standalone Redis integration tests (four Cluster-only skips). All five new notification storage cases passed.
- [Six-node Redis Cluster](https://github.com/RealXKenny/Arrakis-Control-Dashboard/actions/runs/43746895645) passed all 179 tests, including the same five storage cases and existing failover coverage.

Screenshots from the running application with sanitized disposable fixtures were visually reviewed: [desktop editor](../assets/screenshots/notification-preferences-desktop.png) and [mobile editor](../assets/screenshots/notification-preferences-mobile.png). Final documentation-commit CI is recorded in PR #11's checks/comments. No production player records were changed.

## Device notifications

When the operator sets `WEB_PUSH_PUBLIC_KEY`, `WEB_PUSH_PRIVATE_KEY` and `WEB_PUSH_SUBJECT` (create the key pair with `npm run push:keys`), the inbox shows **Device notifications**. **Turn on for this device** asks the browser for permission, registers the small `/push-sw.js` service worker and saves the browser's push subscription. **Send a test** sends one test message (three every ten minutes) and **Turn off on this device** removes it. iPhone and iPad need the dashboard installed to the Home Screen first (see below).

### iPhone and iPad (#133)

Safari on iPhone and iPad offers Web Push only to a site opened from its Home Screen icon, on iOS or iPadOS 16.4 or later. A Safari tab has no `PushManager` at all, so the old settings could only say the browser was unsupported. The settings now read the device after the page has loaded (`features/inbox/push-support.ts`, `pushSupport()`) and show one of these instead of the **Turn on for this device** button:

| State         | When                                                                                                                  | What the member sees                                                                                                                                                                                                                   |
| ------------- | --------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ios-install` | iPhone, iPad or iPod (or an iPad that reports a Mac with touch) without push support, not opened from the Home Screen | Five steps: open the page in Safari, Share then **Add to Home Screen**, leave **Open as Web App** on and tap **Add**, open Arrakis Control from the new icon and sign in, come back and tap **Turn on for this device** then **Allow** |
| `ios-update`  | iOS or iPadOS older than 16.4                                                                                         | Update in Settings, General, Software Update, then add the dashboard to the Home Screen                                                                                                                                                |
| `blocked`     | The browser's permission is `denied` (also right after the member taps **Don't Allow**)                               | On Apple devices: Settings, Notifications, Arrakis Control. Elsewhere: the browser's site settings. A site can never ask again after a refusal                                                                                         |
| `unsupported` | Any other browser without service workers, `PushManager` or `Notification`                                            | Try a current Chrome, Edge, Firefox or Safari                                                                                                                                                                                          |

A dismissed prompt (`default`) is not a refusal: the member is told to tap the button again and choose **Allow**. A device that is already subscribed always shows its buttons, so it can still be tested or turned off.

The root layout also sets what Safari uses when adding the page: `apple-touch-icon` `/app-icon/180.png` (rendered from `src/app/icon.svg` on the opaque app background, because iOS fills transparency with black), the Home Screen title `Arrakis` and the `mobile-web-app-capable` and status bar tags. Setting `icons` in the metadata replaces the tag Next emits for the file icon, so `/icon.svg` is listed there as well. The server side needed no change: Apple endpoints (`*.push.apple.com`) were already accepted, `WEB_PUSH_SUBJECT` must be a `mailto:` or `https:` address as Apple requires, and the service worker shows a notification for every push, which Safari also requires.

Tests: `tests/unit/inbox/push-support.test.ts` (each state from user agent, touch points, standalone mode and permission), `tests/unit/app/install-manifest.test.ts` (the 180 px icon is an opaque PNG) and `tests/browser/push-guide.spec.ts` (an iPhone Safari tab without `PushManager` gets the steps and no button, an old iPhone gets the update text, a denied permission gets the settings path, and every page carries the Apple icon, title and favicon). Not tested: a physical iPhone or iPad, which no CI runner has; Chromium with an iPhone user agent stands in for the device.

The `web-push` background worker checks each subscribed member's inbox every five minutes with the same loader and permission checks as the inbox page, applies these preferences (disabled categories, cooldowns, dismissals, snoozes and quiet hours) and pushes only alerts it has not pushed before, or whose reading changed. The first check after turning notifications on only records what is already there. A message names the categories with news and how many alerts, never the alert text; tapping it opens the inbox.

Each subscription is tied to the signed-in session that created it. Signing that device out, or **Sign out everywhere**, stops its notifications on the next check, and a browser that drops its subscription (push service 404 or 410) is removed. Up to ten browsers per member. Only the push services browsers use (Google, Mozilla, Apple, Microsoft) are accepted as endpoints, and messages are encrypted end to end (RFC 8291) and signed with the dashboard's VAPID key (RFC 8292), so the push service never sees the content. Redis keeps `arrakis:push:v1:subs:<account ID>` (endpoint, browser public key and secret, session digest), the member list and the IDs of alerts already pushed (30 days). The same service worker also keeps the installed app's offline copies of the Portal, Holdings and Base upkeep pages, but only after the installed app switches that on; see [Offline view of your last Portal visit](offline-app.md).

`GET /api/v2/inbox/push` returns `{ enabled, publicKey, devices }`. `POST /api/v2/inbox/push` takes `{ action: "subscribe", subscription }`, `{ action: "unsubscribe", endpoint }` or `{ action: "test" }`.

## Discord DMs (#85)

The **Discord DMs** card under the inbox settings picks which kinds of direct message the Discord bot sends. It is the same setting as the bot's `/notify` command and the **Notification settings** button under every bot DM, so a change in one place shows in the other.

| Kind                              | Bot DMs it covers (reminders feed `kind`)                                                                                                           |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Base upkeep                       | `upkeep-low`                                                                                                                                        |
| Market and bounties               | `market-price`, `bounty`                                                                                                                            |
| Reminders                         | `advent-last-door`                                                                                                                                  |
| Events and guild operations       | `event-reminder`, `event-payout`, `operation-reminder`, `operation-changed`, `operation-cancelled`, `poll-opened`, `poll-closed` (DM delivery only) |
| Storms, Friends, Weekly summaries | Reserved for bot DMs of those kinds; nothing sends them yet                                                                                         |

- **Muting only.** A switch turns a kind off; it never starts DMs. Upkeep DMs still need `/base alerts on` or the Upkeep page, and market DMs still need a price alert. Channel posts, moderation DMs (warnings, bans), ticket DMs and `/remind` reminders a member asked for in DMs are not covered.
- **Storage.** Redis hash `arrakis:discord-dms:v1`, one field per Discord user ID with `{ off, updatedAt }`. A member with everything on has no field. There is no expiry, unlike the inbox preferences, so an opt-out never lapses for members who never open the dashboard. Last write wins: both writers send the whole list.
- **Where it applies.** `GET /api/v1/bot/reminders` leaves out recipients who turned the item's kind off, and drops DM items left with nobody, so every bot version respects it. If the settings can't be read, optional DM items are held back for that poll and go out once Redis answers, still within their window. A damaged field counts as unreadable, never as everything on.
- **APIs.**
  - `GET/POST /api/v2/inbox/discord-dms` `{ off: kind[], digest?: { hour, timeZone } | null }`: session owner only, same-origin, 1 KiB body, 30 per member per minute, fail closed. `settings.digest` in the answer is the daily digest choice (#114), `null` for instant DMs; a POST without `digest` keeps it.
  - `POST /api/v1/bot/dm-settings` `{ userId, action: status | set, off? }`: bot token, the requesting member only, 20 per member per minute. It answers `status: ok` with `kinds` and `off`, or `status: unavailable`. Examples are in `tests/fixtures/bot-api/dm-settings.json`.
  - Every change is audited as `notifications.discord_dms_changed` with `source: dashboard` or `discord`.

## Daily digest (#114)

Under **How Discord DMs arrive** in the same card, a member picks **Right away, one DM per alert** (the default) or **One daily digest**, with an hour (00:00 to 23:00) and a time zone (the browser's own by default). The digest is one DM a day that lists every optional DM held back since the last one, written by the bot in the member's dashboard language.

- **What is collected.** Every optional DM kind in the table above, after the mute switches: a muted kind is neither sent nor collected. Critical upkeep alerts (`upkeep-low` with `urgent: true`) still go out at once, because waiting could cost a base. Channel posts and DMs that are not optional (moderation, tickets, `/remind`) never wait.
- **When it goes out.** On the first reminders feed poll at or after the chosen hour in the member's time zone. One digest per local day: moving the hour later the same day does not send a second one. A day with nothing held sends nothing.
- **Storage.**
  - Settings: no-expiry hash `arrakis:dm-digest:v1:settings`, field = Discord user ID, `{ hour, timeZone, updatedAt }`; members on instant DMs have no field. It is separate from `arrakis:discord-dms:v1`, so the bot's `/notify` (which saves only the switches) never changes the digest choice.
  - Per member, under the hash tag `{dm-digest:<user id>}`: `pending` (held items, id to compact JSON, at most 20 listed plus an `#overflow` count, 3-day expiry), `seen` (item ids already held, 4 days, so an item served on several polls is held once and never lands in two digests), `done:<day>` (the day's digest was cut, 3 days) and `sealed:<day>` (the cut digest, served for 3 hours).
  - A held entry keeps the item's id, kind, title, link, hold time and typed details (`upkeep`, `market`, `payout`, `bounty`, `advent`, `eventId`), never the recipients, locales or long text; entries over 1,000 bytes keep only the headline.
  - Switching back to instant DMs drops what was waiting; instant DMs start with the next new alert.
- **Feed.** `GET /api/v1/bot/reminders` (`features/inbox/server/dm-digest.ts`, `routeDigests`) takes digest members off optional DM items and holds the item for them, then adds one `inbox-digest` item per due digest: id `inbox-digest:<user id>:<local day>`, one recipient, English fallback `title`/`text`, link to `/inbox`, and `digest: { day, entries, more }`. Digests take at most 500,000 bytes of one answer (the bot refuses answers over 1 MB); the rest wait for the next poll. If the digest settings can't be read, optional DMs are held back for that poll, like the mute switches; if a hold can't be written, that DM is not sent instantly either and is held on a later poll while it is still due. Examples are in `tests/fixtures/bot-api/reminders.json`.
- **Bot.** Arrakis Control Bot 2.1.1 and later write the digest. Older bots skip the `inbox-digest` kind, so deploy the bot together with the dashboard before members switch.
- **Limits.** The digest sums up the DMs the bot would have sent, not the whole dashboard inbox: the inbox is read live for a signed-in member and has no background copy. A digest that the bot could not send within its 3 hours (for example, while the bot is offline) is not sent later.
- **Audit.** Saves are audited as `notifications.discord_dms_changed` with `delivery: instant` or `digest <hour>:00 <time zone>`.
