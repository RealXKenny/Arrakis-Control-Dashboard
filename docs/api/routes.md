# API routes

Every route the dashboard serves, generated from the source by `node scripts/maintenance/api-reference.mjs`. Do not
edit this page by hand. What each route takes and returns is in the other pages of this folder.

| Route                                                                          | Methods           | Source                                                                                         |
| ------------------------------------------------------------------------------ | ----------------- | ---------------------------------------------------------------------------------------------- |
| `/api/assets/[...path]`                                                        | GET               | `src/pages/api/assets/[...path].ts`                                                            |
| `/api/auth/callback/discord`                                                   | GET               | `src/app/api/auth/callback/discord/route.ts`                                                   |
| `/api/auth/signin/discord`                                                     | GET               | `src/app/api/auth/signin/discord/route.ts`                                                     |
| `/api/auth/signout`                                                            | POST              | `src/app/api/auth/signout/route.ts`                                                            |
| `/api/base-marketplace`                                                        | GET               | `src/pages/api/base-marketplace/index.ts`                                                      |
| `/api/base-marketplace/[listingId]`                                            | GET               | `src/pages/api/base-marketplace/[listingId].ts`                                                |
| `/api/bases/[baseId]/export`                                                   | GET               | `src/pages/api/bases/[baseId]/export/index.ts`                                                 |
| `/api/bases/[baseId]/marketplace`                                              | POST              | `src/pages/api/bases/[baseId]/marketplace.ts`                                                  |
| `/api/bases/[baseId]/preview`                                                  | POST, GET         | `src/pages/api/bases/[baseId]/preview.ts`                                                      |
| `/api/bases/import`                                                            | POST              | `src/pages/api/bases/import.ts`                                                                |
| `/api/changelog`                                                               | GET               | `src/pages/api/changelog.ts`                                                                   |
| `/api/guilds`                                                                  | GET               | `src/pages/api/guilds/index.ts`                                                                |
| `/api/guilds/[guildId]`                                                        | DELETE            | `src/pages/api/guilds/[guildId]/index.ts`                                                      |
| `/api/guilds/[guildId]/application`                                            | POST, GET         | `src/pages/api/guilds/[guildId]/application.ts`                                                |
| `/api/guilds/[guildId]/applications`                                           | POST, GET         | `src/pages/api/guilds/[guildId]/applications.ts`                                               |
| `/api/guilds/[guildId]/applications/[applicationId]/messages`                  | GET               | `src/pages/api/guilds/[guildId]/applications/[applicationId]/messages.ts`                      |
| `/api/guilds/[guildId]/applications/[applicationId]/messages/read`             | POST              | `src/pages/api/guilds/[guildId]/applications/[applicationId]/messages/read.ts`                 |
| `/api/guilds/[guildId]/applications/[applicationId]/messages/send`             | POST              | `src/pages/api/guilds/[guildId]/applications/[applicationId]/messages/send.ts`                 |
| `/api/guilds/[guildId]/logo`                                                   | POST, GET         | `src/pages/api/guilds/[guildId]/logo.ts`                                                       |
| `/api/guilds/[guildId]/members`                                                | POST, GET         | `src/pages/api/guilds/[guildId]/members.ts`                                                    |
| `/api/guilds/[guildId]/members/[playerId]`                                     | DELETE            | `src/pages/api/guilds/[guildId]/members/[playerId].ts`                                         |
| `/api/guilds/[guildId]/members/[playerId]/demote`                              | POST              | `src/pages/api/guilds/[guildId]/members/[playerId]/demote.ts`                                  |
| `/api/guilds/[guildId]/members/[playerId]/promote`                             | POST              | `src/pages/api/guilds/[guildId]/members/[playerId]/promote.ts`                                 |
| `/api/guilds/[guildId]/requirements`                                           | POST, GET         | `src/pages/api/guilds/[guildId]/requirements.ts`                                               |
| `/api/guilds/application-status`                                               | GET               | `src/pages/api/guilds/application-status.ts`                                                   |
| `/api/guilds/requirements`                                                     | GET               | `src/pages/api/guilds/requirements.ts`                                                         |
| `/api/map`                                                                     | GET               | `src/pages/api/map/index.ts`                                                                   |
| `/api/map/realtime`                                                            | GET               | `src/pages/api/map/realtime.ts`                                                                |
| `/api/market`                                                                  | GET               | `src/pages/api/market/index.ts`                                                                |
| `/api/market/config`                                                           | GET               | `src/pages/api/market/config/index.ts`                                                         |
| `/api/market/listings`                                                         | GET               | `src/pages/api/market/listings/index.ts`                                                       |
| `/api/metrics`                                                                 | GET               | `src/app/api/metrics/route.ts`                                                                 |
| `/api/player`                                                                  | GET               | `src/pages/api/player/index.ts`                                                                |
| `/api/portal/world`                                                            | GET               | `src/pages/api/portal/world/index.ts`                                                          |
| `/api/server/status`                                                           | GET               | `src/pages/api/server/status/index.ts`                                                         |
| `/api/session`                                                                 | GET               | `src/pages/api/session.ts`                                                                     |
| `/api/v1/bot/achievements`                                                     | POST              | `src/pages/api/v1/bot/achievements.ts`                                                         |
| `/api/v1/bot/awards`                                                           | POST              | `src/pages/api/v1/bot/awards.ts`                                                               |
| `/api/v1/bot/bank`                                                             | POST              | `src/pages/api/v1/bot/bank.ts`                                                                 |
| `/api/v1/bot/bank-trades`                                                      | POST              | `src/pages/api/v1/bot/bank-trades.ts`                                                          |
| `/api/v1/bot/base-backups`                                                     | POST              | `src/pages/api/v1/bot/base-backups.ts`                                                         |
| `/api/v1/bot/bases`                                                            | GET               | `src/pages/api/v1/bot/bases.ts`                                                                |
| `/api/v1/bot/bounties`                                                         | POST              | `src/pages/api/v1/bot/bounties.ts`                                                             |
| `/api/v1/bot/bounty-claims`                                                    | GET               | `src/pages/api/v1/bot/bounty-claims.ts`                                                        |
| `/api/v1/bot/clubs`                                                            | POST              | `src/pages/api/v1/bot/clubs.ts`                                                                |
| `/api/v1/bot/community-xp`                                                     | POST              | `src/pages/api/v1/bot/community-xp.ts`                                                         |
| `/api/v1/bot/control`                                                          | POST              | `src/pages/api/v1/bot/control.ts`                                                              |
| `/api/v1/bot/database`                                                         | POST              | `src/pages/api/v1/bot/database.ts`                                                             |
| `/api/v1/bot/dm-settings`                                                      | POST              | `src/pages/api/v1/bot/dm-settings.ts`                                                          |
| `/api/v1/bot/donations`                                                        | GET               | `src/pages/api/v1/bot/donations.ts`                                                            |
| `/api/v1/bot/duel`                                                             | POST              | `src/pages/api/v1/bot/duel.ts`                                                                 |
| `/api/v1/bot/events/attendance`                                                | POST              | `src/pages/api/v1/bot/events/attendance.ts`                                                    |
| `/api/v1/bot/events/check-in`                                                  | POST              | `src/pages/api/v1/bot/events/check-in.ts`                                                      |
| `/api/v1/bot/events/check-ins`                                                 | GET               | `src/pages/api/v1/bot/events/check-ins.ts`                                                     |
| `/api/v1/bot/events/results`                                                   | GET               | `src/pages/api/v1/bot/events/results.ts`                                                       |
| `/api/v1/bot/events/rsvp`                                                      | POST              | `src/pages/api/v1/bot/events/rsvp.ts`                                                          |
| `/api/v1/bot/factions`                                                         | GET               | `src/pages/api/v1/bot/factions.ts`                                                             |
| `/api/v1/bot/files`                                                            | POST              | `src/pages/api/v1/bot/files.ts`                                                                |
| `/api/v1/bot/game-achievements`                                                | POST              | `src/pages/api/v1/bot/game-achievements.ts`                                                    |
| `/api/v1/bot/guild`                                                            | POST              | `src/pages/api/v1/bot/guild.ts`                                                                |
| `/api/v1/bot/guild-overview`                                                   | POST              | `src/pages/api/v1/bot/guild-overview.ts`                                                       |
| `/api/v1/bot/guild-wars-report`                                                | GET               | `src/pages/api/v1/bot/guild-wars-report.ts`                                                    |
| `/api/v1/bot/hall-of-fame`                                                     | GET               | `src/pages/api/v1/bot/hall-of-fame.ts`                                                         |
| `/api/v1/bot/heartbeat`                                                        | POST              | `src/pages/api/v1/bot/heartbeat.ts`                                                            |
| `/api/v1/bot/jobs`                                                             | POST              | `src/pages/api/v1/bot/jobs.ts`                                                                 |
| `/api/v1/bot/language`                                                         | POST              | `src/pages/api/v1/bot/language.ts`                                                             |
| `/api/v1/bot/languages`                                                        | GET               | `src/pages/api/v1/bot/languages.ts`                                                            |
| `/api/v1/bot/market-history`                                                   | GET               | `src/pages/api/v1/bot/market-history.ts`                                                       |
| `/api/v1/bot/market-report`                                                    | GET               | `src/pages/api/v1/bot/market-report.ts`                                                        |
| `/api/v1/bot/market-watch`                                                     | POST              | `src/pages/api/v1/bot/market-watch.ts`                                                         |
| `/api/v1/bot/moderation-events`                                                | POST              | `src/pages/api/v1/bot/moderation-events.ts`                                                    |
| `/api/v1/bot/player-reports`                                                   | POST              | `src/pages/api/v1/bot/player-reports.ts`                                                       |
| `/api/v1/bot/polls`                                                            | POST              | `src/pages/api/v1/bot/polls.ts`                                                                |
| `/api/v1/bot/population`                                                       | GET               | `src/pages/api/v1/bot/population.ts`                                                           |
| `/api/v1/bot/reminders`                                                        | GET               | `src/pages/api/v1/bot/reminders.ts`                                                            |
| `/api/v1/bot/rules`                                                            | GET               | `src/pages/api/v1/bot/rules.ts`                                                                |
| `/api/v1/bot/season`                                                           | POST              | `src/pages/api/v1/bot/season.ts`                                                               |
| `/api/v1/bot/server-config`                                                    | GET               | `src/pages/api/v1/bot/server-config.ts`                                                        |
| `/api/v1/bot/spice`                                                            | GET               | `src/pages/api/v1/bot/spice.ts`                                                                |
| `/api/v1/bot/staff-roles`                                                      | GET               | `src/pages/api/v1/bot/staff-roles.ts`                                                          |
| `/api/v1/bot/stats`                                                            | POST              | `src/pages/api/v1/bot/stats.ts`                                                                |
| `/api/v1/bot/streaks`                                                          | POST              | `src/pages/api/v1/bot/streaks.ts`                                                              |
| `/api/v1/bot/ticket-transcripts`                                               | POST              | `src/pages/api/v1/bot/ticket-transcripts.ts`                                                   |
| `/api/v1/bot/tickets`                                                          | POST              | `src/pages/api/v1/bot/tickets.ts`                                                              |
| `/api/v1/bot/unwrapped`                                                        | POST              | `src/pages/api/v1/bot/unwrapped.ts`                                                            |
| `/api/v1/bot/upkeep-alerts`                                                    | POST              | `src/pages/api/v1/bot/upkeep-alerts.ts`                                                        |
| `/api/v1/bot/weekly-leaderboards`                                              | GET               | `src/pages/api/v1/bot/weekly-leaderboards.ts`                                                  |
| `/api/v1/bot/whereami`                                                         | GET               | `src/pages/api/v1/bot/whereami.ts`                                                             |
| `/api/v1/bot/world`                                                            | GET               | `src/pages/api/v1/bot/world.ts`                                                                |
| `/api/v2/achievements`                                                         | GET, POST         | `src/app/api/v2/achievements/route.ts`                                                         |
| `/api/v2/activity-views`                                                       | GET, POST         | `src/app/api/v2/activity-views/route.ts`                                                       |
| `/api/v2/admin/backups`                                                        | GET               | `src/app/api/v2/admin/backups/route.ts`                                                        |
| `/api/v2/admin/bank-transfers`                                                 | GET, POST         | `src/app/api/v2/admin/bank-transfers/route.ts`                                                 |
| `/api/v2/admin/base-backups`                                                   | GET, POST         | `src/app/api/v2/admin/base-backups/route.ts`                                                   |
| `/api/v2/admin/bot`                                                            | GET, POST         | `src/app/api/v2/admin/bot/route.ts`                                                            |
| `/api/v2/admin/bot/files`                                                      | POST              | `src/app/api/v2/admin/bot/files/route.ts`                                                      |
| `/api/v2/admin/community-xp`                                                   | GET, POST         | `src/app/api/v2/admin/community-xp/route.ts`                                                   |
| `/api/v2/admin/events`                                                         | GET, POST         | `src/app/api/v2/admin/events/route.ts`                                                         |
| `/api/v2/admin/events/[eventId]/attendance`                                    | GET, POST         | `src/app/api/v2/admin/events/[eventId]/attendance/route.ts`                                    |
| `/api/v2/admin/events/[eventId]/results`                                       | GET, POST         | `src/app/api/v2/admin/events/[eventId]/results/route.ts`                                       |
| `/api/v2/admin/events/[eventId]/results/photos`                                | POST              | `src/app/api/v2/admin/events/[eventId]/results/photos/route.ts`                                |
| `/api/v2/admin/health`                                                         | GET               | `src/app/api/v2/admin/health/route.ts`                                                         |
| `/api/v2/admin/prizes`                                                         | GET, POST         | `src/app/api/v2/admin/prizes/route.ts`                                                         |
| `/api/v2/admin/race-prizes`                                                    | GET, POST         | `src/app/api/v2/admin/race-prizes/route.ts`                                                    |
| `/api/v2/admin/rules`                                                          | GET, POST         | `src/app/api/v2/admin/rules/route.ts`                                                          |
| `/api/v2/admin/security`                                                       | GET, POST         | `src/app/api/v2/admin/security/route.ts`                                                       |
| `/api/v2/admin/transfers`                                                      | GET, POST         | `src/app/api/v2/admin/transfers/route.ts`                                                      |
| `/api/v2/advent`                                                               | GET, POST         | `src/app/api/v2/advent/route.ts`                                                               |
| `/api/v2/appearance/display`                                                   | POST              | `src/app/api/v2/appearance/display/route.ts`                                                   |
| `/api/v2/assistance`                                                           | GET, POST         | `src/app/api/v2/assistance/route.ts`                                                           |
| `/api/v2/assistance/[requestId]`                                               | POST              | `src/app/api/v2/assistance/[requestId]/route.ts`                                               |
| `/api/v2/assistance/[requestId]/messages`                                      | GET, POST         | `src/app/api/v2/assistance/[requestId]/messages/route.ts`                                      |
| `/api/v2/assistance/volunteer`                                                 | POST              | `src/app/api/v2/assistance/volunteer/route.ts`                                                 |
| `/api/v2/auth/avatar/[userId]/[avatar]`                                        | GET               | `src/app/api/v2/auth/avatar/[userId]/[avatar]/route.ts`                                        |
| `/api/v2/auth/password`                                                        | POST              | `src/app/api/v2/auth/password/route.ts`                                                        |
| `/api/v2/auth/sessions`                                                        | GET, POST         | `src/app/api/v2/auth/sessions/route.ts`                                                        |
| `/api/v2/bank`                                                                 | GET               | `src/app/api/v2/bank/route.ts`                                                                 |
| `/api/v2/bank/auctions`                                                        | GET, POST         | `src/app/api/v2/bank/auctions/route.ts`                                                        |
| `/api/v2/bank/goal`                                                            | GET, PUT          | `src/app/api/v2/bank/goal/route.ts`                                                            |
| `/api/v2/bank/history`                                                         | GET               | `src/app/api/v2/bank/history/route.ts`                                                         |
| `/api/v2/bank/readiness`                                                       | GET               | `src/app/api/v2/bank/readiness/route.ts`                                                       |
| `/api/v2/bank/recurring`                                                       | GET, POST         | `src/app/api/v2/bank/recurring/route.ts`                                                       |
| `/api/v2/bank/trades`                                                          | GET, POST         | `src/app/api/v2/bank/trades/route.ts`                                                          |
| `/api/v2/bank/transfers`                                                       | POST              | `src/app/api/v2/bank/transfers/route.ts`                                                       |
| `/api/v2/base-backups/convert`                                                 | POST              | `src/app/api/v2/base-backups/convert/route.ts`                                                 |
| `/api/v2/base-backups/import`                                                  | POST              | `src/app/api/v2/base-backups/import/route.ts`                                                  |
| `/api/v2/base-backups/templates`                                               | GET               | `src/app/api/v2/base-backups/templates/route.ts`                                               |
| `/api/v2/bases/marketplace`                                                    | POST              | `src/app/api/v2/bases/marketplace/route.ts`                                                    |
| `/api/v2/bases/marketplace/[id]`                                               | GET, DELETE       | `src/app/api/v2/bases/marketplace/[id]/route.ts`                                               |
| `/api/v2/bases/marketplace/[id]/image`                                         | GET               | `src/app/api/v2/bases/marketplace/[id]/image/route.ts`                                         |
| `/api/v2/bases/marketplace/[id]/rating`                                        | GET, POST         | `src/app/api/v2/bases/marketplace/[id]/rating/route.ts`                                        |
| `/api/v2/bases/marketplace/[id]/renew`                                         | POST              | `src/app/api/v2/bases/marketplace/[id]/renew/route.ts`                                         |
| `/api/v2/bases/marketplace/[id]/report`                                        | POST              | `src/app/api/v2/bases/marketplace/[id]/report/route.ts`                                        |
| `/api/v2/bounties`                                                             | GET, POST         | `src/app/api/v2/bounties/route.ts`                                                             |
| `/api/v2/calendar/personal-feed`                                               | GET, POST         | `src/app/api/v2/calendar/personal-feed/route.ts`                                               |
| `/api/v2/calendar/personal/[token]`                                            | GET               | `src/app/api/v2/calendar/personal/[token]/route.ts`                                            |
| `/api/v2/casino/events`                                                        | GET               | `src/app/api/v2/casino/events/route.ts`                                                        |
| `/api/v2/casino/fairness`                                                      | GET, POST         | `src/app/api/v2/casino/fairness/route.ts`                                                      |
| `/api/v2/casino/limits`                                                        | GET, POST         | `src/app/api/v2/casino/limits/route.ts`                                                        |
| `/api/v2/casino/rounds`                                                        | GET, POST         | `src/app/api/v2/casino/rounds/route.ts`                                                        |
| `/api/v2/casino/rounds/[id]`                                                   | GET               | `src/app/api/v2/casino/rounds/[id]/route.ts`                                                   |
| `/api/v2/casino/rounds/[id]/action`                                            | POST              | `src/app/api/v2/casino/rounds/[id]/action/route.ts`                                            |
| `/api/v2/casino/transfers`                                                     | GET, POST         | `src/app/api/v2/casino/transfers/route.ts`                                                     |
| `/api/v2/casino/transfers/readiness`                                           | GET               | `src/app/api/v2/casino/transfers/readiness/route.ts`                                           |
| `/api/v2/casino/verify`                                                        | GET               | `src/app/api/v2/casino/verify/route.ts`                                                        |
| `/api/v2/casino/wallet`                                                        | GET               | `src/app/api/v2/casino/wallet/route.ts`                                                        |
| `/api/v2/changelog`                                                            | GET               | `src/app/api/v2/changelog/route.ts`                                                            |
| `/api/v2/changelog/latest`                                                     | GET               | `src/app/api/v2/changelog/latest/route.ts`                                                     |
| `/api/v2/chat/history`                                                         | GET               | `src/app/api/v2/chat/history/route.ts`                                                         |
| `/api/v2/chat/messages`                                                        | POST              | `src/app/api/v2/chat/messages/route.ts`                                                        |
| `/api/v2/chat/mutes`                                                           | GET, POST         | `src/app/api/v2/chat/mutes/route.ts`                                                           |
| `/api/v2/chat/search`                                                          | GET               | `src/app/api/v2/chat/search/route.ts`                                                          |
| `/api/v2/chat/stream`                                                          | GET               | `src/app/api/v2/chat/stream/route.ts`                                                          |
| `/api/v2/clubs/[tool]`                                                         | GET, POST         | `src/app/api/v2/clubs/[tool]/route.ts`                                                         |
| `/api/v2/commands/assets`                                                      | GET               | `src/app/api/v2/commands/assets/route.ts`                                                      |
| `/api/v2/community`                                                            | GET, POST         | `src/app/api/v2/community/route.ts`                                                            |
| `/api/v2/dungeons`                                                             | GET, POST         | `src/app/api/v2/dungeons/route.ts`                                                             |
| `/api/v2/equipment`                                                            | GET, POST         | `src/app/api/v2/equipment/route.ts`                                                            |
| `/api/v2/equipment/history`                                                    | GET, POST         | `src/app/api/v2/equipment/history/route.ts`                                                    |
| `/api/v2/equipment/readings`                                                   | GET               | `src/app/api/v2/equipment/readings/route.ts`                                                   |
| `/api/v2/events`                                                               | GET               | `src/app/api/v2/events/route.ts`                                                               |
| `/api/v2/events/[eventId]/calendar.ics`                                        | GET               | `src/app/api/v2/events/[eventId]/calendar.ics/route.ts`                                        |
| `/api/v2/events/[eventId]/registration`                                        | GET, POST         | `src/app/api/v2/events/[eventId]/registration/route.ts`                                        |
| `/api/v2/events/[eventId]/results/photos/[photoId]`                            | GET               | `src/app/api/v2/events/[eventId]/results/photos/[photoId]/route.ts`                            |
| `/api/v2/events/[eventId]/submissions`                                         | GET, POST         | `src/app/api/v2/events/[eventId]/submissions/route.ts`                                         |
| `/api/v2/events/[eventId]/submissions/[submissionId]`                          | POST              | `src/app/api/v2/events/[eventId]/submissions/[submissionId]/route.ts`                          |
| `/api/v2/events/[eventId]/submissions/[submissionId]/image`                    | GET               | `src/app/api/v2/events/[eventId]/submissions/[submissionId]/image/route.ts`                    |
| `/api/v2/events/calendar.ics`                                                  | GET               | `src/app/api/v2/events/calendar.ics/route.ts`                                                  |
| `/api/v2/expeditions/plan`                                                     | GET, POST         | `src/app/api/v2/expeditions/plan/route.ts`                                                     |
| `/api/v2/expeditions/rescue`                                                   | GET, POST         | `src/app/api/v2/expeditions/rescue/route.ts`                                                   |
| `/api/v2/expeditions/rescue/[id]`                                              | GET               | `src/app/api/v2/expeditions/rescue/[id]/route.ts`                                              |
| `/api/v2/guilds/[guildId]/bank`                                                | GET, POST         | `src/app/api/v2/guilds/[guildId]/bank/route.ts`                                                |
| `/api/v2/guilds/[guildId]/bank/history`                                        | GET               | `src/app/api/v2/guilds/[guildId]/bank/history/route.ts`                                        |
| `/api/v2/guilds/[guildId]/base-directory`                                      | GET, POST         | `src/app/api/v2/guilds/[guildId]/base-directory/route.ts`                                      |
| `/api/v2/guilds/[guildId]/checklists`                                          | GET, POST         | `src/app/api/v2/guilds/[guildId]/checklists/route.ts`                                          |
| `/api/v2/guilds/[guildId]/discord-reminders`                                   | GET, POST         | `src/app/api/v2/guilds/[guildId]/discord-reminders/route.ts`                                   |
| `/api/v2/guilds/[guildId]/dues`                                                | GET, POST         | `src/app/api/v2/guilds/[guildId]/dues/route.ts`                                                |
| `/api/v2/guilds/[guildId]/logistics`                                           | GET, POST         | `src/app/api/v2/guilds/[guildId]/logistics/route.ts`                                           |
| `/api/v2/guilds/[guildId]/noticeboard`                                         | GET, POST         | `src/app/api/v2/guilds/[guildId]/noticeboard/route.ts`                                         |
| `/api/v2/guilds/[guildId]/onboarding`                                          | GET, POST         | `src/app/api/v2/guilds/[guildId]/onboarding/route.ts`                                          |
| `/api/v2/guilds/[guildId]/operations`                                          | GET, POST         | `src/app/api/v2/guilds/[guildId]/operations/route.ts`                                          |
| `/api/v2/guilds/[guildId]/operations/[operationId]/screenshots`                | POST              | `src/app/api/v2/guilds/[guildId]/operations/[operationId]/screenshots/route.ts`                |
| `/api/v2/guilds/[guildId]/operations/[operationId]/screenshots/[screenshotId]` | GET               | `src/app/api/v2/guilds/[guildId]/operations/[operationId]/screenshots/[screenshotId]/route.ts` |
| `/api/v2/guilds/[guildId]/polls`                                               | GET, POST         | `src/app/api/v2/guilds/[guildId]/polls/route.ts`                                               |
| `/api/v2/guilds/[guildId]/projects`                                            | GET, POST         | `src/app/api/v2/guilds/[guildId]/projects/route.ts`                                            |
| `/api/v2/guilds/[guildId]/ranks`                                               | GET, POST         | `src/app/api/v2/guilds/[guildId]/ranks/route.ts`                                               |
| `/api/v2/guilds/[guildId]/resource-requests`                                   | GET, POST         | `src/app/api/v2/guilds/[guildId]/resource-requests/route.ts`                                   |
| `/api/v2/guilds/[guildId]/upkeep`                                              | GET               | `src/app/api/v2/guilds/[guildId]/upkeep/route.ts`                                              |
| `/api/v2/inbox`                                                                | GET               | `src/app/api/v2/inbox/route.ts`                                                                |
| `/api/v2/inbox/discord-dms`                                                    | GET, POST         | `src/app/api/v2/inbox/discord-dms/route.ts`                                                    |
| `/api/v2/inbox/preferences`                                                    | GET, POST         | `src/app/api/v2/inbox/preferences/route.ts`                                                    |
| `/api/v2/inbox/push`                                                           | GET, POST         | `src/app/api/v2/inbox/push/route.ts`                                                           |
| `/api/v2/items/find`                                                           | GET               | `src/app/api/v2/items/find/route.ts`                                                           |
| `/api/v2/items/pins`                                                           | GET, POST         | `src/app/api/v2/items/pins/route.ts`                                                           |
| `/api/v2/items/pins/readings`                                                  | GET               | `src/app/api/v2/items/pins/readings/route.ts`                                                  |
| `/api/v2/jobs`                                                                 | GET, POST         | `src/app/api/v2/jobs/route.ts`                                                                 |
| `/api/v2/language`                                                             | POST              | `src/app/api/v2/language/route.ts`                                                             |
| `/api/v2/login-streaks`                                                        | GET, POST         | `src/app/api/v2/login-streaks/route.ts`                                                        |
| `/api/v2/map`                                                                  | GET               | `src/app/api/v2/map/route.ts`                                                                  |
| `/api/v2/map/heatmap`                                                          | GET               | `src/app/api/v2/map/heatmap/route.ts`                                                          |
| `/api/v2/map/layer-sets`                                                       | GET, POST         | `src/app/api/v2/map/layer-sets/route.ts`                                                       |
| `/api/v2/map/pins`                                                             | GET, POST, DELETE | `src/app/api/v2/map/pins/route.ts`                                                             |
| `/api/v2/map/places`                                                           | GET, POST         | `src/app/api/v2/map/places/route.ts`                                                           |
| `/api/v2/map/player-live`                                                      | GET               | `src/app/api/v2/map/player-live/route.ts`                                                      |
| `/api/v2/map/player-live/stream`                                               | GET               | `src/app/api/v2/map/player-live/stream/route.ts`                                               |
| `/api/v2/map/players`                                                          | GET               | `src/app/api/v2/map/players/route.ts`                                                          |
| `/api/v2/map/players/sharing`                                                  | POST              | `src/app/api/v2/map/players/sharing/route.ts`                                                  |
| `/api/v2/map/poi`                                                              | GET               | `src/app/api/v2/map/poi/route.ts`                                                              |
| `/api/v2/map/realtime`                                                         | GET               | `src/app/api/v2/map/realtime/route.ts`                                                         |
| `/api/v2/map/spice-history`                                                    | GET               | `src/app/api/v2/map/spice-history/route.ts`                                                    |
| `/api/v2/map/territory`                                                        | GET               | `src/app/api/v2/map/territory/route.ts`                                                        |
| `/api/v2/market/activity`                                                      | GET               | `src/app/api/v2/market/activity/route.ts`                                                      |
| `/api/v2/market/compare`                                                       | GET               | `src/app/api/v2/market/compare/route.ts`                                                       |
| `/api/v2/market/crafting`                                                      | GET               | `src/app/api/v2/market/crafting/route.ts`                                                      |
| `/api/v2/market/planner`                                                       | GET, POST         | `src/app/api/v2/market/planner/route.ts`                                                       |
| `/api/v2/market/planner/alerts`                                                | POST              | `src/app/api/v2/market/planner/alerts/route.ts`                                                |
| `/api/v2/market/planner/prices`                                                | GET               | `src/app/api/v2/market/planner/prices/route.ts`                                                |
| `/api/v2/market/planner/projects/[id]`                                         | GET               | `src/app/api/v2/market/planner/projects/[id]/route.ts`                                         |
| `/api/v2/market/planner/readings`                                              | GET               | `src/app/api/v2/market/planner/readings/route.ts`                                              |
| `/api/v2/market/planner/searches`                                              | DELETE            | `src/app/api/v2/market/planner/searches/route.ts`                                              |
| `/api/v2/market/sales`                                                         | GET               | `src/app/api/v2/market/sales/route.ts`                                                         |
| `/api/v2/moderation/cases`                                                     | GET               | `src/app/api/v2/moderation/cases/route.ts`                                                     |
| `/api/v2/moderation/cases/[caseId]`                                            | POST              | `src/app/api/v2/moderation/cases/[caseId]/route.ts`                                            |
| `/api/v2/moderation/marketplace`                                               | GET, POST         | `src/app/api/v2/moderation/marketplace/route.ts`                                               |
| `/api/v2/moderation/templates`                                                 | GET, POST         | `src/app/api/v2/moderation/templates/route.ts`                                                 |
| `/api/v2/monitoring/capabilities`                                              | GET               | `src/app/api/v2/monitoring/capabilities/route.ts`                                              |
| `/api/v2/monitoring/restart-queue`                                             | GET               | `src/app/api/v2/monitoring/restart-queue/route.ts`                                             |
| `/api/v2/personal-data`                                                        | GET               | `src/app/api/v2/personal-data/route.ts`                                                        |
| `/api/v2/personal-data/delete`                                                 | POST              | `src/app/api/v2/personal-data/delete/route.ts`                                                 |
| `/api/v2/personal-data/export`                                                 | POST              | `src/app/api/v2/personal-data/export/route.ts`                                                 |
| `/api/v2/personal-data/records`                                                | GET               | `src/app/api/v2/personal-data/records/route.ts`                                                |
| `/api/v2/player-card`                                                          | GET, PUT          | `src/app/api/v2/player-card/route.ts`                                                          |
| `/api/v2/poker/session`                                                        | POST              | `src/app/api/v2/poker/session/route.ts`                                                        |
| `/api/v2/poker/table`                                                          | GET, POST         | `src/app/api/v2/poker/table/route.ts`                                                          |
| `/api/v2/portal/layout`                                                        | GET, POST         | `src/app/api/v2/portal/layout/route.ts`                                                        |
| `/api/v2/privacy`                                                              | GET, POST         | `src/app/api/v2/privacy/route.ts`                                                              |
| `/api/v2/privacy/shared/[shareId]`                                             | GET               | `src/app/api/v2/privacy/shared/[shareId]/route.ts`                                             |
| `/api/v2/progression`                                                          | GET, POST         | `src/app/api/v2/progression/route.ts`                                                          |
| `/api/v2/progression/journal`                                                  | POST              | `src/app/api/v2/progression/journal/route.ts`                                                  |
| `/api/v2/race-history`                                                         | GET               | `src/app/api/v2/race-history/route.ts`                                                         |
| `/api/v2/reports`                                                              | GET, POST         | `src/app/api/v2/reports/route.ts`                                                              |
| `/api/v2/roadmap`                                                              | GET               | `src/app/api/v2/roadmap/route.ts`                                                              |
| `/api/v2/roadmap/follows`                                                      | GET, POST         | `src/app/api/v2/roadmap/follows/route.ts`                                                      |
| `/api/v2/roadmap/votes`                                                        | GET, POST         | `src/app/api/v2/roadmap/votes/route.ts`                                                        |
| `/api/v2/seasons`                                                              | GET, POST         | `src/app/api/v2/seasons/route.ts`                                                              |
| `/api/v2/seasons/[seasonId]/artwork/[artworkId]`                               | GET               | `src/app/api/v2/seasons/[seasonId]/artwork/[artworkId]/route.ts`                               |
| `/api/v2/seasons/[seasonId]/community`                                         | GET               | `src/app/api/v2/seasons/[seasonId]/community/route.ts`                                         |
| `/api/v2/security/csp-report`                                                  | POST              | `src/app/api/v2/security/csp-report/route.ts`                                                  |
| `/api/v2/solaris`                                                              | GET, POST         | `src/app/api/v2/solaris/route.ts`                                                              |
| `/api/v2/staff/audit`                                                          | GET               | `src/app/api/v2/staff/audit/route.ts`                                                          |
| `/api/v2/staff/audit-export`                                                   | GET               | `src/app/api/v2/staff/audit-export/route.ts`                                                   |
| `/api/v2/staff/database/postgres`                                              | GET, POST         | `src/app/api/v2/staff/database/postgres/route.ts`                                              |
| `/api/v2/staff/database/redis`                                                 | GET               | `src/app/api/v2/staff/database/redis/route.ts`                                                 |
| `/api/v2/staff/member`                                                         | GET, POST         | `src/app/api/v2/staff/member/route.ts`                                                         |
| `/api/v2/staff/overview`                                                       | GET               | `src/app/api/v2/staff/overview/route.ts`                                                       |
| `/api/v2/staff/owner`                                                          | GET, POST         | `src/app/api/v2/staff/owner/route.ts`                                                          |
| `/api/v2/staff/site`                                                           | GET, POST         | `src/app/api/v2/staff/site/route.ts`                                                           |
| `/api/v2/status`                                                               | GET               | `src/app/api/v2/status/route.ts`                                                               |
| `/api/v2/status/incidents`                                                     | GET, POST         | `src/app/api/v2/status/incidents/route.ts`                                                     |
| `/api/v2/status/outage`                                                        | GET               | `src/app/api/v2/status/outage/route.ts`                                                        |
| `/api/v2/streaming/picture`                                                    | GET               | `src/app/api/v2/streaming/picture/route.ts`                                                    |
| `/api/v2/support/kofi`                                                         | POST              | `src/app/api/v2/support/kofi/route.ts`                                                         |
| `/api/v2/tasks`                                                                | GET, POST         | `src/app/api/v2/tasks/route.ts`                                                                |
| `/api/v2/tasks/reminders`                                                      | GET, POST         | `src/app/api/v2/tasks/reminders/route.ts`                                                      |
| `/api/v2/tickets`                                                              | GET               | `src/app/api/v2/tickets/route.ts`                                                              |
| `/api/v2/tickets/[ticketId]`                                                   | GET, POST         | `src/app/api/v2/tickets/[ticketId]/route.ts`                                                   |
| `/api/v2/tickets/image`                                                        | GET               | `src/app/api/v2/tickets/image/route.ts`                                                        |
| `/api/v2/tour`                                                                 | GET, POST         | `src/app/api/v2/tour/route.ts`                                                                 |
| `/api/v2/translations/export`                                                  | GET               | `src/app/api/v2/translations/export/route.ts`                                                  |
| `/api/v2/translations/phrases`                                                 | GET               | `src/app/api/v2/translations/phrases/route.ts`                                                 |
| `/api/v2/translations/review`                                                  | POST              | `src/app/api/v2/translations/review/route.ts`                                                  |
| `/api/v2/translations/suggestions`                                             | GET, POST         | `src/app/api/v2/translations/suggestions/route.ts`                                             |
| `/api/v2/unwrapped`                                                            | GET               | `src/app/api/v2/unwrapped/route.ts`                                                            |
| `/api/v2/unwrapped/share`                                                      | GET, PUT          | `src/app/api/v2/unwrapped/share/route.ts`                                                      |
| `/api/v2/updates/dune-docker`                                                  | POST              | `src/app/api/v2/updates/dune-docker/route.ts`                                                  |
| `/api/v2/updates/github`                                                       | POST              | `src/app/api/v2/updates/github/route.ts`                                                       |
| `/api/v2/updates/signal`                                                       | GET               | `src/app/api/v2/updates/signal/route.ts`                                                       |
| `/api/v2/upkeep`                                                               | GET, POST         | `src/app/api/v2/upkeep/route.ts`                                                               |
| `/api/v2/upkeep/alerts`                                                        | POST              | `src/app/api/v2/upkeep/alerts/route.ts`                                                        |
| `/api/v2/upkeep/blueprints`                                                    | POST              | `src/app/api/v2/upkeep/blueprints/route.ts`                                                    |
| `/api/v2/upkeep/containers`                                                    | GET               | `src/app/api/v2/upkeep/containers/route.ts`                                                    |
| `/api/v2/upkeep/overview`                                                      | GET               | `src/app/api/v2/upkeep/overview/route.ts`                                                      |
| `/api/v2/upkeep/stockpile`                                                     | GET               | `src/app/api/v2/upkeep/stockpile/route.ts`                                                     |
| `/api/v2/vehicles/cargo`                                                       | GET               | `src/app/api/v2/vehicles/cargo/route.ts`                                                       |
| `/api/v2/vehicles/fleet`                                                       | GET               | `src/app/api/v2/vehicles/fleet/route.ts`                                                       |
| `/api/v2/weekly-races`                                                         | GET, POST         | `src/app/api/v2/weekly-races/route.ts`                                                         |
| `/app-icon/[file]`                                                             | GET               | `src/app/app-icon/[file]/route.ts`                                                             |
| `/changelog/feed.xml`                                                          | GET               | `src/app/changelog/feed.xml/route.ts`                                                          |
| `/push-sw.js`                                                                  | GET               | `src/app/push-sw.js/route.ts`                                                                  |
