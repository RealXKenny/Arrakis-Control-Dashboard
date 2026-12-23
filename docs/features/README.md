# Features

- [Automatic seasons](automatic-seasons.md): numbered three-month seasons, deterministic 100-level generation, verified progress, automatic cosmetic claims and archived history.

| Feature                                                                                                                                                                  | Who uses it                     | Page                                                   |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------- | ------------------------------------------------------ |
| [Dashboard (portal, market, status)](dashboard.md)                                                                                                                       | Every member                    | `/` (Portal), `/market`, `/login`                      |
| [Character, holdings and storage](player-management.md)                                                                                                                  | Every member                    | `/character`, `/holdings`, `/storage`                  |
| [Vehicles](vehicles.md)                                                                                                                                                  | Every member                    | `/vehicles`                                            |
| [Maps](maps.md)                                                                                                                                                          | Every member                    | `/map`                                                 |
| [Service status](dashboard.md#service-status)                                                                                                                            | Every member                    | `/status` (always under More)                          |
| [Live game chat](live-chat.md)                                                                                                                                           | Every member                    | `/chat`                                                |
| [The Solaris Exchange](solaris-exchange.md)                                                                                                                              | Every member                    | `/casino`, `/casino/games/[game]`                      |
| [Player bank](bank.md)                                                                                                                                                   | Every member                    | `/bank`                                                |
| [Poker Activity](poker-activity.md)                                                                                                                                      | Verified members                | Discord Activity (`/activity/poker`)                   |
| [Guilds](guilds.md)                                                                                                                                                      | Members; leaders manage         | `/guilds`, `/guild`                                    |
| [Announcements and awards](announcements-and-awards.md)                                                                                                                  | Every member                    | `/announcements`, `/awards`                            |
| [Guild dues and activity](guild-dues.md)                                                                                                                                 | Guild members                   | `/guild`                                               |
| [Builds, loans, tournaments and clips](builds-loans-tournaments-clips.md)                                                                                                | Every member                    | `/builds`, `/loans`, `/tournaments`, `/clips`          |
| [Jobs board](jobs-board.md)                                                                                                                                              | Every member                    | `/jobs`, `/job` in Discord                             |
| [Guild recruitment and applications](guild-recruitment.md)                                                                                                               | Applicants, leaders             | `/guilds`, `/guild`                                    |
| [Base marketplace](marketplace.md)                                                                                                                                       | Every member                    | `/bases`, `/bases/upload`, `/bases/[id]`               |
| [Notifications](notifications.md)                                                                                                                                        | Every member                    | Top navigation                                         |
| [Sessions](sessions.md)                                                                                                                                                  | Members; administrators         | Sign-in, sign-out, revocation                          |
| [First-visit tour](first-visit-tour.md)                                                                                                                                  | Every member                    | Opens once by itself; account menu → **Take the tour** |
| [Offline view of your last Portal visit](offline-app.md)                                                                                                                 | Members using the installed app | Installed app without a connection                     |
| [Appearance studio](appearance.md) provides the Console default, all 66 upstream theme choices and custom role colors with shared helpers and browser-local persistence. |

[Saved activity views](activity-views.md) preserve named portal widgets, inbox/task filters and planning context across workspaces, with private per-account configuration at `/activity-views`.

[Personal data controls](personal-data.md) export or erase private notes, plans and retained sharing snapshots at `/personal-data`, with explicit scope review and stale-save protection.

[Data freshness and outages](data-freshness.md) distinguish successful source observations, attempted reads, stale/partial data and failures across the inbox and inventory/asset lookup panels.

[Ko-fi donations](kofi-donations.md) receive Ko-fi's payment webhook at `/api/v2/support/kofi` and feed the bot's Discord thank-you posts, keeping no email or address and nothing personal from private payments.

[Hall of fame](hall-of-fame.md) keeps the podiums of the last eight closed weekly Solaris and dungeon races and the characters with the most weekly wins, at `/hall-of-fame`.

[Player cards](player-cards.md) let a member publish an opt-in public card for their character at an unguessable `/card/<slug>` link, with the sections they choose.

[Server config](server-config.md) shows the game server's settings live from the Console at `/server-config`, with secrets removed and the client file lines players need.

[Ticket transcripts](ticket-transcripts.md) keep each closed Discord ticket's transcript at `/tickets/<id>/transcript` for `TICKET_TRANSCRIPT_RETENTION_DAYS`, readable only by the member who opened it and staff; the bot's archive post links there.

[Rule book](rule-book.md) lets administrators edit the community rules at `/admin/rules`, with a version history and optional Discord change notices; the bot rebuilds its rules post from `/api/v1/bot/rules`.

[Market planner](market-planner.md) keeps a private watchlist with price alerts, observed price charts, a shopping basket and budget, project shopping lists, saved filters and search history, plus completed-order activity and verified sales where the Console records them, at `/market/planner`.

[Keyboard command palette](command-palette.md) searches authorized navigation and explicitly looks up accessible bases/vehicles, with keyboard and mobile entry.

[Mobile quick actions](mobile-quick-actions.md) prepare supply searches, open owned/shared bases and take members directly to operation briefings from the Portal (`/`).

[Privacy center](privacy-center.md) controls reviewed, expiring member-link publication of profile, location, crafting and supply cards at `/privacy`.

[Terms of Service and Privacy Policy](legal-pages.md) are the public `/terms` and `/privacy-policy` pages for the dashboard and the bot, linked from every page footer.

[Progression planner](progression.md) keeps private character goals (pinned to the portal), research and recipe lists, skill builds, journey pins, an opt-in observation journal, a notebook and a return briefing at `/progression`.

[Personal tasks](personal-tasks.md) link private checklist entries to items, bases, vehicles, personal projects and goals at `/tasks`.

[Guild projects, crafting and shared supplies](guild-projects.md) plan guild construction budgets, shared stockpiles, procurement, reviewed contributions and crafting commissions at `/guild?tab=projects` and `/guild?tab=crafting`.

[Notification preferences](notification-preferences.md) add inbox category controls, timezone quiet hours, cooldowns, dismiss and snooze.

[Base upkeep](base-upkeep.md) combines base-care alerts, water history, stockpile minimums, container zones, inspections, reminders, blueprint revisions and relocation plans at `/upkeep`.

[Base backups](base-backups.md) turns a Console base download into a game base backup at `/base-backups` and imports it to the member's linked character.

[Guild operations and logistics](guild-logistics.md) add waitlists, readiness, briefings, waypoints, convoys and after-action reports to guild operations, plus templates, an availability board, fleet dispatch and Landsraad campaign targets at `/guild?tab=logistics`.

The [actionable inbox](actionable-inbox.md) combines authorized asset, supply and operation alerts at `/inbox`, with explicit coverage for unsupported monitoring sources.

| Feature                                                                   | Who uses it                          | Page                                                   |
| ------------------------------------------------------------------------- | ------------------------------------ | ------------------------------------------------------ |
| [Dashboard (portal, market, status)](dashboard.md)                        | Every member                         | `/` (Portal), `/market`, `/login`                      |
| [Customizable portal widgets](portal-widgets.md)                          | Every member, including solo players | `/`                                                    |
| [Character, holdings and storage](player-management.md)                   | Every member                         | `/character`, `/holdings`, `/storage`                  |
| [Vehicles](vehicles.md)                                                   | Every member                         | `/vehicles`                                            |
| [Maps](maps.md)                                                           | Every member                         | `/map`                                                 |
| [Service status](dashboard.md#service-status)                             | Every member                         | `/status` (always under More)                          |
| [Live game chat](live-chat.md)                                            | Every member                         | `/chat`                                                |
| [The Solaris Exchange](solaris-exchange.md)                               | Every member                         | `/casino`, `/casino/games/[game]`                      |
| [Player bank](bank.md)                                                    | Every member                         | `/bank`                                                |
| [Poker Activity](poker-activity.md)                                       | Verified members                     | Discord Activity (`/activity/poker`)                   |
| [Guilds](guilds.md)                                                       | Members; leaders manage              | `/guilds`, `/guild`                                    |
| [Announcements and awards](announcements-and-awards.md)                   | Every member                         | `/announcements`, `/awards`                            |
| [Guild dues and activity](guild-dues.md)                                  | Guild members                        | `/guild`                                               |
| [Builds, loans, tournaments and clips](builds-loans-tournaments-clips.md) | Every member                         | `/builds`, `/loans`, `/tournaments`, `/clips`          |
| [Jobs board](jobs-board.md)                                               | Every member                         | `/jobs`, `/job` in Discord                             |
| [Guild recruitment and applications](guild-recruitment.md)                | Applicants, leaders                  | `/guilds`, `/guild`                                    |
| [Base marketplace](marketplace.md)                                        | Every member                         | `/bases`, `/bases/upload`, `/bases/[id]`               |
| [Notifications](notifications.md)                                         | Every member                         | Top navigation                                         |
| [Sessions](sessions.md)                                                   | Members; administrators              | Sign-in, sign-out, revocation                          |
| [First-visit tour](first-visit-tour.md)                                   | Every member                         | Opens once by itself; account menu → **Take the tour** |
| [Offline view of your last Portal visit](offline-app.md)                  | Members using the installed app      | Installed app without a connection                     |
| [Advent calendar](advent-calendar.md)                                     | Every member                         | `/advent` (December)                                   |
| [Languages](languages.md)                                                 | Everyone                             | Footer language menu                                   |

Public pages: `/` (landing) and `/changelog`. Every page in the signed-in workspace calls `requireSession()` itself; anonymous
visitors are redirected to `/login`. Which data you see depends on your linked in-game character, resolved through the Console.

## Common requirements

A working [Console connection](../configuration/dune-console.md), Redis in production, and a member who holds the
configured Discord role. Features that read the Console show an "unavailable" state, without stacks or credentials, when it
cannot be reached ([Console connection troubleshooting](../troubleshooting/console-connection.md)).

## Linking your character

Character-specific pages require that your Discord account is linked to a character through the Console's Discord adapter
(RedBlink's link flow: `players/link` + `players/link/verify`, which whispers a verification code to the online player).
The dashboard displays the link; it does not create it. See [RedBlink integration](../integrations/redblink-dune-docker.md).
