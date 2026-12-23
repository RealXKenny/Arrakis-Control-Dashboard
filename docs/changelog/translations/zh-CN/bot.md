# Arrakis Control Bot 更新说明（简体中文）

<!-- docs/changelog/bot.md 的译文。须与原文的章节和条目数量一致，否则不会使用此译文。 -->

## [3.0.3] - 2026-12-23

### Added

- Announcements sent from the dashboard can carry up to 4 pictures, GIFs or videos.
- Welcome panel: set `WELCOME_PANEL_CHANNEL_ID` and the bot keeps it up to date, with a Translate button.
- The bot has its own set of desert emoji and uses them in its panels and buttons. It uploads any that are missing when it starts.
- Live bounty board: set `BOUNTY_BOARD_CHANNEL_ID` for one message that lists every active bounty with its target, reward and poster. Needs dashboard 3.0.3.

### Changed

- Restarts no longer edit panels that already show the right information.
- Updates now refresh the Pterodactyl egg when its description has no release number or an older one.
- The Translate buttons use your Discord language when the bot language is set to English, instead of saying the post is already English.
- **Before updating:** the RabbitMQ certificates no longer ship with the bot. If `RABBITMQ_CA_FILE` points into `certificates/`, upload your own copy (for example `rabbitmq-ca.pem`) and point the setting at it first.
- Quieter console: a healthy `METRICS` line every 6 hours, single rate limits no longer warn, and repeated chat bridge and Console warnings print once.
- Text messages from the bot, including command replies, notices and direct messages, now appear in one shared panel style.
- Twitch live alerts are panels with a preview and a Watch button. `TWITCH_CHANNELS=all` or an empty list announces every Dune: Awakening stream; a list announces only those channels while they play it.
- Panel artwork is redrawn as desert scenes with dunes, moons and drifting spice.
- The FAQ's first step now points to the welcome channel.

### Fixed

- The "Players online" channel is no longer renamed by both the stat counters and the live player count, which made its icon flip and filled the audit log.
- Accept and Decline on a `/duel` challenge could fail with "Unknown interaction", and other buttons could be answered twice.
- Guild roster posts were not posted when the bot started.
- Link reminders could not be sent.
- A button press that Discord had already dropped was logged as an error.
- The Discord invite link was replaced with the current one.
- The dashboard changelog synchronization now includes the translation files, so its pull request can pass.

## [3.0.2] - 2026-12-23

### Changed

**Link reminder** (off by default): with `LINK_REMINDER=true`, newer members who have not linked a character get one DM.

- **Two-staff bans** (off by default): with `BAN_SECOND_APPROVAL=true`, `/moderation ban` waits until a second staff member approves it.
- The chatbot knows much more about the game: the AI model now reads whole wiki articles, not only their opening lines. On a new Pterodactyl server with the AI on, the installer downloads the model during install.
- The chatbot's `large` AI model is now Qwen 3.5 9B (was Qwen 2.5 7B). With `CHATBOT_AI_MODEL=large` it downloads once, about 5.7 GB. Newer models no longer spend the whole reply on "thinking".
- Chatbot answer feedback: with `CHATBOT_FEEDBACK=true`, members can rate answers with 👍 or 👎 and staff see the weak ones with `/chat feedback`.

### Added

- `npm run i18n:coverage` reports which bot texts are missing in each language (b202).
- Snooze one kind of DM for a week from `/notify`, and wake it early the same way (b227).
- `/gifts`: a secret holiday gift exchange. Members join with a wishlist, staff draw the names, and each member is sent who they are giving to (b238).
- **Jobs board**: `/job` posts and takes contracts and crafting orders, shared with the dashboard's new Jobs page.
- **Guild roster posts**: set `GUILD_ROSTER_CHANNEL_ID` and the bot keeps each guild's member list posted there.
- **Resource report**: set `RESOURCE_REPORT_FILE` for a 30-day record of memory, processor and disk use, to plan hosting.
- **`/unwrapped`**: your own year in review in Discord.
- **Faster image cards**: avatars are downloaded once and reused.
- **Game achievements**: `/achievements` also shows your dungeon runs and specialization levels from the game.
- **Builds, loans, tournaments and clips**: `/build`, `/loan`, `/tournament` and `/clip`, shared with the dashboard.
- **Awards and mentors**: `/award` votes in the community awards shared with the dashboard, and `/mentor` opens a help thread and pings your mentor role (`MENTOR_ROLE_ID`).
- **Holiday giveaway series**: `/giveaway series` schedules one giveaway a day, up to twelve.
- **Game news**: set `GAME_NEWS_CHANNEL_ID` to get official Dune: Awakening announcements from Steam in one channel.
- **Task reminders**: members who opt in on the dashboard get due tasks and their goal progress by DM.
- **Anniversaries**: with `ANNIVERSARY_DATE` set, each year is celebrated in the hall of fame channel.
- Ticket desk: staff can reply to, claim, close and reopen tickets from the dashboard (3.0.2). Set `TICKET_DESK=false` to turn it off.
- Chatbot answers (#231) end with a link to the dashboard page that covers the question.
- `/server queue` (#136): see players online against the server's slots before logging in.
- Chatbot patch notes (#201): the chatbot answers questions about Funcom's recent patch notes.
- PvP kill feed (#176): set `PVP_FEED_CHANNEL_ID` to post new PvP kills in Discord.
- New Year countdown (#240): set `NEW_YEAR_CHANNEL_ID` for a daily post from December 26.
- Sound presets (#216): `/music sound` offers bass boost, clear highs, nightcore, slowed and 8D.
- Weekly AutoMod summary (#199): set `AUTOMOD_SUMMARY_CHANNEL_ID` and staff get the week's counts every Monday.
- Role menus with requirements (#198): `/roles add` takes a `min-level`, and members below it cannot pick that role.
- Performance alerts (#232): the server health alerts now also say when the bot itself is slow or uses too much memory (`HEALTH_ALERT_REPLY_P95_MS`, `HEALTH_ALERT_BOT_MEMORY_MB`).
- Moderation report (#332): cases by moderator, and the last 7 or 30 days.
- Twitch announcements (#193): post when a listed Twitch channel goes live.
- `/leaderboard rival` (#177): compare your character with another player and see who is ahead.
- `/leaderboard friends` (#226): a private Solari ranking of only the players you follow.
- A staff handbook in the guides (#97).
- Weekly guild wars report (#119): set `GUILD_WARS_REPORT_CHANNEL_ID` for a Monday post of last week's top guilds and fiercest rivalries. Needs dashboard 3.0.2.

## [3.0.1] - 2026-12-21

### Added

- Staff ticket tools (#200, #230, #131): `/tickets queue`, `/tickets priority` and `/tickets similar`.
- Cross-channel spam (#168): with `CROSS_CHANNEL_SPAM_CHANNELS` set, the same message in that many channels is removed and the sender timed out.
- `/trivia` (#207), `/maintenance` (#197) and `/spotlight` (#192).
- `/roadmap` now lists entries from the dashboard's roadmap file, which have no GitHub link.
- Times are now New York time (ET): reminders, game chat, charts, message log dates, the daily cleanup and command counts. Slow mode schedules, the time counter and the daily tip default to America/New_York when no zone is set.
- Blocked words and floods stay out of game chat (#185, #218): words in `AUTOMOD_BLOCKED_WORDS` are not relayed, and one member can send five messages per ten seconds from a channel.
- `/friends online` (#217) lists which of the players you follow are in game.
- Moderation evidence and yearly totals (#167, #243): `/moderation evidence` attaches a note or link to a case, and `/moderation report` counts a year's cases by kind.
- `/duty on` and `/duty off` (#166) give staff the role set in `DUTY_ROLE_ID`.
- `/answer` (#215): staff save replies and post them by name.
- `/temprole` (#212): staff give a role that is taken back on time. Roles with staff powers are refused.
- `/report-scam` (#213): members pass a scam direct message to staff privately, with its links disarmed.
- `/lyrics` (#186) shows the lyrics of the song playing now.
- Weekly hall of fame post (#181): set `HALL_OF_FAME_CHANNEL_ID`.
- `BOT_TEXT_ONLY` (#132) leaves the generated banner pictures out of replies.
- Slow database queries are logged without their values (#189); `DATABASE_SLOW_QUERY_MS` sets the limit.
- `/bank history` (#121): your past deposits and withdrawals, ten to a page. Needs dashboard 3.0.1.
- `/bounty mine` (#123): the bounties you posted, running ones first, then how the finished ones ended. Needs dashboard 3.0.1.
- The bot is now published under the MIT license.
- Daily market report (#124): set `MARKET_REPORT_CHANNEL_ID` for a daily post of the biggest price moves. Needs dashboard 3.0.1.
- Custom rank cards (#126): `/level card` picks one of five colors for your `/level rank` card.
- Secret achievements (#127): four hidden achievements on the `/achievements` board, shown as `???` until found.
- Voice XP (#125): muted members no longer earn voice XP or count as company for someone else.
- Duels (#122): `/duel` challenges a member to a coin flip or dice throw for equal stakes from your player banks, with no house cut. Needs dashboard 3.0.1.
- Moderation case numbers (#128): every staff warn, unwarn, timeout, kick, ban and unban gets one. `/moderation case` looks one up and `/moderation cases` lists a member's. Needs the database.

### Fixed

- The monthly leaderboard recap now turns over at 12:00 AM New York time, and the daily market report posts from 8:00 AM New York time.
- A dashboard too old for `/bank pay` is now reported as such, instead of "The bank did not answer".

## [3.0.0] - 2026-12-21

### Added

- `/bank pay` (#120): send Solaris from your player bank to another linked member, with an optional note. Large payments ask you to confirm, and both members get a receipt by DM. Needs dashboard 3.0.0.
- Separate log channels for moderation, bot, member join, member leave, map, message, voice, AutoMod and system logs. Each is optional and an empty one keeps the previous channel; map and voice logs are new and off until set. See [guides/logging.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/logging.md).
- `/bot restore-member-posts` (owner) re-posts missing welcome and goodbye cards without pinging anyone.
- XP boosts and level roles from the dashboard (#88). Administrators schedule double XP and pick roles for community levels on the dashboard's **Discord bot** page; the bot announces each boost's start and end in `LEVEL_ANNOUNCEMENT_CHANNEL_ID` and gives and removes the level roles. Roles with moderation or admin permissions are never handed out. New tables `community_level_boosts` and `community_level_custom_roles`, created on start. Needs dashboard 3.0.0.

### Changed

- Redesigned log, welcome and goodbye cards: a colour and icon per kind, the member's avatar, clickable mentions, and IDs in small print. The large welcome and goodbye banner images are gone, and command autocomplete is no longer logged.

## [2.1.2] - 2026-12-19

### Fixed

- Prevent repeated Console requests and warning logs when guild or faction role sync cannot read Discord player links.
- Strip inline HTML tags from MediaWiki summaries without leaking tag names into answers.

## [2.1.1] - 2026-12-16

### Added

- Monthly leaderboard recap (#59). Set `MONTHLY_RECAP_CHANNEL_ID` (also on the dashboard's Discord bot page) and on the first of each month the bot posts last month's top three and biggest climbers on the Solaris, PvP and playtime boards, plus the month's dungeon runs and new dungeon records, with links to the full boards on the dashboard. The bot keeps one snapshot of the boards per month in the new `bot_monthly_leaderboards` table (created on start), so the first recap comes a month after it is turned on. Needs `DATABASE_URL`. See [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#monthly-leaderboard-recap).
- Escalate unresolved health alerts (#66). A server health alert still open after `HEALTH_ALERT_ESCALATE_MINUTES` (default 15; 0 turns it off) is sent by DM to the server owner, or to `HEALTH_ALERT_ESCALATE_USER_IDS`, once, with a link to the alert; the channel gets a note saying who was told. When it clears they get a DM too, and the **Server health recovered** post now links each problem to its alert. A restart neither repeats the DM nor forgets it. See [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#server-health-alerts).
- Choose the chatbot channels (#57). Staff pick the channels the chatbot answers pings in on the dashboard's **Discord bot** page (**Chatbot channels**, up to 25), or with `CHATBOT_CHANNEL_IDS`. A ping in any other channel gets one short reply naming the chatbot channels the member can see, at most once every 10 minutes. The dashboard's Bot page now takes list settings; with a dashboard older than 2.1.1 the bot leaves them out and they stay environment-only. See [guides/chatbot.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/chatbot.md#choosing-the-chatbot-channels).
- Event voice channels (#52). Set `EVENT_VOICE_CHANNELS=on` and each community event in the Discord Events tab (the dashboard puts its published events there) gets a voice channel named after it, opened 10 minutes before it starts in `EVENT_VOICE_CATEGORY_ID`. Once the event is over, the channel is removed 15 minutes after the last person leaves; a renamed event renames its channel. New table `bot_event_voice_channels`, created on start. Off by default; needs `DATABASE_URL` and Manage Channels. See [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#event-voice-channels).
- Ban appeals (#54). Set `BAN_APPEAL_CHANNEL_ID` and members banned with `/moderation ban` get a DM, just before the ban, with the reason and an **Appeal** button. Their appeal goes to that staff channel as a card with the ban, their warning points and earlier appeals, plus a thread to discuss it. **Accept and unban** or **Decline** (Ban Members, checked at the press) closes the card and DMs the member the decision. One appeal waits at a time, and a declined member can appeal again after `BAN_APPEAL_COOLDOWN_DAYS` (default 30; 0 makes the decision final). New tables `bot_appealable_bans` and `bot_ban_appeals`, created on start. Off by default; needs `DATABASE_URL`. See [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#ban-appeals).
- Chatbot remembers the conversation (#56). Follow-up questions within 10 minutes use your earlier question: after "how cold does the Deep Desert get at night?", "and what about the Polar Sink?" is answered as a question about the Polar Sink, in channels, threads, DMs and game chat. Answers that used earlier messages have a **Start fresh** button (only for the member asking), and "start over" does the same. Server members can now also chat with the bot by direct message under the same access rules (`CHATBOT_DMS`, on by default; this adds Discord's non-privileged Direct Messages gateway intent). See [guides/chatbot.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/chatbot.md#it-remembers-the-conversation).
- Storm reminders by DM (#58). The storm panel and `/storm` have a **DM reminders** button: pick one or two times (10 minutes to 24 hours) and the bot DMs you that long before each Coriolis storm, with when it arrives and when the Deep Desert is wiped, in your Discord language. Each reminder is sent once per storm, even across restarts, and the `/notify` Storm switch mutes them. New `bot_storm_reminders` and `bot_storm_reminder_claims` tables, created on start; needs `DATABASE_URL`. See [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#storm-reminders-by-dm).
- Quiet-hour DMs (dashboard #131). When a member's quiet hours end, the dashboard sends the DMs it held during them as one message, and the bot writes it under its own heading, "Alerts from your quiet hours", in the member's language, with a link to change quiet hours.
- Images in your language (#63). The `/level` rank card and leaderboard are drawn in the language of the member who ran the command, and spice alert maps in the server's language, from the same translations as the bot's text. The bot now carries its own Noto fonts (about 10 MB in `data/fonts/`), so Japanese, Korean, Chinese, Cyrillic and accented text draws correctly on hosts without those fonts, in every image the bot draws.
- Switch your linked character (#65). Members who start a new character press **Switch Character** on the link panel, type its name and enter the code the game sends it: the link moves in one step, the old one stays until the code is accepted, and roles and the player bank stay with the member. Staff see each member's newest link changes (linked, switched from one character to another, unlinked) in `/userinfo` under **Link history**, kept in the new `bot_player_link_history` table (created on start, at most 25 entries per member).
- A clearer `/help` (#147). Commands are now in 21 clearer categories (the large Community & World list is split into Your Character, Leaderboards, Market, Bank & Trading, Friends, Groups & Alerts, Voice & Music, Chatbot & Suggestions and Community Tools), every subcommand is listed (the leaderboard, music and voice subcommands and the right-click Apps commands were missing), each command shows a short example, and `/help search:` or the **Search** button finds commands by name and description. The old `community` category choice is gone; `/help` opens General instead. See [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md).
- Pictures from Discord in game chat (#138). A message with pictures now reaches game chat as one line with who posted it and a short note: several pictures are counted (`[Discord] Kenny: our base [3 images]`), GIFs show as `[GIF]`, spoilered ones as `[spoiler image]`, and Tenor, Giphy or direct picture links become `[GIF]` or `[image]` instead of a shortened link. No image data, attachment link or file name is sent to the game. See [guides/rabbitmq-discord.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/rabbitmq-discord.md#bot-and-discord-configuration).
- Command usage on the dashboard (#142). The bot counts how often each slash and context menu command is used per day (new table `bot_command_usage`, created at start) and sends the last 30 days with its five-minute staff numbers: every used command with its count, and the commands nobody used. The dashboard's **Discord bot** page shows them in a new **Command usage** card. Counts only, no member, channel or option data. Needs `DATABASE_URL`. See [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md).
- Command reply times on the dashboard (#146). The bot measures how long every slash and context menu command takes, from when it starts running until it finishes, and sends the last hour (overall and the 15 most used commands, with median, 95th percentile and how many finished within one second) with its once-a-minute dashboard check-in. The dashboard's **Discord bot** page shows them in a new **Reply times** card against the goal of 95% within one second. Command names and numbers only. Update the dashboard first: an older dashboard refuses the new field, and the bot then checks in without it until it restarts. See [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md).
- Crash reports for staff (#143). Set `CRASH_REPORT_CHANNEL_ID` (also on the dashboard's Discord bot page) and an unexpected command, button, menu, form or listener error posts a short report there: where it happened, when, the error and the bot's own stack lines. Member data is left out (ids, names, option values and message text), repeats of the same error edit the first report with a count instead of posting again, and at most five new reports go out every 10 minutes. Off while empty. See [guides/operations.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/operations.md#crash-reports-for-staff).
- Server busy and quiet alerts with `/crowd-alerts` (#137). Ask for a DM when the number of players online drops to your "quiet" number (a good time to join) or reaches your "busy" number (often an event). You are told only when the count crosses your number, at most once a day, and `/crowd-alerts show` and `/crowd-alerts off` list and remove your alerts. New `bot_crowd_alerts` table, created on start; needs `DATABASE_URL`. See [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#server-busy-and-quiet-alerts-crowd-alerts).
- Friend online alerts with `/friends` (#67). Follow up to 20 players with `/friends add` and get a DM when one of them logs into the game, with a button to mute that friend or pause all friend alerts. `/friends list` shows who you follow and `/friends alerts` pauses or resumes alerts. Players who don't want to be followed use `/friends hide` (their linked character can no longer be followed, and existing follows are removed); `/friends show` undoes it. The dashboard's Friends DM switch is honoured. Needs `DATABASE_URL`.
- AutoMod setup with one command (#55). `/moderation automod` creates or updates the bot's Discord AutoMod rules right away, without a restart and whatever `AUTOMOD_RULES` says, and can show or delete them. Its `alert-channel` option sends Discord's alert for every blocked message, with the member and the message, to a staff channel, and later starts keep that channel while `AUTOMOD_ALERT_CHANNEL_ID` is empty. Needs Manage Server. See [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#discord-automod-rules).
- Known scam link rule (#55). A new AutoMod rule blocks links that pretend to be Discord or Steam (fake Nitro gifts, look-alike login pages, "free Nitro" bait) without ever matching the real addresses. On by default (`AUTOMOD_SCAM_LINKS`); add your own with `AUTOMOD_SCAM_LINK_WORDS`.
- Warning points (#53). `/moderation warn` gives 1 to 10 points; reaching a step in `WARN_TIMEOUT_STEPS` within `WARN_WINDOW_DAYS` (default 3 points: an hour, 5: a day, 8: a week, over 30 days) times the member out automatically, never shortening a longer timeout. The member gets a DM. `/moderation warnings` shows a member's history and `/moderation unwarn` takes a warning back. Warnings and removals appear on the dashboard member history (dashboard 2.1.1). See [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#warning-points).
- Raid mode (#79). `/moderation raid` turns raid mode on with one command: slowmode in text channels (30 seconds by default), paused invites and new members held for review. Held members don't get the verified role, or are timed out when the server has none. Staff let them in one by one with `/moderation raid action:admit`. `/moderation raid action:off` puts everything back. Held members are let in (or kicked, if staff choose), and anything staff changed by hand during the raid is kept. Raid mode survives a restart. An optional review channel shows a live card with the held members. See [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#raid-mode).
- Guild roles and channels match the server's look. Guild roles are named `🛡️・Sand Walkers` and each gets its own two-colour gradient picked from the guild's name (solid on servers below Boost Level 2), under a `───・🛡️ GUILDS・───` divider role and kept A–Z right below it: drag the divider where the section belongs and the roles follow. Guild chat channels are named `🛡️・sand-walkers` and kept A–Z in a `༺・🛡️ GUILDS・༻` category the bot makes (or your own `GUILD_CHAT_CATEGORY_ID`); older channels outside any category move into it. The bot never renames or moves the divider, the category or anything it did not make, and keeps a colour staff picked by hand. New settings `GUILD_ROLES_EMOJI`, `GUILD_ROLES_DIVIDER` and `GUILD_CHAT_CATEGORY_NAME` (`none` turns each off), and a new `bot_guild_layout` table, created on start. See [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#how-the-guild-roles-look).
- Guild chat channels (#81). Set `GUILD_CHAT_CHANNELS=on` (with `GUILD_ROLES=on`) and each in-game guild gets a private Discord channel that only its linked members can see, through the guild's role. The guild's game chat is posted there and messages from its members go back to the guild's game chat. Channels are made, renamed and removed with the guild roles every 5 minutes, optionally in `GUILD_CHAT_CATEGORY_ID`; `GUILD_CHAT_CHANNELS=remove` deletes them all. See [guides/rabbitmq-discord.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/rabbitmq-discord.md#guild-chat-channels).
- Ticket transcripts on the dashboard (#78). When a ticket closes, its transcript goes to the dashboard and the archive post gets a **View transcript** button instead of an attached text file. Only the member who opened the ticket and staff can open it there, and the dashboard removes it after its data retention setting (`TICKET_TRANSCRIPT_RETENTION_DAYS`, default 365 days). Without the dashboard (or one older than 2.1.1) the file is attached as before. Needs `DASHBOARD_URL`, `DASHBOARD_API_TOKEN` and dashboard 2.1.1. New `tickets.transcript_url` column, added on start. See [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#transcripts-on-the-dashboard).
- Ticket category staff roles and answer timers (#77). Each ticket type (Account & Linking, Technical Support, Report a Player and the others) can have its own staff role with `TICKET_<TYPE>_ROLE_ID`, else `TICKET_STAFF_ROLE_ID`: that role can see the type's tickets and only it is pinged when one opens, or when the AI ticket helper hands one over. With `TICKET_WAIT_ALERT_MINUTES` and `TICKET_WAIT_ALERT_CHANNEL_ID`, a ticket that waits that long without a staff reply or claim is flagged once in that channel with how long it waited. New `bot_ticket_waits` table, created on start. See [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#ticket-category-staff-roles-and-answer-timers).
- Saved music playlists (#75). `/music playlist save` saves the playing song and the queue under a name, `/music playlist play` queues it again later, and `/music playlist list` and `delete` manage them; up to 10 per member. Each playlist has a short share code that anyone in the server can play. Playing a playlist follows the usual queue rules (music channel, queue limit). New `bot_music_playlists` table, created on start. See [guides/music.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/music.md#saved-playlists).
- DJ role and vote skip (#76). Set `MUSIC_DJ_ROLE_ID` and members with that role can skip, pause, resume and change the volume of any song, and clear the queue or stop playback like the Owner role. Everyone else in the music channel can vote to skip a song they didn't request with `/music skip` or the **Skip** button; it skips once half of the listeners agree. Only members in the music channel who aren't deafened count, and votes start again with each song. See [guides/music.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/music.md#dj-role-and-vote-skip).
- New account review (#80). Set `NEW_ACCOUNT_MIN_AGE_DAYS` and members whose Discord account is younger than that are held when they join: they get the limited role `NEW_ACCOUNT_HOLD_ROLE_ID` instead of the verified role, a DM in their language explains the wait, and a card with **Approve** and **Kick** buttons goes to `NEW_ACCOUNT_REVIEW_CHANNEL_ID`. Approve swaps the limited role for the verified role (Moderate Members); Kick removes them (Kick Members). The card shows who decided, or that the member left. Holds survive a restart (new `bot_new_account_holds` table, created on start). Off by default; needs `DATABASE_URL`. See [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#new-account-review).
- Choose your DMs with `/notify` (#85). One private panel with a switch for each kind of bot DM: base upkeep, market and bounties, reminders, storms, events and guild operations, friends and weekly summaries. These are the same switches as the new Discord DMs card in the dashboard's notification settings (dashboard 2.1.1), so a change in either place shows in both. Every DM from the dashboard now has a **Notification settings** button that opens the panel. Turning a kind on never starts alerts you have not set up (upkeep DMs still need `/base alerts on`, market DMs a price alert). Needs `DASHBOARD_URL` and `DASHBOARD_API_TOKEN`. See [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#choose-your-dms-notify).
- Faction roles (#71). Linked members get an Atreides or Harkonnen role for the House they have more reputation with, the same rule as the faction bar, and it changes when their reputation tips the other way. Members can hide theirs with `/factions role:Hide my faction role`, and staff turn it on or off with `/roles factions`. Off by default (`FACTION_ROLES`); needs `DATABASE_URL`, the Discord Adapter, the game server API and Manage Roles.
- Guild roles (#70). Members whose linked character is in an in-game guild get a Discord role for that guild, created, renamed and removed automatically as guilds and memberships change, within 10 minutes. Only guilds with at least `GUILD_ROLES_MIN_MEMBERS` (default 3) members get a role. Off by default: set `GUILD_ROLES=on`. Staff turn it off for the server (deleting the roles), change the minimum or update now with `/roles guilds`. Only roles the bot made are ever touched, and a game server outage changes nothing. New tables `bot_guild_roles` and `bot_guild_role_settings` are created on startup. See [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#guild-roles).
- Market price alerts with `/market-watch` (#74). Add, list and remove price alerts from Discord: `/market-watch add` watches an item (names autocomplete as you type) and DMs you when its lowest asking price is at or below, or at or above, your price. The alerts are your dashboard Market planner watchlist, so they show on the dashboard and the other way round. Private, and in your language. Needs `DASHBOARD_URL`, `DASHBOARD_API_TOKEN` and dashboard 2.1.1. See [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#market-price-alerts-market-watch).
- Your guild at a glance with `/guild` (#69). See which guildmates are online, the guild bank balance, this week's guild wars standing and the next guild operations, all from the dashboard so it matches the Guild page. Private, and in your language. Needs `DASHBOARD_URL`, `DASHBOARD_API_TOKEN` and dashboard 2.1.1.
- Daily streak with `/daily` (#72). See your daily login streak, the same one as on the dashboard's Daily streak tab, and collect its Solaris rewards into your player bank in one go. A streak day counts when you play in game; each day pays once, whether you collect it in Discord or on the website. Needs `DASHBOARD_URL`, `DASHBOARD_API_TOKEN` and dashboard 2.1.1.
- Player trades with `/trade` (#68). Swap Solaris and items with another member through your player banks: `/trade offer` holds your side and gives you a code (and DMs it to `partner` if you name one), `/trade answer code:` shows both sides and holds yours once you press **Confirm**, and the first member accepts or cancels from the DM or `/trade list`. Nothing changes hands until both agree, and a cancelled or expired trade puts everything back. These are the dashboard's own trades (dashboard 2.1.1), so you can finish a trade on either side. Needs `DASHBOARD_URL` and `DASHBOARD_API_TOKEN`. See [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#player-trades-trade).
- Bounty claimed posts (#73). Set `BOUNTY_CLAIMS_CHANNEL_ID` and the bot posts every collected bounty there: who collected it, on whom and the reward, with a link to the bounty board. Character names only; the poster is never named and nobody is pinged. Empty or `off` turns it off, and the channel can be set from the dashboard's Discord bot page. Needs `DASHBOARD_URL`, `DASHBOARD_API_TOKEN`, `DATABASE_URL` and dashboard 2.1.1. See [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#bounty-claimed-posts).
- Scheduled slow mode (#107). `/moderation slowmode-schedule` turns slow mode on in a channel at set times on chosen days (such as Friday and Saturday 19:00 to 23:00) and back to the channel's earlier setting at the end time. Windows can run past midnight, each schedule has its own time zone (default `SLOWMODE_SCHEDULE_TIME_ZONE` or UTC), and a server can have up to 20. A channel that is already as slow is left alone, a change staff make during the window is kept, and schedules wait while raid mode is on. Needs Manage Channels and `DATABASE_URL` (new `bot_slowmode_schedules` table, created on start). See [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#scheduled-slow-mode).
- Link status for staff in `/userinfo` (#112). Staff who run `/userinfo` get a private card that also shows whether the member is linked, to which character (and whether it is online), since when, and when the Console last confirmed the link. Everyone else gets the usual public card, without the character name. The link time is recorded when a verification code is accepted through the bot, so earlier links and dashboard links show "Not recorded". New `bot_player_link_records` table (Discord user id and two times only), created on start; needs `DATABASE_URL`. See [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#link-status-for-staff-userinfo).
- Notice when DMs are closed (#116). Set `DM_FALLBACK_CHANNEL_ID` and when a reminder, base upkeep alert, dashboard notice or closed-ticket transcript cannot be DMed because the member's DMs are closed, the bot posts one quiet (`@silent`) mention there saying a DM could not reach them and how to open DMs. It never repeats what the DM said, is limited to one per member per hour, and members turn it off with **Stop these notices** under a notice or the new **Channel notices** switch in `/notify`. Needs `DATABASE_URL` (new `bot_dm_fallbacks` table, created on start). See [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#notice-when-dms-are-closed).
- Daily game tip (#110). Set `DAILY_TIP_CHANNEL_ID` and the bot posts one tip a day from its written game guides (game-tips and resources), with a link to the guide's forum post when the guide forums are set up. Tips are not repeated within 60 days. `DAILY_TIP_TIME` (default 12:00) and `DAILY_TIP_TIME_ZONE` (default UTC) set when. Needs `DATABASE_URL` (new `bot_daily_tips` table, created on start). See [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#daily-game-tip).
- Allowed links per channel (#108). `/moderation allowed-links` (Manage Channels) sets the websites that may be linked in a channel and its threads. Messages and edits linking anywhere else are removed with a short self-deleting notice and logged for staff with the original text. Staff, members with Manage Messages and `ALLOWED_LINKS_EXEMPT_ROLE_IDS` are exempt; Discord's own links are always allowed. Needs `DATABASE_URL` (new `bot_link_rules` table, created on start). See [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#allowed-links-per-channel).
- Deleted and edited message log (#106). Staff search the message archive with `/moderation message-log` by kind (deleted, edited or both), member, channel or thread, and a range of UTC days, five results a page, newest first. Each result shows the author, channel, time, attachment count and the removed text, or the text before and after an edit with a link to the message; mentions never ping. Replies are private and only staff roles can use it. Bot and webhook messages are not listed. Messages are kept as long as `MESSAGE_ARCHIVE_RETENTION_DAYS` says (unchanged default: kept). Reads the existing archive tables; needs `DATABASE_URL`. See [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#deleted-and-edited-message-log).
- `/lfg` templates (#103). `/lfg template:` autocompletes ready-made groups (Dungeon run, Deep Desert trip, PvP squad, Spice run) that fill in the activity, spots, title, note and open time; anything the member also fills in replaces the template's value. `activity` and `spots` are now optional when a template is picked. Staff add, change, list and remove a server's templates with `/server lfg-templates`, up to 25 per server; removing a ready-made template hides it. Needs `DATABASE_URL` (new `bot_lfg_templates` table, created on start). See [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#group-templates).
- Event check-in (#105). Set `EVENT_CHECK_IN_CHANNEL_ID` and when a dashboard community event starts, the bot posts a **Check in** button there. Members who signed up press it within 30 minutes to be marked present; the dashboard's attendance list shows them as **Checked in**, and they are paid with the other attendees when an administrator pays. Members who did not sign up are told so and not counted. The button is disabled when check-in ends. Needs `DATABASE_URL` (new `bot_event_check_ins` table, created on start), `DASHBOARD_URL`, `DASHBOARD_API_TOKEN` and dashboard 2.1.1 (new `GET /api/v1/bot/events/check-ins` and `POST /api/v1/bot/events/check-in`). See [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#event-check-in).
- Choose which game chats to relay (#114). `/server chat-relay` lets staff with Manage Channels choose, per chat bridge channel, whether it shows the game's map chat, whether it shows proximity chat, and whether messages written there go into the game, so a channel can show game chat without sending, or carry only proximity chat. Changes apply at once, without a restart; channels nobody changed relay everything as before. Needs `DATABASE_URL` (new `bot_chat_relay_settings` table, created on start). See [guides/rabbitmq-discord.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/rabbitmq-discord.md#choosing-which-chats-each-channel-relays).
- Staff broadcast to every game chat (#139). `/server broadcast` sends one staff message, shown as `[Staff] <text>`, to the game chat of every bridged map at once, for restarts and events. It is previewed first and only sent after the same staff member presses **Send to game chat**; every broadcast is logged in the new `bot_game_broadcasts` table (created on start) and in the audit channel, and `/server broadcast action:history` lists the newest ones. Needs a staff role, the chat bridge and `DATABASE_URL`. See [guides/rabbitmq-discord.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/rabbitmq-discord.md#staff-broadcasts-to-every-game-chat).
- Automatic cleanup of old data (#144). Once a day at a quiet hour (`DATA_CLEANUP_HOUR`, 4:00 UTC by default, or `off`), the bot removes ended giveaways and closed polls after 90 days, closed `/lfg` posts after 30 days and the staff broadcast log after 365 days, so the database stays small. Each keep period is a setting (`DATA_CLEANUP_GIVEAWAYS_DAYS`, `DATA_CLEANUP_POLLS_DAYS`, `DATA_CLEANUP_LFG_DAYS`, `DATA_CLEANUP_BROADCASTS_DAYS`; 0 keeps forever). Nothing still running is touched. New `bot_data_cleanup_runs` table, created on start; needs `DATABASE_URL`. See [guides/operations.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/operations.md#automatic-cleanup-of-old-data).
- Your season pass in Discord (#134). `/season` privately shows your season pass level, points and next reward, and every reward you have unlocked marked claimed or ready to claim, in your language, with a button that opens the full track on the dashboard. It reads the dashboard's season pass (needs dashboard 2.1.1, `POST /api/v1/bot/season`) and never claims anything; rewards are still claimed on the dashboard.
- Event results in Discord (#135). When staff publish a finished event's results on the dashboard, the bot posts them in the event channel (or `EVENT_RESULTS_CHANNEL_ID`; `off` turns it off): the places with medals, each Solaris prize marked paid or not paid yet, attendance and the staff note, a podium picture of the top three, and a **See the results** button to the dashboard results page with the photos. The post is edited when the results change or a prize is paid, and posted again if it was deleted. Nobody is pinged. Needs `DATABASE_URL` and dashboard 2.1.1 (`GET /api/v1/bot/events/results`).
- Community polls (#104). Staff run polls with `/poll create`: 2 to 10 answers, an end time up to 30 days away and an optional role that members need to vote. Each member has one vote, which they can move until the poll closes. The post shows live results, and when the poll closes the bot posts the winner. Results also show on the dashboard's Community events page (needs dashboard 2.1.1, `POST /api/v1/bot/polls`). Needs `DATABASE_URL`.
- Pick your language (#115). `/language` sets the language Arrakis Control answers you in, whatever your Discord is set to, or **Automatic** to follow Discord again. The choice is shared with the dashboard's **Language** menu, so picking it in either place changes both, and it is used for replies, Translate and DMs. Needs dashboard 2.1.1 (`POST /api/v1/bot/language`, `GET /api/v1/bot/languages`).
- Where am I (#113). `/whereami` privately shows where your own character is: the nearest named place (Hagga Basin or Polar Sink region, Deep Desert sector with PvP or PvE, or the social hub), the map, the coordinates and a link to the dashboard's live map. It works only while you are online or for 15 minutes after you log out, and only for your own linked character. Needs dashboard 2.1.1 (`GET /api/v1/bot/whereami`).
- Import playlists (#111). `/music playlist import link:` queues a whole Spotify, Apple Music, Deezer, SoundCloud, Bandcamp or YouTube playlist or album at once, up to 200 songs, as your own requests. Before queueing, it checks that each Spotify and Apple Music song has a playable copy and lists the songs it can't find instead of adding them; songs past the queue limit are counted. See [guides/music.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/music.md#importing-a-playlist).
- Find a group (#51). `/lfg` posts a group for a dungeon, PvP, a Deep Desert trip or a spice run with the number of spots, an optional role ping and Join, Leave and Close buttons. The post shows who is in and closes when full (pinging the group once) or when its time runs out. See [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#find-a-group-lfg).
- Giveaway entry rules and single-winner rerolls (#89). `/giveaway start` takes `require_linked`, `min_level` and `required_role`, shown on the post as **Who can enter**; a member who doesn't qualify is told privately which rules they miss, and a member whose level or link can't be checked right now is asked to try again instead of being let in. `/giveaway reroll id: winner:@member` replaces just that winner and keeps the others; every reroll is logged in the new `bot_giveaway_rerolls` table with the staff member, the replaced winner and the new one, and a replaced winner is never drawn again. New columns and the table are created on startup. See [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#giveaway-entry-rules-and-rerolls).
- Squad voice room templates (#102). Staff with Manage Server pick a voice channel and run `/voice templates action:Add or change channel: name: players:` to make it a template such as Duo (2), Squad (4) or Raid (10). Members who join it get a temporary room named after the template with the player limit already set; it closes when empty like every other room, and Reset Settings returns it to the template's name and limit. Up to 10 per server, listed on the voice panel under **Or pick a squad size**. Needs `/voice setup` first. See [guides/voice-rooms.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/voice-rooms.md#squad-room-templates).
- Welcome DM with quick-start buttons (#101). New members get a DM in their language (dashboard language, else their last Discord language, else the server's) with **Link your character**, **Pick your roles** and **Start here** buttons. **Don't send welcome DMs to this account again** turns it off for that account for good (alt accounts that rejoin stay quiet) and can be undone from the same DM. Not sent to bots, members held by raid mode, or twice within a day. Needs `DATABASE_URL` (new `bot_welcome_dms` table, created on start); `WELCOME_DM=off` turns it off. See [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#welcome-dm).
- Bot metrics for monitoring (#95). The once-a-minute dashboard check-in now also carries the number of commands run and command errors since the bot started (totals only). The dashboard 2.1.1 shows commands, errors, gateway ping and memory for the last 24 hours on its Service status page and serves them to Prometheus from its `/api/metrics` (behind `METRICS_TOKEN`); the bot still opens no port. A dashboard older than 2.1.1 refuses the totals, so the bot logs that once and checks in without them: update the dashboard first. See [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#bot-metrics-for-monitoring).
- Player chart in `/server status` (#90). The status card now shows the players online per hour over the last seven days as a chart, the week's peak and average, and the three busiest times of day in each member's own time zone. The counts come from the dashboard's player samples, so it needs `DASHBOARD_URL`, `DASHBOARD_API_TOKEN` and dashboard 2.1.1; without them the card shows as before. See [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#server-status-player-chart).
- Storm, Deep Desert wipe and reboot warnings in game chat (#92). With the game chat bridge on, every storm and reboot ping is also said in game chat in each bridged map, at the same time as the Discord ping and never twice. `GAME_CHAT_WARNINGS` turns each kind (`storm`, `wipe`, `reboot`) on or off; empty sends all three, `off` none. See [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#game-chat-warnings).
- Rotating honeypot channel name. The trap channel is renamed every 8 hours to a random name such as `🍯・spice-lounge`, so spam tools can't learn it by name. Renames happen at fixed times (midnight, 08:00 and 16:00 UTC by default) and survive restarts without storage. Only the name changes; the channel topic, permissions and position are never touched. Set `HONEYPOT_RENAME_HOURS` (0 to 168, default 8; 0 keeps the name). Needs Manage Channels in the trap channel. See [guides/honeypot.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/honeypot.md#options).

## [2.1.0] - 2026-12-15

### 变更

- 服务器清档后让 Discord 聊天重新进入游戏。当游戏服务器清档或重装把桥接的聊天角色从游戏数据库中删除后，游戏聊天仍会发到 Discord，但 Discord 消息不再出现在游戏中，而 RabbitMQ 仍会确认每次发送，因此机器人这边看起来一切正常。RabbitMQ 指南新增了 **Persona missing after a server wipe** 一节，说明如何确认这种情况以及如何找到服务器的新 ID。还新增了 `guides/sql/restore-chat-persona.sql`，以原来的 ID 恢复该角色，因此 RabbitMQ 用户和机器人的设置都保持不变。该脚本要么全部生效，要么完全不改，如果最后游戏自身的查找找不到该角色，它会自动撤销。机器人的代码和设置都没有变化。参见 [guides/rabbitmq-discord.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/rabbitmq-discord.md#persona-missing-after-a-server-wipe)。

## [2.0.31] - 2026-12-14

### 新增

- 帖子和消息链接预览。有人发布本服务器中某个帖子的链接时，机器人会回复一张介绍该帖子的卡片：名称、频道、发起人、标签、带第一张图片的首帖、消息数和成员数，以及 **Open thread** 按钮。员工发布本服务器中某条消息的链接时，机器人会把这条消息作为面板重新发布，附带作者、时间、正文、图片和 **Jump to message** 按钮。只有当所有能看到该频道的人都已经能阅读被链接的帖子或消息时才会显示预览，因此员工专用内容绝不会泄露到公开频道，回复也从不提及任何人。`LINK_PREVIEW_THREADS`（默认 `everyone`）和 `LINK_PREVIEW_MESSAGES`（默认 `staff`）分别选择谁可以触发（`everyone`、`staff`、`owner` 或 `off`）；Pterodactyl egg 包含这两个设置。参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)。
- 清理重复帖子。机器人控制中心新增 **Duplicate Threads** 按钮，它会找出机器人在同一频道中发布了两次的帖子（例如补丁说明帖或指南帖），并在不做任何更改的情况下私下列出。原帖以及被某个功能保存为自己帖子的帖子始终保留。随后 **Remove N duplicates** 按钮只删除除机器人外无人发言或回应过的副本；成员用过的副本会列出，由员工手动处理。仅限所有者和 Owner 身份组，每次按下都会记录到活动日志。
- 从仪表板浏览数据库。仪表板的所有者现在可以在仪表板新的 **Owner > Database** 页面上查看机器人的 PostgreSQL 表：每个表的大小和列，以及按页显示的行，可按任意列排序并按文本筛选。机器人从仪表板获取每个请求，并在几秒内以只读方式从自己的数据库作答，因此仪表板从不连接 PostgreSQL，机器人也仍然不开放任何端口。密码、令牌和其他机密列从不发送。需要 `DATABASE_URL`、`DASHBOARD_URL`、`DASHBOARD_API_TOKEN` 和仪表板 2.0.40；没有新设置。参见 [guides/database-viewer.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/database-viewer.md)。
- 从仪表板暂停模块。管理员现在可以在仪表板新的 **Discord bot** 页面上暂停或恢复聊天机器人、工单助手、社区 XP、建议助手、点歌频道和蜜罐，无需重启机器人。机器人每 15 秒检查一次更改，因此开关会在这段时间内生效；它还会把最近的开关状态记在数据库中，所以在仪表板宕机时重启也会保留它们。暂停的模块会保留设置和数据；斜杠命令照常工作。需要 `DASHBOARD_URL`、`DASHBOARD_API_TOKEN` 和仪表板 2.0.40；使用旧版仪表板时，所有模块照常运行。
- 从仪表板管理面板、公告和频道设置。仪表板的 **Discord bot** 页面现在可以刷新机器人的任意面板（或全部），在文字频道或公告频道中以面板形式发布公告并可选提及一个身份组，重启机器人（仅所有者），以及通过频道和身份组选择器更改机器人发帖的位置和使用的身份组。第一个分片会在 15 秒内领取每个任务，只执行一次并报告结果；公告只提及员工选择的身份组。频道和身份组的选择保存在机器人的数据库中，并在机器人下次启动时取代环境变量的值，因此环境变量仍是默认值，页面上的 **Default** 会恢复到它。员工身份组、机器人控制频道和审计频道只能在环境变量中更改，任何身份组设置都不能指向拥有审核或管理权限的身份组。机器人会在启动一分钟后以及每五分钟把频道、身份组和面板列表（仅名称和 ID）发送给仪表板。需要 `DASHBOARD_URL`、`DASHBOARD_API_TOKEN`、用于设置的 `DATABASE_URL` 和仪表板 2.0.40。
- 服务条款和隐私政策。机器人的条款和隐私政策现在位于仪表板（仪表板 2.0.40）的 `/terms` 和 `/privacy-policy`，依据机器人和仪表板实际保存的内容编写：消息日志、聊天机器人学习的内容和 `/chat optout`、等级、工单、申请、举报及其他功能。设置了 `DASHBOARD_URL` 时，`/info` 会在新的 **Legal** 部分显示这两个链接。若要在机器人的 Discord 应用介绍页上显示它们，请在 Discord Developer Portal 的 **General Information** 下设置这两个地址；参见 [guides/legal.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/legal.md)。
- 服务器设置面板。设置 `SERVER_SETTINGS_CHANNEL_ID` 后，机器人会在那里保留一个帖子，介绍如何连接、PvP 规则、服务器倍率以及一行关于模组的说明。PvP 模式、服务器浏览器中的名称和倍率（每个属于倍数、速率或产量的实时设置，旁边附游戏默认值）来自仪表板的实时服务器设置，其他设置来自服务器信息面板，重启和 Deep Desert 清图时间来自 `REBOOT_SCHEDULE` 和 `REBOOT_WIPE_DAY`，因此无需重复输入。`SERVER_SETTINGS_SERVER_NAME`、`SERVER_SETTINGS_CONNECT_NOTE`（例如密码提示）和 `SERVER_SETTINGS_MODS_NOTE` 可加入所有者自己的话。它与服务器信息面板一起每 5 分钟刷新一次，只有内容变化时才会编辑。Pterodactyl egg 包含新设置；参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)。
- 交易行情面板。设置 `TRADE_RATES_CHANNEL_ID` 后，机器人会在那里保留一个实时帖子：CHOAM Exchange 的有效挂单、在售物品和回购率，挂单最多的十件物品及其最低要价、库存和回购价，以及如何用 `/market` 和 `/market-history` 查询其他物品的价格。它每 `TRADE_RATES_REFRESH_MINUTES` 分钟（默认 15）使用与 `/market` 相同的只读 Console 调用读取市场，只有价格变化时才编辑帖子。Pterodactyl egg 包含新设置。
- Ko-fi 感谢帖。由于仪表板 2.0.40 会接收 Ko-fi 的 webhook，机器人会在大约一分钟内在 Discord 中感谢每一位 Ko-fi 支持者：名字（如果对方在 Ko-fi 上绑定了 Discord，则为不会通知的提及）、金额、所做的事（打赏、带等级的新会员或续费会员、委托或商店订单）、留言，以及附捐赠链接的本月总额。私密付款会以匿名方式致谢且不显示留言，Ko-fi 的测试付款会标记为测试。帖子发到 `DONATION_ANNOUNCE_CHANNEL_ID`，为空时发到捐赠面板所在频道（`off` 关闭）；每笔付款只发布一次，即使经过重启也是如此。需要 `DASHBOARD_URL`、`DASHBOARD_API_TOKEN` 和 `DATABASE_URL`；Pterodactyl egg 包含此设置。参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)。
- 置底便签。员工可以用新的 `/sticky` 命令（管理消息）在任意文字频道底部保留一条简短便签：成员在那里发言后，机器人会把便签重新发到底部并删除旧副本。`/sticky set` 可使用常见频道（general、introductions、in-game chat、off-topic、bot commands、Deep Desert、PvP、PvE、faction talk、guild politics、alliances、war room、community events）的现成文本，也可使用你自己的文本，`{#channel-name}` 会按名称链接频道。为避免刷屏和 Discord 的速率限制，便签只会在一定数量的成员消息之后（默认 4 条，可用 `after` 更改）、频道安静下来时移动，且每个频道每分钟最多一次；机器人和转发的游戏聊天从不计入。`/sticky setup` 会一次性把现成便签放进每个名称相符的频道（例如 `💬・general` 或 `🏜️・deep-desert`），`/sticky remove`、`/sticky list` 和 `/sticky refresh` 用于管理。需要 `DATABASE_URL`。参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)。
- 封禁同步到游戏服务器。`/moderation ban` 现在会按照社区规则，同时在游戏服务器上封禁该成员绑定的 Dune: Awakening 角色。它在 Discord 封禁之前通过玩家绑定查找角色，在 Discord 上封禁，然后发送一次游戏服务器的账号封禁。结果卡片会说明封禁了哪个角色、该成员没有绑定角色，或者在无法发送游戏封禁时，员工可以运行哪个 `/ban-player` 命令来完成封禁。无论哪种情况，Discord 封禁都有效。解封仍需分别进行（Discord 自带的解封和 `/unban-player`）。

### 变更

- 成员自动通过验证。"Verify Your Membership" 验证码面板已移除：每个人一加入，或者在服务器使用 Discord 规则界面时一接受规则，就会获得已验证身份组（`VERIFIED_MEMBER_ROLE_ID`）。启动时，机器人还会把该身份组授予从未按过按钮的现有成员，并从 `VERIFY_CHANNEL_ID` 删除旧的验证码面板。机器人需要 **管理身份组** 权限，以及一个高于已验证身份组的身份组。参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)。
- 带地图的香料提醒。新香料田提醒现在是一张附有 Deep Desert 图片的卡片：每个出现新香料田的分区都会在整张地图上高亮，旁边是最丰富分区及其相邻分区的特写。卡片会写明分区、香料田大小、位于 PvP 还是 PvE 区域、发现时间，多处同时出现时列出所有新香料田，并在设置了 `DASHBOARD_URL` 时添加通往仪表板 Deep Desert 地图的 **Live map** 按钮。机器人现在需要在香料提醒频道拥有附加文件权限。
- 更丰富的风暴和重启警告。Coriolis 风暴和服务器重启提醒现在是卡片，包含横幅、带倒计时的完整日期和时间、Deep Desert 清图时间、到来前需要做的事以及提醒按钮。周二的清图重启使用风暴插画和红色卡片。
- 旧警告停止倒计时。风暴到来或重启完成后，机器人会把警告改成带固定时间的过去时（"The Coriolis storm arrived Sunday, December 6, 11:00 PM"），因此一周前的警告不会再显示成"7 天前到来"。旧版本留下的纯文本警告也会在下次启动时以同样方式修正。
- 统计计数器不计入机器人。`members`、`goal` 和 `online` 计数器现在只统计真人：机器人在启动后读取一次服务器成员列表，并通过加入和离开事件保持更新。
- 成员目标进度条。`goal` 计数器现在显示服务器离目标还有多远，例如 "📈 ▰▰▰▰▰▰▰▰▰▱ 2 members until 50"。进度条有 10 格，只有达到目标时才会填满，因此几乎不会增加改名次数。
- 在线、闲置、请勿打扰和离线。启用新的 `DISCORD_PRESENCE_INTENT=true` 后，`online` 计数器会显示 "🟢 8 · 🌙 1 · ⛔ 1 · ⚫ 30"，而不是一个总数。设置前请先在 Discord Developer Portal 中开启 **Presence Intent**，否则 Discord 会拒绝机器人登录；它默认关闭，Pterodactyl egg 包含此设置。参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)。
- 更大、更新的常见问题。常见问题现在涵盖机器人和网站在最近几个版本中新增的内容：重启和 Deep Desert 清图时间及提醒按钮、为什么要绑定账号、玩家设置及其变更通知、玩家银行和悬赏、`/market` 和 `/market-history`、排行榜和每周竞赛、等级和成就、活动奖励、玩家举报、Translate、`/chat` 以及其他实用命令。它会链接新的服务器设置和交易行情频道。由于一条 Discord 消息已放不下，它现在分为三个帖子；现有帖子会就地编辑，另外两个会在下次启动或面板刷新时添加在其下方。聊天机器人也会根据新内容作答。
- 更清晰的服务器信息面板。原来占满屏幕、约 3,000 个字符的一行 Landsraad 设置，现在作为可复制的 `crimson-skies-landsraad.ini` 文件，放在一键脚本（仍会自动为你添加）旁边。两条消息之间出现的通用 "Arrakis Control / Response" 横幅已移除。
- 彩色标注的设置变更。**Player settings updated** 帖子现在用按文件和分节分组的 `diff` 代码块显示变更内容，而不是图标列表：要添加的行为绿色 `+`，要删除的行为红色 `-`（更改的值先显示旧行，再显示新行）。
- 更简洁的捐赠面板。"Support the server" 帖子使用自己的暖色横幅，不再借用欢迎图片；只保留一个标题，不再用大字重复横幅标题；可选说明以小字显示；Ko-fi 链接和 **Donate on Ko-fi** 按钮并排放在一行。感谢语移到小号页脚。已发布的面板会在下次启动或面板刷新时就地编辑。
- 更多面板图片。审核（封禁、踢出、禁言、批量删除）、`/help`、工单和工单存档、员工申请审核、备份和系统还原、服务器、玩家和更新操作、玩家绑定、`/userinfo`、`/services`、`/reload`、`/storm`、`/advent`、`/roadmap`、`/changelog`、`/achievements` 和 Hall of Fame 现在显示为该功能制作的横幅，而不是通用的 "Arrakis Control / Response" 图片，`/advent`、`/roadmap`、`/changelog` 和 `/achievements` 现在每次回复都会显示横幅。`data/images/` 中新增了八张背景图（achievements、advent、giveaway、help、moderation、roadmap、support、updates）。
- 详细的社区规则。规则频道的帖子被改写为完整的 Crimson Skies 规则手册，分三条消息：引言和简要版，然后是十个编号章节（尊重与行为、聊天与内容、语音与活动、交易与市场、公会与 Landsraad、PvE 区域、Deep Desert PvP、作弊与漏洞、账号与安全、员工、举报与申诉），其中的规则都有编号，员工可以引用（"rule 8.2"），还有从提醒到永久封禁的处罚阶梯、直接永久封禁的违规列表以及申诉期限。设置了 `DASHBOARD_URL` 时，还会链接服务条款和隐私政策。旧的规则帖子会被编辑为第一条消息，另外两条会在下次启动或面板刷新时发在其后；之后的启动只在文本变化时编辑消息。措辞、处罚和申诉期限位于 `src/modules/community/rules/rulesCatalog.ts`。
- 横幅放进卡片内部。以前在卡片上方单独框中显示横幅的回复，现在把横幅放在卡片本身的顶部，使用卡片的颜色，每个横幅上的标题文字也垂直居中。
- Sapphire Framework 6。机器人现在运行在 Sapphire Framework 6.0.0 上，它只以 ES 模块形式发布并需要 Node.js 24，因此机器人本身现在也是 ES 模块（`package.json` 中的 `"type": "module"`）。对服务器所有者来说没有任何变化：启动命令（`node dist/src/index.js`）、设置和 Pterodactyl egg 保持不变，而 Node.js 24 本来就是必需的。运行分支版本的人请注意，本地导入现在以 `.js` 结尾，`__dirname` 已替换为 `import.meta.dirname`。

### 修复

- `/moderation purge` 在批量删除后不再报错。它的回复以前是一条普通频道消息，因此批量删除会把它和其他消息一起删掉，机器人随后在尝试显示结果时因 "Unknown Message" 而失败。现在回复只对执行命令的员工可见，因此不会被删除，摘要会如期显示。无法显示摘要时也不再被记录为批量删除失败。

## [2.0.30] - 2026-12-13

### 新增

- 身份组面板自行搭建。拥有管理身份组权限的员工现在可以用 `/roles add role:<role> group:<name>`（可选表情符号和说明）把任意身份组放到面板上，用 `/roles remove` 移除，用 `/roles list` 查看面板内容，用 `/roles refresh` 重建，全程无需编辑设置或重启。面板为每个分组显示一个菜单（内置的 `ROLE_*_ID` 身份组保留 Playstyle、Factions 和 Notifications 分组），因此在一个分组中选择身份组不会再影响其他分组，另外还有 **My roles** 和 **Clear all roles** 按钮。菜单显示每个身份组当前的 Discord 名称，面板身份组被改名或删除后几秒内面板会自动更新。拥有审核或管理权限的身份组、员工身份组、由机器人管理的身份组以及高于机器人自身身份组的身份组永远不会出现。从 Discord 更改面板需要 `DATABASE_URL`；参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)。
- 大幅扩展的机器人控制面板。控制中心（`BOT_CONTROL_CHANNEL_ID`）现在显示实时统计：机器人版本、运行时间、延迟、分片、成员、内存、事件循环延迟、数据库状态，以及游戏服务器的状态、人数、CPU、内存、磁盘和健康问题。分片 0 每 5 分钟更新一次而无需重新上传横幅，**Refresh Stats** 可立即更新。新按钮：**Diagnostics**、**Community Stats**（工单、申请、建议、抽奖、等级、消息、语音房间、提醒、蜜罐）、**Server Status**、**Services**、**Health Check**（立即运行员工健康警报检查）、**Backups**、**Create Backup**，以及带确认步骤的 **Start Server**、**Restart Server** 和 **Stop Server**，另有 **Refresh one panel** 菜单。它仍仅限服务器所有者和 Owner 身份组，每次按下都会检查；回复是私密的，并记录到活动日志。游戏服务器按钮仅在配置了 Console 时出现。参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)。
- 捐赠面板。设置 `DONATION_PANEL_CHANNEL_ID` 后，机器人会在该频道保留一个 "Support the Server!" 帖子：一段简短的感谢说明，解释捐赠是自愿的并帮助服务器持续运行，外加 Ko-fi 链接和 **Donate on Ko-fi** 按钮。和其他面板一样，它会在重启和所有者刷新面板时就地编辑，绝不会重复发布，并需要 `DATABASE_URL`。`DONATION_URL` 可更改链接的页面（仅限 https，默认 https://ko-fi.com/realxkenny）。Pterodactyl egg 包含这两个设置；参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)。
- Import Base 面板。设置 `BASE_IMPORT_PANEL_CHANNEL_ID` 后，成员会看到 **Import Base** 按钮：上传基地下载或基地备份（.json），它会在其绑定的角色中重建为基地备份，可直接用游戏内的基地备份工具放置。这项工作由仪表板完成，方式与其 **Base Backups** 页面完全相同（相同的已学习部件，储物箱以空的状态放置，不复制物品），Discord 和网站共用每位成员每天三次的导入次数。所有回复都是私密的。需要 `DASHBOARD_URL`、`DASHBOARD_API_TOKEN` 和仪表板 2.0.39 或更高版本；Pterodactyl egg 包含此设置。

## [2.0.29] - 2026-12-12

### 变更

- 机器人更新日志无需任何人合并即可在仪表板上线。Dashboard Changelog Sync 工作流仍会在每次发布后打开包含新更新日志的仪表板拉取请求，现在还会等待仪表板的检查，并在所有检查通过且只更改了更新日志及其两个测试时进行 squash 合并。检查失败时拉取请求会保持打开，留给人处理，重新运行工作流会再次接手。在仪表板 2.0.37 下，仪表板会在大约五分钟内提供合并后的更新日志，因此机器人无需等待仪表板发布即可在 Discord 中发布公告。如需改回手动合并，请将仓库变量 `DASHBOARD_CHANGELOG_AUTO_MERGE` 设为 `false`；参见 [guides/changelog-synchronization.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/changelog-synchronization.md)。

## [2.0.28] - 2026-12-12

### 新增

- 公会战记分板。设置了 `DASHBOARD_URL` 和 `DASHBOARD_API_TOKEN` 后，`/leaderboard pvp` 和实时 PvP 帖子现在还会显示来自仪表板的本周公会对战排名：按 PvP 击杀数排名前五的公会及其死亡数、K/D 和各公会的头号战士，三组最大的宿敌（两个公会之间双向的击杀数），以及上周的顶尖公会。每周结果频道（`WEEKLY_RECAP_CHANNEL_ID`）每周会收到一条公会战结果帖。需要仪表板 2.0.36；旧版仪表板只是不显示公会部分。
- Discord 中的玩家银行。`/bank balance` 显示你在仪表板玩家银行中存放的 Solaris、物品和最近的转移，`/bank withdraw solaris` 和 `/bank withdraw item` 会在你离线时把 Solaris 或物品转到你的角色，下次登录即可领取。转移由仪表板按与银行页面相同的规则完成，因此绝不会重复发送。需要 `DASHBOARD_URL`、`DASHBOARD_API_TOKEN` 以及开启了银行的仪表板（仪表板 2.0.36）。回复是私密的。
- 机器人更新日志自动送达仪表板。每次机器人发布后，新的 Dashboard Changelog Sync 工作流会打开一个仪表板拉取请求：把更新日志复制到仪表板的 `docs/changelog/bot.md`（发布公告读取的文件），用仪表板的 Prettier 格式化，并用新的 `scripts/update-dashboard-changelog-tests.mjs` 把仪表板的两个机器人更新日志测试移到新版本。它用仪表板自己的机器人更新日志检查来验证结果，从不合并，并跳过已有同步拉取请求的版本。它需要一个 `DASHBOARD_CHANGELOG_TOKEN` 仓库密钥（为仪表板仓库创建的细粒度令牌，Contents 和 Pull requests 设为读写）；参见 [guides/changelog-synchronization.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/changelog-synchronization.md)。
- 共享的游戏聊天示例。`tests/fixtures/chat-map/` 与仪表板的副本逐字节相同，包含精确的 `chat.map` 消息正文、桥接必须接受或拒绝的消息，以及 Discord 转发行和仪表板从中读回的内容。机器人的编解码器和转发行都以它们为准进行测试；用 `ARRAKIS_DASHBOARD_DIR=../Arrakis-Control-Dashboard npm test -- tests/modules/chat/chatMapContract.test.ts` 比较两个副本。
- Deep Desert 香料提醒。设置 `SPICE_ALERT_ROLE_ID` 后，当 Deep Desert 出现新的 Large 香料田时，机器人会在 `SPICE_ALERT_CHANNEL_ID` 或风暴频道中提及该身份组。它每两分钟检查一次仪表板新的香料数据源（仪表板 2.0.36），每次检查发送一条提醒，从最丰富的分区开始列出每块新香料田的分区，例如 "New Large spice field in the Deep Desert: **D5** (1 Large)"。`SPICE_ALERT_SIZES` 可加入 Medium 或 Small 香料田（默认 `large`）。每条提醒都有用于订阅或退订的 **Spice alerts** 按钮。机器人启动时已存在的香料田从不提醒，从读数中消失不到 30 分钟的香料田也不会再次公告。需要 `DASHBOARD_URL` 和 `DASHBOARD_API_TOKEN`；旧版仪表板会在控制台留下一条警告，提醒保持静默。Pterodactyl egg 包含新设置。
- 服务器重启提醒。设置 `REBOOT_ALERT_ROLE_ID` 后，机器人会在每次每日服务器重启前，在 `REBOOT_ALERT_CHANNEL_ID` 或风暴频道中提及该身份组（默认在美国东部时间凌晨 4:00 前 30 分钟和 5 分钟，遵循夏令时）。周二重启的提醒会说明同时会清空 Deep Desert，好让成员把载具和战利品带出来；每周的 Coriolis 清图保留其风暴提醒。每条提醒都有用于订阅或退订的 **Reboot alerts** 按钮。`REBOOT_ALERT_MINUTES`、`REBOOT_SCHEDULE` 和 `REBOOT_WIPE_DAY` 可更改时间。Pterodactyl egg 包含新设置。
- 从 Discord 还原系统备份。所有者可以运行 `/backup restore-system backup:<archive>`，用 Console 的先预览后应用式还原来还原加密的系统备份。机器人会在私密表单中询问存档的口令，并显示 Console 的预览，预览不会更改任何内容。随后 **Apply restore** 会要求所有者在替换任何内容之前输入存档名称。只有运行预览的所有者可以在 14 分钟内应用，机器人在每一步都会重新检查 Owner 身份组。可选的 `identity` 和 `audit-log` 选项用于回答 Console 关于 Battlegroup 身份和审计日志的问题。口令只在预览打开期间保存在内存中，从不写入日志。每次预览、应用、失败和取消都会发到审计日志频道。还原后游戏服务保持停止状态，请用 `/server start` 启动。机器人的 Console API 密钥需要 `backups:restore-system` 权限；参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)。
- 无需仪表板的维护私信。`/base alerts:Turn on` 会为你订阅基地水量或发电机燃料不足时机器人发送的私信，`/base alerts:Turn off` 则停止。以前只有在过去 30 天内打开过仪表板的玩家才会收到这些私信。仪表板会先检查你的角色是否已绑定，订阅会一直有效，直到你关闭或解除角色绑定。每条维护私信现在都有 **Turn off upkeep DMs** 按钮。单独的 `/base` 仍会显示你的基地。需要仪表板 2.0.36；旧版仪表板会回复此更改暂不可用。
- 面向员工的服务器健康警报。设置 `HEALTH_ALERT_CHANNEL_ID`（以及可选的 `HEALTH_ALERT_ROLE_ID` 用于提及）后，机器人每分钟检查一次 Dune Console，并在服务器未就绪、某个服务宕机、Console 停止响应、CPU 或内存持续偏高、磁盘快满或太久没有备份（错过计划备份）时发帖。默认值：宕机 4 分钟、CPU 或内存 90% 持续 10 分钟、磁盘 90%、26 小时没有备份；每项都是环境设置。每个问题只提及一次，恢复时发送一行 "recovered"，重启绝不会提及两次，每日凌晨 4 点重启后的 20 分钟内暂停检查。Pterodactyl egg 包含新设置；参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)。
- Discord 中的每周 PvP 和游戏时长竞赛。在仪表板 2.0.36 下，`/leaderboard pvp` 和 `/leaderboard playtime` 及其实时排行榜帖子会在总榜上方显示仪表板新的每周竞赛：本周 PvP 击杀最多或游戏时长最长的前三名、每个名次的奖品以及上周的获胜者。这些奖品会发到获胜者在仪表板上的玩家银行，因此状态显示为 "in their bank" 或 "not collected yet"。每周结果帖子（`WEEKLY_RECAP_CHANNEL_ID`）也会公布两项竞赛的获胜者，并提醒他们领取奖品。旧版仪表板只是不显示这些部分。
- Discord 中的市场价格历史。`/market-history item:<name>` 显示某物品在市场上的最低要价在过去五天的变化：当前价格和库存量、五天内的最低价、最高价和涨跌，以及每小时最低价的小图表，并附上在仪表板上规划该物品和设置价格提醒的链接。加上 `grade` 只查看一个品级，加上 `public:true` 则在频道中公开显示回复。价格来自仪表板，它现在每 10 分钟记录一次所有挂单物品，因此即使无人查看的物品也会积累历史。需要 `DASHBOARD_URL`、`DASHBOARD_API_TOKEN` 和仪表板 2.0.36；旧版仪表板会回复价格不可用。
- Discord 中的玩家举报。成员可以通过工单面板中的 **Report a Player**，或右键点击成员 → **Apps** → **Report player**，使用举报表单（谁、发生了什么、时间和地点、证据）举报玩家。员工会在举报上看到两个按钮：**Combat log** 私下显示被举报角色在 Console 中记录的 PvP 击杀、死亡和最近击杀，**Record verdict** 记录一个结果并可附员工备注。举报人在工单中看到结果，完整裁定发送到审计日志频道，在仪表板 2.0.36 下还会写入仪表板的审计日志和被举报成员的历史。记录裁定不会惩罚任何人；处罚仍通过 `/moderation` 进行。新的 `bot_player_reports` 表在启动时创建，无需编号迁移，因此回滚到 2.0.27 仍然可行。参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)。
- Discord 中的悬赏板。在仪表板 2.0.36 下，`/bounty board` 显示开放的悬赏，`/bounty post` 用你玩家银行中的 Solaris 悬赏另一名玩家（在有人于 PvP 中击杀对方之前一直冻结在你的银行中，7 天后退还），`/bounty cancel` 撤下你的一个悬赏，`/bounty collect` 把你凭 PvP 击杀记录赢得的所有悬赏支付到你的银行。规则由仪表板维护：你不能领取自己的悬赏，目标所在公会的任何人都不能领取针对他的悬赏，每位猎人每天对同一名玩家只能领取一次击杀。悬赏发布者会在悬赏被领取、过期或被撤下时收到用其语言写的私信。回复是私密的。
- 从语音频道记录活动出勤。在仪表板 2.0.36 下，员工可以在所有人都在活动语音频道时运行 `/server event-attendance`（或选择频道，并可选填活动 ID）。机器人把频道中的人员发送给仪表板，仪表板会再次确认该员工是仪表板员工，并把每位已报名的成员标记为出席，这样管理员就可以在 **Admin → Events** 中把活动的出勤奖励发到他们的玩家银行。回复是私密的，只显示人数。奖励已发放的成员会收到用其语言写的相关私信。
- 成就奖励 Solaris。成员解锁 King of Spam、Voice of the Sietch 或 Path of the Kwisatz 成就时，机器人现在会通知仪表板（2.0.36 或更高版本），由仪表板把奖励一次性发到成员的玩家银行，成就公告也会显示金额。铜、银、金分别发放仪表板的奖励等级 1 至 3（默认 10,000、50,000 和 250,000 Solaris，可在仪表板的 **Achievement Rewards** 中设置）。如果银行关闭，奖励会在仪表板新的 Achievements 页面上等待。在此更新之前解锁的成就会在成员下次解锁其他成就时上报并发放。旧版仪表板会被静默跳过。

### 变更

- 转发的游戏聊天中的玩家头像会被重复使用。以前 120 个头像中的每一个都永久属于一名玩家，因此当 120 名玩家发言后，每个新玩家都只能得到普通的默认头像。机器人现在会记住每位玩家最后一次在游戏聊天中发言的时间。空闲头像仍会优先分配；全部用完后，新玩家会得到沉默最久的那位玩家的头像，前提是对方已 30 天没有发言。如果那位玩家回来，会以同样方式获得新头像。两名玩家仍然不会共用一个头像，活跃玩家会保留自己的头像。现有的头像持有者在更新时被视为刚出现过，因此前 30 天内没有人会失去头像。新列在启动时添加，无需编号迁移，因此回滚到 2.0.27 仍然可行。
- 共享的机器人 API 示例与仪表板的副本核对。Updater Sync 工作流现在除共享更新器外，还会把 `tests/fixtures/bot-api/` 与仪表板的 `tests/fixtures/bot-api/` 逐文件比较：每天运行，也会在修改任一文件夹的 `main` 推送和涉及它们的拉取请求上运行，副本不同时失败。以前只有在设置 `ARRAKIS_DASHBOARD_DIR` 并手动运行契约测试时才会比较两个副本。只要有一个打开的仪表板拉取请求带有相同副本，拉取请求就会通过。`npm run updater:sync:check` 可在本地运行相同的检查（添加 `-- <dashboard-checkout>` 与检出副本比较）。

### 修复

- 带冒号的 Discord 名称会作为一个整体转发到游戏聊天。显示名称包含 `: ` 的成员（例如 `Shai: Hulud`）发送的 Discord 消息以前会写成 `[Discord] Shai: Hulud: message`，因此玩家和仪表板的实时聊天会把名称读作 `Shai`，其余部分当作消息的一部分。现在冒号后面不再写空格（`[Discord] Shai:Hulud: message`），名称中的换行或其他控制字符会变成空格。不含冒号的名称和消息正文保持不变。

## [2.0.27] - 2026-12-12

### 新增

- 共享更新器与仪表板的副本核对。新的 Updater Sync 工作流会把 `scripts/updater/` 与仪表板的 `scripts/deployment/updater/` 逐文件比较：每天运行，也会在修改它的 `main` 推送和涉及它的拉取请求上运行，两者不同时失败。只要有一个打开的仪表板拉取请求带有相同副本，拉取请求就会通过，因此可以在两个仓库中同时进行更改。在本地用 `npm run updater:sync:check` 运行（或用 `npm run updater:sync:check -- <dashboard-worktree>` 与检出副本比较）。

### 变更

- 仪表板指南链接在仪表板首页地址打开门户。操作指南论坛中的 _Your profile and character_ 和 _Dashboard tour_ 指南现在链接到仪表板根路径上的门户，而不是 `/portal`，因为仪表板 2.0.33 只会把 `/portal` 重定向到根路径。指南帖子会在下次启动时就地编辑。旧版仪表板仍会响应根地址。

## [2.0.26] - 2026-12-11

### 新增

- 与仪表板核对员工身份组。设置了 `DASHBOARD_URL` 和 `DASHBOARD_API_TOKEN` 后，机器人会在启动时读取一次仪表板的员工等级，并为每个无法访问仪表板的员工身份组记录一条警告，指出应把它添加到哪个仪表板设置（`OWNER_DISCORD_ROLE_IDS`、`ADMINISTRATOR_DISCORD_ROLE_IDS` 或 `MODERATOR_DISCORD_ROLE_IDS`）。它从不阻止启动，也不更改身份组。试用员工不在检查范围内。需要仪表板 2.0.29；旧版仪表板会静默跳过检查。
- 员工身份组指南。`guides/staff-roles.md` 说明机器人的六个员工身份组如何对应仪表板的三个等级，并附有两个 `.env` 文件的示例。

### 变更

- Dune 补丁说明现在会发布所有过往更新。每次启动一分钟后，机器人会读取 Funcom 的全部补丁说明历史，并从最旧的开始，每五秒一个帖子，发布频道中尚未有的每个更新，包括 2.0.25 首次启动时标记为已读的旧更新。机器人之前发布的较新帖子会在旧帖之后重新发布（并删除原帖），使频道按从旧到新的顺序阅读，除非成员在其中发言或回应过。不会重复发布，被版主删除的帖子也不会再次发布。`PATCH_NOTES_BACKFILL=off` 保留旧行为（首次启动只发最新的，之后发新更新）。
- 更清晰的实时玩家列表。摘要现在把在线玩家、离线玩家和服务器的玩家名额分别显示为独立数字，因此 "47 offline" 旁边的 "3 of 60 online" 不会再看起来像总数出错。在 Offline 下，最近下线的 10 个角色带着实时的"最后在线"时间排在前面，然后是按名称排序的其他所有人。时间在 Console 报告下线时间时取自 Console，否则取自机器人看到角色离开的时间（保存在内存中，因此重启后从空开始）。现有帖子会在更新后重绘一次。
- 活动日志显示人们做了什么。由本机器人（面板更新、风暴倒计时改名、它开的帖子）或任何其他机器人账号产生的 Discord 审计日志条目不再转发到活动日志频道；以前只跳过机器人的风暴倒计时改名。机器人和 webhook 消息的编辑和删除仍会存档，但不再发布，批量删除日志只列出成员消息。
- 更好的 egg 变量。机器人按真或假读取的开关现在在面板中是 true/false 开关（Pelican 显示为切换按钮），整数设置只接受机器人可接受范围内的整数，大多数原本只写着 "see .env.example" 的设置现在附有那里写在旁边的说明。机器人已接受的所有小写值（例如在机器人读取的地方的 on、off、yes、no、1 和 0）仍然有效，因此现有值照常工作；像 TRUE 这样的大写值现在必须写成小写。

### 修复

- 更新 egg 不再失败。`AUTO_UPDATE_WINDOW_UTC` 的规则在其正则表达式中包含一个 `|`，面板会把它拆分成一条损坏的规则，导致 egg 导入（以及保存服务器的启动变量）出错。该规则现在无需 `|` 即可接受相同的 HH:MM-HH:MM 时间窗口。
- 实时玩家列表不再把机器人自己的角色列为玩家。`PLAYER_LIST_HIDDEN_PLAYERS`（可选，以逗号分隔的角色名称或 ID）可以从列表和计数中隐藏其他角色，例如测试账号。
- 当 Console 对验证码的回复不明确（例如空回复或非 JSON 回复）时，玩家绑定不再显示 "Your Dune character has been linked."。现在只有 Console 明确返回成功时才会绑定角色、授予 `LINKED_PLAYER_ROLE_ID` 身份组并写入审计条目；其他情况都会告诉成员代码未被接受。超过 Discord 32 字符昵称上限的角色名称不再导致昵称更新失败，`LINKED_PLAYER_ROLE_ID` 现在也会像其他身份组设置一样被检查。

## [2.0.25] - 2026-12-11

### 新增

- 实时玩家列表。设置 `PLAYER_LIST_CHANNEL_ID` 后，机器人会在那里保留一个帖子，按角色名显示服务器名额中有多少玩家在线，以及当前谁在线、谁离线。它每 2 分钟检查一次游戏服务器（`PLAYER_LIST_REFRESH_MINUTES`），只有在有人上线或下线时才编辑帖子；帖子会注明最后一次变化的时间。在线和离线信息来自 Console 的玩家目录，因此"离线"指服务器知道的其他所有角色。该帖子带有 Translate 按钮，并像其他实时帖子一样需要 `DATABASE_URL`。
- 频道名称中的在线人数。设置 `PLAYER_COUNT_CHANNEL_ID`（锁定的语音频道很合适）后，机器人会用服务器的语言把它改名为服务器名额中的在线玩家数，例如 "🟢 Players online: 12/60"。`SERVER_MAX_PLAYERS` 设置名额（默认 60），`PLAYER_COUNT_CHANNEL_NAME` 可用 `{online}` 和 `{max}` 设置你自己的名称。Discord 只允许机器人每 10 分钟给一个频道改名两次，因此名称只在人数变化时更改，且最多每 5 分钟一次。**请在该频道上给机器人管理频道权限。**
- 统计计数器频道。设置 `STAT_COUNTERS`（例如 `time,status,players,members,goal,online,messages`）后，机器人会在服务器顶部创建一个 "📊 Server stats" 分类，每个计数器对应一个锁定的语音频道，频道名称显示实时数字：UTC 时间（或 `STAT_COUNTERS_TIME_ZONE`）、游戏服务器是否在线、服务器名额中的在线玩家、Discord 成员数、距目标还差多少成员（`STAT_COUNTERS_MEMBER_GOAL`，或下一个整数）、在线的 Discord 成员、过去 7 天的成员消息数以及服务器助力数。成员可以看到但无法加入。名称跟随服务器的语言，每 5 分钟检查一次（`STAT_COUNTERS_REFRESH_MINUTES`）；每个频道只在数字变化时改名，且最多每 5 分钟一次，符合 Discord 每 10 分钟两次改名的限制。用 `STAT_COUNTERS_CATEGORY_ID` 可放到你自己的分类中。需要 `DATABASE_URL`。**请给机器人管理频道权限。**
- Discord 中的 Dune 补丁说明。设置 `DUNE_UPDATES_CHANNEL_ID` 后，机器人会从 Dune: Awakening 官方网站读取 Funcom 的补丁说明，并把每个新更新的完整说明发布到以该更新命名的独立帖子中：在论坛频道中是论坛帖（与指南论坛一样，带 **Patch notes** 或 **Test client** 标签），在文字或公告频道中是下方带帖子的消息。它每 30 分钟检查一次（`PATCH_NOTES_CHECK_MINUTES`），每个更新只发布一次（即使经过重启），一开始只发布最新的说明以免刷屏，并在 Funcom 为说明追加热修复时就地编辑帖子，附一行简短说明指出新增了什么。除非设置 `PATCH_NOTES_TEST_CLIENT=off`，否则也包含 Public Test Client 的说明。需要 `DATABASE_URL`。

### 修复

- 在 Pterodactyl 2.0 上更新 egg。更新器不再在 Pterodactyl 2.0 面板上尝试 Pelican 的 egg 导入，那会返回 `405` 并在每次启动时记录 "Panel: the egg update failed"。现在当 `PTERODACTYL_CLIENT_KEY` 属于根管理员时（或使用 `PTERODACTYL_ADMIN_USER` 和 `PTERODACTYL_ADMIN_PASSWORD`），它会通过 Pterodactyl 2.0 的 Admin API 更新 egg，否则每个版本提示一次如何手动导入 egg。

## [2.0.24] - 2026-12-08

### 新增

- 维护不足私信。仪表板现在会每隔约 30 分钟自动检查每位成员的基地，当某个基地的水量或发电机剩余运行时间降到成员的提醒线（10% 水量和 24 小时发电机时间，除非在仪表板的 Upkeep 页面改过）时，机器人会发一条私信，说明哪个基地需要水或燃料，发电机的话还会说明预计何时耗尽。情况变得危急时（水已用完或发电机只剩约 2 小时）会再发一条；在基地补充之前不会重复。成员可以在 Upkeep 页面关闭这些私信。私信使用成员的语言，与仪表板的其他提醒一样需要 `DASHBOARD_URL` 和 `DASHBOARD_API_TOKEN`。
- 服务器信息面板跟随服务器的真实设置。设置 `DASHBOARD_URL` 和 `DASHBOARD_API_TOKEN` 后，机器人会在启动时以及每 5 分钟从仪表板读取服务器的实时设置（与仪表板 Server config 页面相同的读数，来自 RedBlink Console）。服务器报告的每项客户端设置（如领地分段、耐久度、用水量、背包大小或 `Vehicle.MaxVehiclesPerPlayer`）会替换面板 `Game.ini` 和 `Engine.ini` 步骤以及 `crimson-skies-config.ps1` 中的对应行，服务器未报告的设置（兰兹拉德表格、Base Backup Tool 地图列表、可选的快速建造）保持不变。"Server settings at a glance" 现在根据这些设置和服务器的 PvP 模式生成，而不是手写，并列出最多 15 项与游戏默认值不同的其他服务器设置（沙虫、采集、制作等），其余的用一行指向仪表板的 Server config 页面。只有当面板显示的内容变化时才会编辑它（会注明上次更新时间），玩家设置变化时仍会发布 "Player settings updated" 通知。如果无法连接仪表板，信息面板保持原样；没有仪表板设置时，它会像以前一样显示写在机器人里的设置。
- 员工仪表板上的机器人数据。设置 `DASHBOARD_URL` 和 `DASHBOARD_API_TOKEN` 后，机器人每 5 分钟向仪表板发送一些数字：Discord 成员数（及在线人数）、未关闭和未认领的工单、每天及按类别新开的工单、关闭工单的中位时间、建议、进行中的抽奖及其参与数、蜜罐捕获数、等待处理的员工申请、待发送的提醒、有等级的成员、每天归档和删除的消息数以及私人语音房间。只发送数字，绝不发送名字、ID、频道或消息内容。版主在版主仪表板上看到工单和安全数据，管理员在管理仪表板上看到社区数据。早于 2.0.24 的仪表板在记录一行日志后不再发送。
- `/base` 一眼看清你的基地：每个基地的水位、预计何时用完水（在仪表板看到足够的用水数据后）以及发电机燃料何时耗尽，需要照料的基地排在前面并标记 ⚠️。它对你绑定的角色使用与仪表板 Upkeep 页面相同的读数，除非设置 `public`，否则私下回复。需要 `DASHBOARD_URL` 和 `DASHBOARD_API_TOKEN`。
- 市场价格提醒私信。仪表板 Market planner 关注列表上的价格提醒现在以 Discord 私信发给你：仪表板每隔约 10 分钟检查每个关注物品的最低挂单价，当价格跌到你的低价提醒或涨到你的高价提醒时，机器人会私信你物品、价格和你的提醒。每次越过只发一条私信（下次之前价格必须先回到你的区间内），关注的冷却时间依然有效。可在 Market planner 中关闭。私信使用成员的语言，与仪表板的其他提醒一样需要 `DASHBOARD_URL` 和 `DASHBOARD_API_TOKEN`。
- 在 Discord 报名社区活动。仪表板社区活动的帖子现在有 **Join**、**Leave** 和 **My status** 按钮，机器人会用成员的 Discord 语言私下回复每次点击：是否参加或在候补名单上（以及排第几），何时开始，有多少人参加，以及用于加入日历的 **Google Calendar** 和 **Apple / Outlook (.ics)** 按钮。点击 Join 占用的名额与在仪表板上报名相同，帖子里的参加人数会在一分钟内更新。开始前的提醒私信现在有一个 **I can't make it** 按钮，可将名额让给候补名单上的下一位成员。需要仪表板 2.0.24 和 `DASHBOARD_URL` + `DASHBOARD_API_TOKEN`。
- 用每位成员的语言发私信。提醒、维护不足和市场提醒私信、工单关闭说明、员工申请回复、蜜罐通知和音乐私信现在都使用成员的语言：在仪表板上选择的语言，否则是上次与机器人互动时使用的 Discord 语言，再否则是服务器语言。机器人在新表 `bot_member_locales` 中记住每位成员的语言，该表在启动时自动创建。`BOT_TRANSLATIONS=false` 仍会让一切保持英文。公开面板保持英文并带有 Translate 按钮。
- 仪表板成员历史中的 Discord 管理记录。机器人现在会把 Discord 审核日志中的每次封禁、解封、踢出、禁言、解除禁言和 AutoMod 拦截发送到仪表板，无论是谁执行的（机器人命令、Discord 自带菜单或 AutoMod），这样员工可以在仪表板 Members 页面的成员历史中看到它们。只发送操作、成员、执行者、原因和时间。需要 `DASHBOARD_URL` 和 `DASHBOARD_API_TOKEN`；早于 2.0.24 的仪表板在记录一行日志后不再发送。**请给机器人 View Audit Log 权限**（缺少时启动会记录警告）；机器人现在还会向 Discord 请求 Guild Moderation 网关 intent，无需在 Developer Portal 中打开任何开关。

### 修复

- 在抽奖上按 **Enter** 可能还会触发 "This control is no longer available" 回复；抽奖按钮现在会被识别为当前有效的控件。

## [2.0.23] - 2026-12-08

### 新增

- 可选的快速建造。服务器信息面板新增“Optional • Fast build”区块,其中的三行设置能让建造和填充快很多(`m_DefaultBuildAndFillTimeInSeconds`、`m_BuildAndFillStartThresholdTimerInSeconds`、`m_BuildableBuildAndFillHoldTimes`)。一键脚本 `crimson-skies-config.ps1` 现在会询问“Do you want fast build? (y/n)”,只有你回答是时才会添加它们。
- 玩家会收到新设置的通知。每当服务器信息面板中的玩家设置发生变化,机器人都会在服务器信息频道发布一条“Player settings updated”通知,准确列出改动内容(新增、修改和删除的行,例如 `Vehicle.MaxVehiclesPerPlayer`:`50` → `100`)以及更新方法:在面板中编辑 `Game.ini`/`Engine.ini`,或重新运行 `crimson-skies-config.ps1`。只保留最新的一条通知;发布新通知时会删除旧的。2.0.23 首次启动时会为本版本的改动发布一条通知。
- 向服务状态报到。设置了 `DASHBOARD_URL` 和 `DASHBOARD_API_TOKEN` 后,机器人每分钟向仪表板报到一次,这样仪表板新的 Service status 页面就能显示机器人是否已连接 Discord(及其延迟)、它的数据库是否有响应、Discord 聊天桥是否已连接游戏的 RabbitMQ,以及音乐播放器是否有音乐服务器。只发送状态标志和数字。报到失败只会记录一次日志,直到恢复正常。
- 科里奥利风暴阶段。风暴面板和 `/storm` 现在按游戏的实际流程显示风暴:6 小时的 Communinet 预警、约 9 小时的形成期、约 1 小时的高峰,然后是深漠的清除与重置,每个阶段都有自己的时间,并标出当前阶段。面板还会说明风暴会清除什么(深漠中的建筑、载具、容器和战利品;香料田、资源点和兴趣点会移动)以及什么是安全的(角色、技能、哈加盆地的基地以及存放在深漠以外的一切),并在清除后的几个小时内显示“Deep Desert reset: new layout”。
- 没有控制台时的风暴时间。当控制台没有报告科里奥利周期或无法连接时,风暴面板、`/storm`、提醒、倒计时频道和 AI 回答会改用每周重置时间表(新增 `STORM_FALLBACK_SCHEDULE`,默认 `tue 10:00` UTC,适用于官方北美服务器;欧洲为 `tue 05:00`;`off` 表示关闭)。

### 变更

- 风暴以深漠清除时间为准计算。控制台的科里奥利时间是深漠重置的时间;风暴现在会在此之前约 10 小时开始形成,而不再显示为一个 24 小时的时间窗。风暴提醒会在形成期之前发出,并说明深漠何时被清除;风暴期间倒计时频道显示“Storm now, wipe in 5h”;AI 关于风暴的回答和科里奥利资料(`/dune`)涵盖各个阶段、官方重置时间以及会被清除的内容。
- AI 会自己回答游戏问题,不再让玩家去查 wiki。在游戏聊天中被问到“when was Chapter 2 for Dune: Awakening released?”时,它现在会回答 2025 年 9 月 11 日(随 1.2 更新一起推出)。以前游戏 wiki 搜索会发送整个问题(“Chapter 2 Dune Awakening released”),wiki 什么也找不到;现在会去掉游戏名和“released”并用带编号的名称(“Chapter 2”)重试,并且 AI 被告知绝不要让人去看 wiki 或让人自己搜索。
- 可用于回答的内容多得多。机器人现在内置整个 Dune: Awakening wiki 的快照(awakening.wiki 上每篇文章的开头部分,远超 1,500 页:地点、物品、武器、载具、NPC、合同、旅程和更新),即使在线 wiki 很慢或宕机也能使用;对于补丁和更新相关的问题,它会读取游戏在 Steam 上的官方新闻(补丁说明、热修复、更新公告);它内置的游戏资料现在也知道游戏和每次更新的发布时间:发售(Head Start 2025 年 6 月 5 日,正式发售 2025 年 6 月 10 日)、第 1 至 3 章、1.4 更新(自建服务器)、1.5 更新(主机版发售和单人模式)、1.6 更新 Blood and Ice(Polar Sink,2026 年 12 月 1 日)、角色转移以及每个 DLC 包。快照页面只在有人询问机器人时才会用到,绝不会主动回答。
- 服务器信息面板中的新客户端设置。`Game.ini` 现在还包括 Base Backup Tool 的地图限制(含 Polar Sink,`PolarCap_1`)以及 DuneGameMode 部分(耐久损耗减半、用水减半、风暴中用水加倍),与领地、背包和 Landsraad 设置并列。
- `Engine.ini` 步骤回来了:`[ConsoleVariables]` 加上 `Vehicle.MaxVehiclesPerPlayer=100`,玩家最多可拥有 100 辆载具。一键脚本会设置它(替换任何旧值)而不是删除它,“Server settings at a glance”会列出载具上限、生存设置和可选的快速建造。

## [2.0.22] - 2026-12-07

### 新增

- `/profile` 从游戏服务器显示更多角色信息：每条专精路线的等级和你拥有的基石数量、与其他生命状态并列的冻伤层数，以及新的 **Collection** 部分，显示你的研究进度、已解锁的外观数量，以及有多少载具处于载具备份或已存放待取回。需要 2026 年 12 月及以后的 RedBlink 控制台（v1.4.75 或更新）；旧版控制台不提供的内容不会显示。

### 修复

- 翻译后的回复不再把一行的后半部分留成英文：用“ · ”连接多个部分的行（例如 `/profile` 的活动行）现在会逐部分翻译。

## [2.0.21] - 2026-12-07

### 变更

- 指南侦察员发布的每篇指南现在都是完整撰写的指南，和机器人自己的指南一样：使用 `##` 小节、编号步骤、列表以及**加粗**的名称和数字，而不是页面标题列表加一个“阅读完整指南”链接。AI 模型（`CHATBOT_AI`）每次写几个小节，因此长页面也能完整覆盖，并且只有每个部分都写成功时才会发布指南（失败三次的页面会被跳过）。没有 AI 模型或设置了 `GUIDE_SCOUT_AI=off` 时，侦察员不再发布只有链接的摘要；新指南会等到 AI 能写时再发布。CPU 占用与 2.0.20 相同：每次检查写一篇，首次检查在启动 20 分钟后。
- 17 篇新撰写的指南覆盖了侦察员找到的每篇 Method 指南，游戏指南总数达到 74 篇：Testing Stations 136（火焰）、195（毒素）、24（黑暗）、89（辐射）、152（电击）和 The Old Quarry 的最佳配装，全部五个职业的职业指南，主线第 2 幕（A Sign From Above、Water Fat、The Jackal、Searching for Answers）以及将谜题答案作为剧透的 The Great Convention 第 3、4、5 幕，Lost Harvest DLC 的每个任务，Arrakeen 和 Harko Village 社交中心的合约，每个 Landsraad 击杀任务的刷取地点，Gun Parts、Blade Parts 和 Sinkcharts 交付任务，The Old Quarry 武器和护甲排名，以及最佳独特载具部件。角色创建、快速旅行（现附世界地图）和 Trials of Aql 指南也得到了扩充。
- 侦察员在 2.0.19 和 2.0.20 中发布的仅含链接的帖子会在下次启动时被替换。页面现已被撰写指南覆盖的帖子会原地变成该指南（同一帖子、同一论坛），如果该指南在另一个论坛则会被删除；已结束活动的帖子（Scourge 活动、CHOAM 打捞权）会被删除；其他所有仅含链接的帖子会进入队列，由 AI 原地重写。删除需要指南论坛中的“管理子区”权限；没有该权限时，机器人会记录日志并在下次启动时重试。

## [2.0.20] - 2026-12-06

### 新增

- 面向成员的使用指南。将 `HOW_TO_CHANNEL_ID` 设置为一个论坛频道，机器人就会发布 19 篇介绍如何使用机器人和仪表板的指南，带有 **How-to** 标签，并像游戏指南一样保持更新：从这里开始（机器人拥有管理子区权限时置顶）、用 Link Account 按钮绑定游戏角色、登录仪表板、你的资料、排行榜和每周奖励、转移 Solaris 与赌场、实时地图、实时聊天与游戏内 AI、和机器人对话、提醒与风暴警报、抽奖、降临节日历与赛季、扑克、等级、语音房间与音乐、工单、建议与路线图、语言与翻译、仪表板导览，以及所有成员命令速查表。指向仪表板页面的链接使用 `DASHBOARD_URL`，绑定、工单、身份组等频道通过你已有的频道设置来提及，因此指南会指向你自己的服务器；未设置的内容显示为普通文字。指南侦察员从不在这个论坛发帖。
- 每次更新都会让机器人的 Pterodactyl egg 保持最新。设置 `PTERODACTYL_URL` 和应用 API 密钥（`PTERODACTYL_APPLICATION_KEY`）后，每个新版本不仅会更新服务器的启动命令和 Docker 镜像，也会更新 egg 本身：新设置会带着默认值出现在 Startup 标签页，改动过的说明、默认值和规则会刷新，已不存在的设置会被移除，安装脚本和镜像也随版本更新。egg 的说明会显示它对应的版本，你已经设置的值永远不会被改动。在 Pelican 面板上由 API 直接完成（给密钥 Eggs 读写权限）。Pterodactyl 的 API 无法编辑 egg，所以在那里更新会以 `PTERODACTYL_ADMIN_USER` 和 `PTERODACTYL_ADMIN_PASSWORD` 登录面板管理后台（如果账号开启了双重验证，还需要验证器密钥 `PTERODACTYL_ADMIN_TOTP_SECRET`），在 Nests 中导入新 egg，检查结果后退出登录。为此面板的 reCAPTCHA 必须关闭。没有管理员登录时，新 egg 会保存为 `.arrakis/pterodactyl-egg.json`，控制台每个版本提示一次有哪些不同。只会改动机器人自己的 egg，登录失败最早 6 小时后才会重试，`PTERODACTYL_EGG_SYNC=false` 则完全不动 egg。在 Pterodactyl 上，请手动导入一次 2.0.20 的 egg，让新的管理员设置出现；之后每次更新都会自动完成（从下次服务器重启开始）。
- 加工冰排行榜。`/leaderboard ice` 按加工冰（随身携带加上所拥有基地中储存的）为玩家排名，并在每行显示明细。设置 `LEADERBOARD_ICE_CHANNEL_ID` 后，机器人还会在该频道维护一条实时帖子。游戏版本没有加工冰的服务器会看到一条简短提示，而不是空的排行榜。
- 顶级基地建造者排行榜。`/leaderboard builders` 按所拥有基地中的建筑构件数、其次按已放置物件（机器、储存、家具）为玩家排名，并显示每人拥有的基地数量。基地只计入其所有者，从不计入共同所有者。设置 `LEADERBOARD_BUILDERS_CHANNEL_ID` 可获得实时帖子。
- `/factions` 用一条横条显示有多少玩家属于 Atreides、Harkonnen 或中立：左边绿色是 Atreides，中间白色是中立，右边红色是 Harkonnen，并显示各自的人数和占比。数据来自仪表盘（需要 `DASHBOARD_URL` 和 `DASHBOARD_API_TOKEN`），每个角色按阵营声望更高的家族计数；没有声望或两边相同则算中立。`private:true` 只对你显示。

### 变更

- 游戏聊天频道会被清理。每个桥接频道执行一次，机器人会删除自己在 2.0.19 之前发出的旧式转发消息（`**[Hagga Basin] Keane:** text`），让频道只显示带玩家名字和头像的新样式。成员的消息、新的 Webhook 消息和机器人的其他帖子都不会动。需要 PostgreSQL 来记住某个频道已经清理完毕；清理在启动后于后台进行，并在日志中记录删除了多少行。在该频道给机器人“管理消息”权限会快很多。`CHAT_BRIDGE_CLEANUP=off` 可跳过。
- 蜜罐现在的工作方式和知名的蜜罐机器人一样。默认会**踢出**在陷阱频道发言的人（软封禁：封禁后立即解封），这样 Discord 也会删除此人最近一小时在所有频道发的内容，等账号安全后还能重新加入。`HONEYPOT_ACTION` 现在可选 `softban`（默认，也可写 `kick`）、`ban`、`timeout` 或 `log`；`HONEYPOT_DELETE_MINUTES` 设置删除多久以内的消息（默认 60，最多 7 天，0 表示保留）。动手前，机器人会私信告诉成员他被抓到了，以及如何保护被盗的账号（`HONEYPOT_DM`，默认开启；`HONEYPOT_REINVITE_URL` 会在踢出私信中加入重新加入的链接）。`HONEYPOT_TIMEOUT_FIRST=true` 会先禁言一小时，重新加入后依然有效；`HONEYPOT_FORWARD_MESSAGE=true` 会把他发的内容转发到日志频道。在陷阱里使用其他机器人斜杠命令的成员也会被抓到。
- 蜜罐警告更简短了：一行说明在这里发言的后果，以及一个计数按钮（**Kicks: 12**、**Bans: 3**…），每抓到一次就更新，仍可打开完整状态。日志条目会列出成员（不会提醒对方）、账号创建时间和加入时间，以及哪些操作失败。封禁会附带一个 **Unban** 按钮，一天内有效，供拥有“封禁成员”权限的管理团队使用。管理团队和服主在陷阱中发言会被记录而不是忽略，并收到成员私信的预览。
- egg 的每个设置现在都可以在服务器的 Startup 标签页中查看和编辑，包括以前只有面板管理员能看到的令牌、密码和密钥，这样你就能在面板里管理机器人的全部配置。任何有该服务器 Startup 权限的人都能读取它们，所以只把这个权限给你愿意托付机器人凭据的人。
- 每个 Discord 排行榜都显示所有人。实时排行榜帖子在超过十名玩家时会有“上一页”“下一页”“最后一页”按钮；点击会在该页打开完整排行榜的个人私密副本，因此翻页不会让其他人看到的共享帖子变动。在 `/leaderboard` 回复上，现在任何人都可以点页码按钮：执行命令的成员会在原处翻页，其他人会收到私密副本，即使回复的控件已过期。

### 修复

- 转发的游戏聊天中的玩家头像不再悄无声息地失效。启动时，机器人会检查控制面板是否提供头像（`<DASHBOARD_URL>/api/assets/chat-avatars/001.png`），并在日志中写出“Player icons are on”或无法加载的确切原因：404（控制面板早于 2.0.19 或 `DASHBOARD_URL` 错误）、重定向、被控制面板前面的服务（如 Cloudflare）拦截，或无法连接。它也会说明因缺少 `DASHBOARD_URL`、PostgreSQL 或 Webhook 而关闭头像的情况，并在 PostgreSQL 无法保存玩家头像时发出警告。
- 机器人不再一直卡在 CPU 上限。2.0.19 的指南侦察会在每次启动后和每次检查时让 AI 模型（`CHATBOT_AI`）写最多 3 篇长指南，每篇最多占满 CPU 10 分钟；而且即使服务器只限 2 个核心（Pterodactyl 的“CPU 上限 200%”），模型也会使用 8 个 CPU 线程，多出的线程只会互相等待，让 CPU 一直顶在上限。现在模型的线程数跟随服务器的 CPU 上限（`CHATBOT_AI_THREADS=auto`，新的默认值：比服务器可用核心数少一个，最多 8 个；更大的数字会降到上限），AI 每次检查只写一篇指南，任务也更短（最多 5 分钟），第一次检查在启动 20 分钟后进行，已写好但未能发布的指南会在下次发布，而不是重新写。`GUIDE_SCOUT_AI=off` 保留侦察，但发布带链接的摘要，而不是 AI 写的内容。

## [2.0.19] - 2026-12-06

### 新增

- 满是 Dune: Awakening 攻略的攻略论坛。将 `GUIDES_CHANNEL_ID`、`GAME_TIPS_CHANNEL_ID`、`BUILDS_CHANNEL_ID`、`CRAFTING_CHANNEL_ID` 和 `RESOURCES_CHANNEL_ID` 设为你的论坛频道，机器人就会发布 57 篇完整攻略，适用于游戏 1.6.0 版本，每篇一个论坛帖子：guides 中有阿克尔试炼、Polar Sink 剧情、测试站、每位职业导师的任务线、深沙漠生存与路线、兰兹拉德议会和 Lasgun；game-tips 中有生存、沙虫、风暴、阵营、税收、PvP 和寒冷；builds 中有角色构筑、专精和基地建造；crafting 中有增强、最好的武器、护甲和工具以及每种载具；resources 中有水、香料、每种矿石、Polar Sink 材料和每种制作部件的获取地点。帖子包含步骤、地点和数据，带有标签，攻略更新时会原地编辑。被删除的帖子不会再次发布。
- 机器人会持续寻找新攻略。每 6 小时（`GUIDE_SCOUT_HOURS`）它会在网上查找尚未发布的 Dune: Awakening 攻略，并在合适的论坛发布最多 3 篇（`GUIDE_SCOUT_POSTS_PER_RUN`），带 **New** 标签。开启机器人的 AI（`CHATBOT_AI`）时，每篇都是机器人用自己的话写成的完整攻略；未开启时，则是攻略内容摘要加链接。`GUIDE_SCOUT=off` 可关闭此功能。攻略帖会在末尾用一小行注明参考的网站；`GUIDE_SOURCES=off` 可隐藏这一行。
- 翻译任意消息。右键（或长按）一条消息 → **应用** → **Translate**，即可看到它以你的 Discord 语言显示的私密副本。该选项也以你的语言命名（Übersetzen、Traduire、Traducir…）。机器人自己的帖子会立即从其目录翻译；成员的消息使用机器人的 AI 模型（`CHATBOT_AI`）。当 AI 关闭或繁忙时，你会收到一条简短说明和 **Open in Google Translate** 链接。翻译不会提及任何人。
- Discord AutoMod 规则。设置 `AUTOMOD_RULES=on`，机器人会在你的服务器中创建并维护 AutoMod 规则：Discord 的辱骂和色情内容词表、垃圾信息检测、带防突袭保护的提及刷屏（`AUTOMOD_MENTION_LIMIT`，默认 6）、指向其他服务器的邀请链接（`AUTOMOD_BLOCK_INVITES`，你自己的邀请仍然允许，`AUTOMOD_INVITE_ALLOW` 可添加更多）以及你自己的 `AUTOMOD_BLOCKED_WORDS`。`AUTOMOD_ALERT_CHANNEL_ID` 会把 Discord 的警报发送到管理频道，管理员身份组（或 `AUTOMOD_EXEMPT_ROLE_IDS`）不受限制。管理员手动创建的规则永远不会被改动；`AUTOMOD_RULES=remove` 会删除机器人的规则。需要“管理服务器”权限。
- 一键应用服务器设置。服务器信息面板中有一个 `crimson-skies-config.ps1` 文件：关闭游戏，右键点击它并选择 **使用 PowerShell 运行**。它会备份 `Game.ini` 和 `Engine.ini`（在旁边保存为 `.bak` 文件），把服务器的各个部分写入 `Game.ini`（替换旧副本），删除旧版面板要求添加的行，并从 `Engine.ini` 中删除 `Vehicle.MaxVehiclesPerPlayer`。它与面板显示的设置来自同一来源，因此两者始终一致。

### 变更

- 游戏内聊天在 Discord 中看起来就像真正的对话。现在每一行都显示在玩家自己的名字和发言地点下，例如 **Keane · Hagga Basin** 或 **Keane · Proximity**，并带有玩家专属的 Dune 图标，而不是机器人在每行前加上的粗体 `[Hagga Basin] Keane:` 前缀。同一玩家连续发送的行会像普通 Discord 消息一样分组。机器人为每个桥接频道使用一个 Webhook，因此请在那里授予它 **管理 Webhook** 权限；没有该权限或设置了 `CHAT_BRIDGE_WEBHOOKS=off` 时，机器人会以 ``**Keane** `Hagga Basin` text`` 的形式发布。每位玩家在第一次于游戏聊天中发言时，会随机获得 120 个原创 Dune 图标之一（沙虫、晶牙匕、扑翼机、双月、重击器、香料喷发等，共六种配色）。机器人会记住它，所以图标不会改变，也不会有两名玩家共用同一个。图标由仪表板（`DASHBOARD_URL`）提供，并记录在 PostgreSQL 中；缺少任一项时，玩家会使用普通的默认头像。
- 来自 Polar Sink 地图（`PolarCap_1.0`）的聊天现在标注为 **Polar Cap**，而不是原始地图名。
- Crimson Skies 现在在深沙漠开启了 PvP。FAQ 面板写明了这一点（“PvE + Deep Desert PvP”），“Crimson Skies 是 PvP 还是 PvE？”的回答说明在深沙漠中其他玩家可以攻击你，聊天机器人也会据此回答“这个服务器是 PvP 吗？”。
- 服务器信息面板显示新的玩家设置：`Game.ini` 现在只包含 BuildingSettings（9 个领地段、Base Backup Tool 30 分钟限制、建造限制上限关闭）、InventorySystemSettings（80 格、500 容量）和 LandsraadSettings 部分。`Engine.ini` 步骤已移除，旧的 50 辆载具那一行也随之移除，因此适用游戏默认的载具上限。新的“服务器设置一览”部分用简单的话总结了这些设置，包括兰兹拉德议会（7 天周期、3 项法令、玩家投票和领地控制开启、每周期 2 个控制点、前 5 名公会、最多 3 个进行中的合同，每日奖励 70，任务目标 56,000）。

### 修复

- 风暴倒计时频道不再刷屏活动日志。以前机器人每次重命名 `STORM_COUNTDOWN_CHANNEL_ID` 频道时，都会有一条来自 Discord 审核日志的“ChannelUpdate”记录被转发到活动日志频道。现在机器人会跳过自己对该频道的重命名；其他人对该频道的更改以及所有其他频道更新仍会被记录。

## [2.0.18] - 2026-12-05

### 新增

- PvP 排行榜。`/leaderboard pvp` 根据游戏控制台记录的战斗历史（与 `/profile` 显示的数字相同），按 PvP 击杀数为玩家排名，并显示他们的死亡数和 K/D 比。只计算玩家之间的战斗：死于风暴、沙虫或自身失误都不算，从未参加过 PvP 战斗的玩家不会列出。设置 `LEADERBOARD_PVP_CHANNEL_ID` 后，机器人还会在该频道维护一条实时 PvP 帖子，和其他实时排行榜一样，排名一变化就原地编辑。和机器人的其他部分一样会被翻译。
- 机器人开箱即懂 Dune: Awakening。内置回答涵盖载具（Sandbike、Treadwheel、Buggy、Sandcrawler 以及 Scout、Assault 和 Carrier 扑翼机）、地区（Hagga Basin、深漠、Polar Sink、Arrakeen、Harko Village）、科里奥利风暴、沙虫、香料、水和蒸馏服、高温、护盾、Solari、阵营、兰兹拉德和五大专精，在 Discord 和游戏聊天中都适用。
- 网络查询会先搜索 Dune: Awakening wiki（awakening.wiki），再搜索沙丘世界观 wiki 和维基百科，因此游戏问题会得到游戏里的答案。`CHATBOT_GAME_WIKI_URL` 可以更改它，设为 `none` 则关闭。
- `/dune` 是 Dune: Awakening 速查命令。开始输入主题（载具、地区、科里奥利风暴、沙虫、香料、水、护盾、阵营、职业等），机器人会用其 AI 所用的相同内置资料回答。加上 `private` 则只有你能看到回答。
- 抽奖。工作人员用 `/giveaway start` 开始抽奖，填写奖品、持续时间（最长 60 天）和获奖人数。成员点击 **参加** 即可参与，再点一次即退出。时间到后，机器人随机抽出获奖者，将帖子标为已结束并提及他们。`/giveaway end` 提前结束，`/giveaway reroll` 再抽一名获奖者，`/giveaway list` 显示进行中的抽奖。
- 频道列表中的风暴倒计时。设置 `STORM_COUNTDOWN_CHANNEL_ID` 后，机器人每 10 分钟会用服务器语言把该频道改名为距下次科里奥利风暴的剩余时间，例如“🌪️ 风暴还有 2d 4h”。机器人需要该频道的管理频道权限。
- 每周竞赛结果。设置 `WEEKLY_RECAP_CHANNEL_ID` 后，每当 Solaris 竞赛或地下城竞赛的一周结束，机器人会在那里发布一次该周的获奖者和奖品。`WEEKLY_RECAP_ROLE_ID` 可以在每次发布时提及一个身份组。
- 在排行榜上找到自己。`/leaderboard solaris`、`playtime` 和 `pvp` 可填写 `player` 名字，打开该角色所在的页面，并显示一行说明其排名。输入部分名字即可。
- `/leaderboard halloffame` 从仪表板新的名人堂中显示每周夺冠次数最多的角色以及最近四周的获奖者。

### 修复

- AI 不再从其他游戏和电影中编造答案。在游戏聊天中被问到"侦察扑翼机是什么？"时，它曾说那是星球大战的飞行摩托。聊天机器人、游戏内的 **Arrakis** AI 和工单助手现在会把每个问题都当作关于 Dune: Awakening 的问题，除非明显是在问别的东西；当没有依据时，它们会说不知道，而不是乱猜。
- 斜杠命令在 2.0.17 中停止了更新：由于 `/player` 加上翻译后的描述超过了 Discord 每条命令 8000 字符的上限，Discord 以 "Command exceeds maximum size (8000)" 拒绝了整个命令列表。它的几条重复选项描述现在更短了（"Dune player ID."、"Confirm this action."、"Console confirmation phrase."），使其回到上限以内，并且现在有测试会检查每条命令在每种语言下的大小，确保这种问题不会再发布出去。

## [2.0.17] - 2026-12-04

### 新增

- Discord 实时排行榜帖子，每个排行榜都有自己的频道。设置 `LEADERBOARD_SOLARIS_CHANNEL_ID`、`LEADERBOARD_DUNGEONS_CHANNEL_ID` 和 `LEADERBOARD_PLAYTIME_CHANNEL_ID` 后，机器人会把每个排行榜发到对应频道，并通过编辑同一条帖子保持更新，成员无需使用命令就能看到谁排在前面。Solari 帖子显示本周竞赛（奖品和上周获胜者）以及带有银行、随身和基地存放明细的历史前 10 名；地下城帖子显示每周通关竞赛和最快通关记录；游戏时长帖子显示游戏时间最长的十个角色。机器人每 2 分钟检查一次（`LEADERBOARD_REFRESH_MINUTES`，1 到 60），只有排名变化时才编辑帖子。未设置频道的排行榜处于关闭状态。帖子带有 Translate 按钮，被删除的帖子会在下次检查时重新发布。
- `/leaderboard playtime` 按总游戏时长为所有角色排名，每页十个，和机器人的其他部分一样会被翻译。

### 变更

- AI 回答不再显示来源。聊天机器人、游戏内的 **Arrakis** AI 和工单助手仍会上网查找最新信息，但回答末尾不再附带"来源"一行或原网站的链接。天气、词典、Steam 和汇率回答也去掉了来源行，机器人从聊天中学到的回答也不再链接回原始消息。新闻标题仍然链接到对应文章。
- 由于游戏聊天无法提及任何人，游戏内 AI 回答不再在玩家名字前加 **@**。现在回答在游戏内和地图的 Discord 桥接频道中都显示为"[Arrakis AI] 玩家名 …"。

### 修复

- 当机器人无法连接游戏时，绑定游戏角色不再卡住。无论是适配器令牌错误、适配器关闭还是服务器宕机，**绑定**、**验证**和**解除绑定**现在都会回复一条简短消息，说明游戏服务器的绑定服务暂时不可用，而不是通用的"此交互失败"错误。`ADAPTER_TOKEN` 在发送前也会被清理（去掉空格、多余的引号和误粘贴的 `Bearer ` 前缀），机器人启动时会检查一次令牌，如果 Console 拒绝，会记录一条指明 `DUNE_DISCORD_ADAPTER_TOKEN` 的清晰警告。新消息和机器人的其他部分一样会被翻译。

## [2.0.16] - 2026-12-04

### 新增

- `/profile` 显示更多角色信息。新的**战斗与活动**部分会根据 Console 记录的战斗历史列出你的 PvP 击杀数、PvP 死亡数和 K/D 比，以及你的地下城通关次数和总游戏时长。**货币**新增你携带的加工冰（游戏更新 1.6.0），**生命体征**新增带**中暑**标记的热衰竭，以及在游戏开始保存后显示的寒冷条和冻伤阶段。新增的内容和机器人的其他部分一样会被翻译。
- `/leaderboard solaris` 中的每周 Solaris 竞赛现在会说明银行、随身携带和基地存放的 Solaris 都计入，并且游戏中的玩家每 30 秒检查一次。仪表板现在每 30 秒重新读取所有在线玩家，因此每周排名能跟上玩家在两次完整更新之间赚到的钱。

### 修复

- 更新监督程序不再每隔几分钟就在控制台刷出 "Up to date"。它只在机器人启动时显示一次 "Up to date"，之后只在版本变化时再显示；没有发现新内容的检查保持安静。发现的更新、安装和失败的检查仍像以前一样记录。

## [2.0.15] - 2026-12-04

### 新增

- 在游戏里直接向 AI 提问。在地图聊天中以 **Arrakis** 加上问题开头发送消息，例如"Arrakis 下一场风暴什么时候来？"，机器人的聊天机器人会在片刻后于同一地图聊天中回复你，并带有 **[Arrakis AI]** 标记。它知道 Discord 聊天机器人知道的一切：常见问题、工作人员教过的和学到的回答、命令列表、风暴、服务器状态、Solari 排行榜、网络搜索，以及在 `CHATBOT_AI` 开启时机器人自己的 AI 模型。问题和回答也会显示在该地图的 Discord 桥接频道中。它在 `CHAT_BRIDGE_ROUTES` 中的地图上工作，只要聊天桥接和聊天机器人开启就会开启；设置 `GAME_CHAT_AI=off` 可关闭。每位玩家每 15 秒可提问一次（`GAME_CHAT_AI_COOLDOWN_SECONDS`），每张地图每分钟最多 6 条回答（`GAME_CHAT_AI_PER_MAP_PER_MINUTE`）。`GAME_CHAT_AI_TRIGGER`、`GAME_CHAT_AI_TAG` 和 `GAME_CHAT_AI_MAX_LENGTH`（400 字符）可更改唤醒词、标记和回答长度。设置 `GAME_CHAT_AI_GUILD_CHAT=on` 后，它也会在公会聊天中回答（游戏中公会聊天和队伍聊天是同一个），只在该公会的聊天中回答，且绝不会把公会聊天发到 Discord；这需要 `chat.guild.*` 的写入权限和 `chat.intercept` 的读取权限。附近聊天和私聊永远不会回答。
- 每个更新日志帖子都有 **Translate · Übersetzen · Traduire** 按钮。更新日志论坛中的版本帖子、其说明的每个部分以及 `/changelog` 现在都带有该按钮，按下后会以你的 Discord 语言单独显示整个版本的副本。说明来自控制面板的已翻译版本说明；控制面板尚未翻译的版本，会在 `CHATBOT_AI` 开启时由机器人自己的 AI 模型翻译（每个版本第一次按下可能在 CPU 上需要几分钟，之后即时显示），否则以英语显示并附一行说明。现有版本帖子会在机器人下次启动时通过原地编辑获得按钮，因此不会重新发布任何内容。
- 机器人的 README 现在附上了我们的社区 Discord 链接：[discord.gg/crimsonskies](https://discord.gg/crimsonskies)。

### 修复

- 自动帖子上的 **翻译** 按钮现在会以你自己的语言在私人副本末尾附上说明。以前，使用西班牙语、日语等新语言的成员看到的这条说明是法语。

## [2.0.14] - 2026-12-03

### 新增

- `/advent` 在 Discord 中显示控制面板的圣诞降临日历：今天的小门及其免费游戏礼物、下一扇门何时打开（12 月 1 日至 25 日，每天美国东部时间午夜 12 点）、仍可领取的往日礼物，以及一个去控制面板领取的按钮。礼物会在退出游戏后一两分钟内送达游戏。与 `/roadmap` 一样需要 `DASHBOARD_URL`。
- 机器人新增 10 种语言。除英语、德语和法语外，现在还能用中文（简体和繁体）、意大利语、日语、韩语、波兰语、葡萄牙语（巴西）、俄语、西班牙语（西班牙和拉丁美洲）和土耳其语回复。Discord 的更多语言将在后续版本中加入。每位成员都会以其 Discord 设置的语言收到命令回复、按钮、菜单、表单和自动补全建议，斜杠命令的说明也会在 Discord 的命令选择器中以该语言显示。自动帖子上的 **翻译** 按钮同样支持所有这些语言。Discord 语言不在列表中的成员会收到服务器的语言，其次是英语。设置 `BOT_TRANSLATIONS=false` 仍会让所有回复保持英语。
- 更快的自动更新。更新监督程序现在每 2 分钟检查一次 GitHub（`AUTO_UPDATE_INTERVAL_MINUTES` 取代 `AUTO_UPDATE_INTERVAL_HOURS`；在新设置未设定时，旧设置仍然有效）。没有 `AUTO_UPDATE_GITHUB_TOKEN` 时最多每 5 分钟检查一次，因为 GitHub 每台服务器每小时只允许 60 次匿名请求；有令牌时，未变化的响应不计成本。达到 GitHub 速率限制时，它会等到 GitHub 的重置时间，而不是再次请求。控制面板的版本信号改为每 10 秒读取一次，而不是 30 秒。
- 机器人可以自己接收 GitHub 的版本发布 Webhook。在面板中为机器人服务器分配第二个端口，设置 `AUTO_UPDATE_WEBHOOK_PORT` 和 `UPDATE_WEBHOOK_SECRET`，并将机器人仓库的发布 Webhook 指向它：机器人会在发布后几秒内更新，无需经过控制面板。只有来自机器人自身仓库的已签名发布推送才会触发检查，发布内容仍会照常验证。
- 更新支持 Pterodactyl 面板。有了 `PTERODACTYL_URL` 和应用 API 密钥（`PTERODACTYL_APPLICATION_KEY`，Servers 读写权限），监督程序会让服务器的启动命令和 Docker 镜像与所安装的每个版本的 egg 保持一致，其他设置一概不动。有了客户端 API 密钥（`PTERODACTYL_CLIENT_KEY`），它还会重启服务器一次让更改生效。由于 Pterodactyl 无法通过 API 编辑 egg，新版 egg 增加的变量会在控制台中列出。机器人本身永远看不到这些密钥。

### 修复

- 工单评价表单现在接受成员自己语言的"是"和"否"（"Ja"、"Nein"、"Oui"、"Sí"、"はい"等）。之前只接受英语单词，德语的"Nein"还放不进输入框。

### 升级

- 导入新的机器人 egg 以启用每 2 分钟的更新检查（它用 `AUTO_UPDATE_INTERVAL_MINUTES` 取代 `AUTO_UPDATE_INTERVAL_HOURS`），并设置 `AUTO_UPDATE_GITHUB_TOKEN`。新的监督程序会在本次更新后的下一次重启时开始运行。

## [2.0.13] - 2026-12-02

### 新增

- 机器人支持德语和法语。它会以每位成员 Discord 设置的语言回复：命令回复、按钮、菜单、表单和自动补全建议以英语、德语或法语显示。使用其他 Discord 语言的成员，若服务器语言是德语或法语则收到该语言，否则收到英语。斜杠命令的说明在 Discord 的命令选择器中也有德语和法语版本，而命令名称对所有人保持不变。机器人自行发布的帖子保持英语（见下方的翻译按钮），版本发布帖和图片卡片也一样。设置 `BOT_TRANSLATIONS=false` 可让所有回复保持英语。
- 机器人的自动帖子新增 **翻译** 按钮。面板（规则、常见问题、身份组、工单、音乐、语音等）、风暴警报和欢迎消息现在都有 **Translate · Übersetzen · Traduire** 按钮，会以你的 Discord 语言向你单独显示该帖子的副本。现有面板会在机器人下次启动时获得该按钮。
- `/leaderboard dungeons` 和 `/leaderboard solaris` 在顶部显示本周竞赛：本周地下城通关次数最多（或赚取 Solaris 最多）的三个角色、每个名次的奖品，以及上周的获胜者、他们赢得的 Solaris 和是否已发放。与 Discord 提醒一样需要 `DASHBOARD_URL` 和 `DASHBOARD_API_TOKEN`。
- AI **工单助手** 会在支持工单中率先回复成员。它会读取工单表单，并立即根据常见问题、工作人员教过的回答、命令列表和网络搜索作答，在 `CHATBOT_AI` 开启时使用聊天机器人自己的 AI 模型。每条回答都有 **联系工作人员** 按钮和 **已解决，关闭工单** 按钮。当它帮不上忙、成员要求真人（英语、德语或法语）、给出最后一条回答后（`TICKET_ASSISTANT_MAX_REPLIES`，默认 4），或工作人员一回复或认领工单时，它就会把工单交给工作人员：提及一次工作人员身份组，把工单卡片标记为 **等待工作人员**，之后即使重启也不会再在该工单中回复。玩家举报会直接交给工作人员（`TICKET_ASSISTANT_SKIP_CATEGORIES`）。默认关闭：设置 `TICKET_ASSISTANT=true`。助手开启期间，聊天机器人不再回复工单频道中的提及。

### 变更

- `/leaderboard solaris` 会计入玩家所拥有基地中存放的 Solaris 硬币，在银行和随身 Solaris 旁显示为"基地中"。共同拥有的基地只计入其所有者，因此不会重复计算。
