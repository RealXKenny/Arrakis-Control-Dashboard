# Arrakis Control Bot 更新說明（繁體中文）

<!-- docs/changelog/bot.md 的譯文。必須與原文的章節和項目數量一致，否則不會使用此譯文。 -->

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

### 變更

- 伺服器清檔後讓 Discord 聊天重新進入遊戲。當遊戲伺服器清檔或重新安裝把橋接的聊天角色從遊戲資料庫中刪除後，遊戲聊天仍會傳到 Discord，但 Discord 訊息不再出現在遊戲中，而 RabbitMQ 仍會確認每次傳送，因此機器人這邊看起來一切正常。RabbitMQ 指南新增了 **Persona missing after a server wipe** 一節，說明如何確認這種情況以及如何找到伺服器的新 ID。另外新增了 `guides/sql/restore-chat-persona.sql`，以原本的 ID 還原該角色，因此 RabbitMQ 使用者與機器人的設定都維持不變。此指令碼要不全部生效，要不完全不改，若最後遊戲本身的查詢找不到該角色，就會自動復原。機器人的程式碼和設定都沒有變更。請參閱 [guides/rabbitmq-discord.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/rabbitmq-discord.md#persona-missing-after-a-server-wipe)。

## [2.0.31] - 2026-12-14

### 新增

- 貼文和訊息連結預覽。有人發布本伺服器中某個貼文的連結時，機器人會回覆一張介紹該貼文的卡片：名稱、頻道、發起人、標籤、帶第一張圖片的首帖、訊息數和成員數，以及 **Open thread** 按鈕。員工發布本伺服器中某條訊息的連結時，機器人會把這條訊息作為面板重新發布，附帶作者、時間、正文、圖片和 **Jump to message** 按鈕。只有當所有能看到該頻道的人都已經能閱讀被連結的貼文或訊息時才會顯示預覽，因此員工專用內容絕不會洩露到公開頻道，回覆也從不提及任何人。`LINK_PREVIEW_THREADS`（預設 `everyone`）和 `LINK_PREVIEW_MESSAGES`（預設 `staff`）分別選擇誰可以觸發（`everyone`、`staff`、`owner` 或 `off`）；Pterodactyl egg 包含這兩個設定。參見 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)。
- 清理重複貼文。機器人控制中心新增 **Duplicate Threads** 按鈕，它會找出機器人在同一頻道中發布了兩次的貼文（例如補丁說明帖或指南帖），並在不做任何更改的情況下私下列出。原帖以及被某個功能儲存為自己貼文的貼文始終保留。隨後 **Remove N duplicates** 按鈕只刪除除機器人外無人發言或回應過的副本；成員用過的副本會列出，由員工手動處理。僅限所有者和 Owner 身分組，每次按下都會記錄到活動日誌。
- 從儀表板瀏覽資料庫。儀表板的所有者現在可以在儀表板新的 **Owner > Database** 頁面上檢視機器人的 PostgreSQL 表：每個表的大小和列，以及按頁顯示的行，可按任意列排序並按文字篩選。機器人從儀表板獲取每個請求，並在幾秒內以只讀方式從自己的資料庫作答，因此儀表板從不連線 PostgreSQL，機器人也仍然不開放任何埠。密碼、權杖和其他機密列從不傳送。需要 `DATABASE_URL`、`DASHBOARD_URL`、`DASHBOARD_API_TOKEN` 和儀表板 2.0.40；沒有新設定。參見 [guides/database-viewer.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/database-viewer.md)。
- 從儀表板暫停模組。管理員現在可以在儀表板新的 **Discord bot** 頁面上暫停或恢復聊天機器人、工單助手、社群 XP、建議助手、點歌頻道和蜜罐，無需重啟機器人。機器人每 15 秒檢查一次更改，因此開關會在這段時間內生效；它還會把最近的開關狀態記在資料庫中，所以在儀表板宕機時重啟也會保留它們。暫停的模組會保留設定和資料；斜槓命令照常工作。需要 `DASHBOARD_URL`、`DASHBOARD_API_TOKEN` 和儀表板 2.0.40；使用舊版儀表板時，所有模組照常執行。
- 從儀表板管理面板、公告和頻道設定。儀表板的 **Discord bot** 頁面現在可以重新整理機器人的任意麵板（或全部），在文字頻道或公告頻道中以面板形式發布公告並可選提及一個身分組，重啟機器人（僅所有者），以及透過頻道和身分組選擇器更改機器人發帖的位置和使用的身分組。第一個分片會在 15 秒內領取每個任務，只執行一次並報告結果；公告只提及員工選擇的身分組。頻道和身分組的選擇儲存在機器人的資料庫中，並在機器人下次啟動時取代環境變數的值，因此環境變數仍是預設值，頁面上的 **Default** 會恢復到它。員工身分組、機器人控制頻道和審計頻道只能在環境變數中更改，任何身分組設定都不能指向擁有稽核或管理許可權的身分組。機器人會在啟動一分鐘後以及每五分鐘把頻道、身分組和麵板列表（僅名稱和 ID）傳送給儀表板。需要 `DASHBOARD_URL`、`DASHBOARD_API_TOKEN`、用於設定的 `DATABASE_URL` 和儀表板 2.0.40。
- 服務條款和隱私政策。機器人的條款和隱私政策現在位於儀表板（儀表板 2.0.40）的 `/terms` 和 `/privacy-policy`，依據機器人和儀表板實際儲存的內容編寫：訊息日誌、聊天機器人學習的內容和 `/chat optout`、等級、工單、申請、舉報及其他功能。設定了 `DASHBOARD_URL` 時，`/info` 會在新的 **Legal** 部分顯示這兩個連結。若要在機器人的 Discord 應用介紹頁上顯示它們，請在 Discord Developer Portal 的 **General Information** 下設定這兩個地址；參見 [guides/legal.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/legal.md)。
- 伺服器設定面板。設定 `SERVER_SETTINGS_CHANNEL_ID` 後，機器人會在那裡保留一個貼文，介紹如何連線、PvP 規則、伺服器倍率以及一行關於模組的說明。PvP 模式、伺服器瀏覽器中的名稱和倍率（每個屬於倍數、速率或產量的實時設定，旁邊附遊戲預設值）來自儀表板的實時伺服器設定，其他設定來自伺服器資訊面板，重啟和 Deep Desert 清圖時間來自 `REBOOT_SCHEDULE` 和 `REBOOT_WIPE_DAY`，因此無需重複輸入。`SERVER_SETTINGS_SERVER_NAME`、`SERVER_SETTINGS_CONNECT_NOTE`（例如密碼提示）和 `SERVER_SETTINGS_MODS_NOTE` 可加入所有者自己的話。它與伺服器資訊面板一起每 5 分鐘重新整理一次，只有內容變化時才會編輯。Pterodactyl egg 包含新設定；參見 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)。
- 交易行情面板。設定 `TRADE_RATES_CHANNEL_ID` 後，機器人會在那裡保留一個實時貼文：CHOAM Exchange 的有效掛單、在售物品和回購率，掛單最多的十件物品及其最低要價、庫存和回購價，以及如何用 `/market` 和 `/market-history` 查詢其他物品的價格。它每 `TRADE_RATES_REFRESH_MINUTES` 分鐘（預設 15）使用與 `/market` 相同的只讀 Console 呼叫讀取市場，只有價格變化時才編輯貼文。Pterodactyl egg 包含新設定。
- Ko-fi 感謝帖。由於儀表板 2.0.40 會接收 Ko-fi 的 webhook，機器人會在大約一分鐘內在 Discord 中感謝每一位 Ko-fi 支持者：名字（如果對方在 Ko-fi 上繫結了 Discord，則為不會通知的提及）、金額、所做的事（打賞、帶等級的新會員或續費會員、委託或商店訂單）、留言，以及附捐贈連結的本月總額。私密付款會以匿名方式致謝且不顯示留言，Ko-fi 的測試付款會標記為測試。貼文發到 `DONATION_ANNOUNCE_CHANNEL_ID`，為空時發到捐贈面板所在頻道（`off` 關閉）；每筆付款只發布一次，即使經過重啟也是如此。需要 `DASHBOARD_URL`、`DASHBOARD_API_TOKEN` 和 `DATABASE_URL`；Pterodactyl egg 包含此設定。參見 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)。
- 置底便籤。員工可以用新的 `/sticky` 命令（管理訊息）在任意文字頻道底部保留一條簡短便籤：成員在那裡發言後，機器人會把便籤重新發到底部並刪除舊副本。`/sticky set` 可使用常見頻道（general、introductions、in-game chat、off-topic、bot commands、Deep Desert、PvP、PvE、faction talk、guild politics、alliances、war room、community events）的現成文字，也可使用你自己的文字，`{#channel-name}` 會按名稱連結頻道。為避免刷屏和 Discord 的速率限制，便籤只會在一定數量的成員訊息之後（預設 4 條，可用 `after` 更改）、頻道安靜下來時移動，且每個頻道每分鐘最多一次；機器人和轉發的遊戲聊天從不計入。`/sticky setup` 會一次性把現成便籤放進每個名稱相符的頻道（例如 `💬・general` 或 `🏜️・deep-desert`），`/sticky remove`、`/sticky list` 和 `/sticky refresh` 用於管理。需要 `DATABASE_URL`。參見 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)。
- 封禁同步到遊戲伺服器。`/moderation ban` 現在會按照社群規則，同時在遊戲伺服器上封禁該成員繫結的 Dune: Awakening 角色。它在 Discord 封禁之前透過玩家繫結查詢角色，在 Discord 上封禁，然後傳送一次遊戲伺服器的帳號封禁。結果卡片會說明封禁了哪個角色、該成員沒有繫結角色，或者在無法傳送遊戲封禁時，員工可以執行哪個 `/ban-player` 命令來完成封禁。無論哪種情況，Discord 封禁都有效。解封仍需分別進行（Discord 自帶的解封和 `/unban-player`）。

### 變更

- 成員自動透過驗證。"Verify Your Membership" 驗證碼面板已移除：每個人一加入，或者在伺服器使用 Discord 規則介面時一接受規則，就會獲得已驗證身分組（`VERIFIED_MEMBER_ROLE_ID`）。啟動時，機器人還會把該身分組授予從未按過按鈕的現有成員，並從 `VERIFY_CHANNEL_ID` 刪除舊的驗證碼面板。機器人需要 **管理身分組** 許可權，以及一個高於已驗證身分組的身分組。參見 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)。
- 帶地圖的香料提醒。新香料田提醒現在是一張附有 Deep Desert 圖片的卡片：每個出現新香料田的分割槽都會在整張地圖上高亮，旁邊是最豐富分割槽及其相鄰分割槽的特寫。卡片會寫明分割槽、香料田大小、位於 PvP 還是 PvE 區域、發現時間，多處同時出現時列出所有新香料田，並在設定了 `DASHBOARD_URL` 時新增通往儀表板 Deep Desert 地圖的 **Live map** 按鈕。機器人現在需要在香料提醒頻道擁有附加檔案許可權。
- 更豐富的風暴和重啟警告。Coriolis 風暴和伺服器重啟提醒現在是卡片，包含橫幅、帶倒計時的完整日期和時間、Deep Desert 清圖時間、到來前需要做的事以及提醒按鈕。週二的清圖重啟使用風暴插畫和紅色卡片。
- 舊警告停止倒計時。風暴到來或重啟完成後，機器人會把警告改成帶固定時間的過去時（"The Coriolis storm arrived Sunday, December 6, 11:00 PM"），因此一週前的警告不會再顯示成"7 天前到來"。舊版本留下的純文字警告也會在下次啟動時以同樣方式修正。
- 統計計數器不計入機器人。`members`、`goal` 和 `online` 計數器現在只統計真人：機器人在啟動後讀取一次伺服器成員列表，並透過加入和離開事件保持更新。
- 成員目標進度條。`goal` 計數器現在顯示伺服器離目標還有多遠，例如 "📈 ▰▰▰▰▰▰▰▰▰▱ 2 members until 50"。進度條有 10 格，只有達到目標時才會填滿，因此幾乎不會增加改名次數。
- 線上、閒置、請勿打擾和離線。啟用新的 `DISCORD_PRESENCE_INTENT=true` 後，`online` 計數器會顯示 "🟢 8 · 🌙 1 · ⛔ 1 · ⚫ 30"，而不是一個總數。設定前請先在 Discord Developer Portal 中開啟 **Presence Intent**，否則 Discord 會拒絕機器人登入；它預設關閉，Pterodactyl egg 包含此設定。參見 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)。
- 更大、更新的常見問題。常見問題現在涵蓋機器人和網站在最近幾個版本中新增的內容：重啟和 Deep Desert 清圖時間及提醒按鈕、為什麼要繫結帳號、玩家設定及其變更通知、玩家銀行和懸賞、`/market` 和 `/market-history`、排行榜和每週競賽、等級和成就、活動獎勵、玩家舉報、Translate、`/chat` 以及其他實用命令。它會連結新的伺服器設定和交易行情頻道。由於一條 Discord 訊息已放不下，它現在分為三個貼文；現有貼文會就地編輯，另外兩個會在下次啟動或面板重新整理時新增在其下方。聊天機器人也會根據新內容作答。
- 更清晰的伺服器資訊面板。原來佔滿螢幕、約 3,000 個字元的一行 Landsraad 設定，現在作為可複製的 `crimson-skies-landsraad.ini` 檔案，放在一鍵指令碼（仍會自動為你新增）旁邊。兩條訊息之間出現的通用 "Arrakis Control / Response" 橫幅已移除。
- 彩色標註的設定變更。**Player settings updated** 貼文現在用按檔案和分節分組的 `diff` 程式碼區塊顯示變更內容，而不是圖示列表：要新增的行為綠色 `+`，要刪除的行為紅色 `-`（更改的值先顯示舊行，再顯示新行）。
- 更簡潔的捐贈面板。"Support the server" 貼文使用自己的暖色橫幅，不再借用歡迎圖片；只保留一個標題，不再用大字重複橫幅標題；可選說明以小字顯示；Ko-fi 連結和 **Donate on Ko-fi** 按鈕並排放在一行。感謝語移到小號頁尾。已發布的面板會在下次啟動或面板重新整理時就地編輯。
- 更多面板圖片。稽核（封禁、踢出、禁言、批次刪除）、`/help`、工單和工單存檔、員工申請稽核、備份和系統還原、伺服器、玩家和更新操作、玩家繫結、`/userinfo`、`/services`、`/reload`、`/storm`、`/advent`、`/roadmap`、`/changelog`、`/achievements` 和 Hall of Fame 現在顯示為該功能製作的橫幅，而不是通用的 "Arrakis Control / Response" 圖片，`/advent`、`/roadmap`、`/changelog` 和 `/achievements` 現在每次回覆都會顯示橫幅。`data/images/` 中新增了八張背景圖（achievements、advent、giveaway、help、moderation、roadmap、support、updates）。
- 詳細的社群規則。規則頻道的貼文被改寫為完整的 Crimson Skies 規則手冊，分三條訊息：引言和簡要版，然後是十個編號章節（尊重與行為、聊天與內容、語音與活動、交易與市場、公會與 Landsraad、PvE 區域、Deep Desert PvP、作弊與漏洞、帳號與安全、員工、舉報與申訴），其中的規則都有編號，員工可以引用（"rule 8.2"），還有從提醒到永久封禁的處罰階梯、直接永久封禁的違規列表以及申訴期限。設定了 `DASHBOARD_URL` 時，還會連結服務條款和隱私政策。舊的規則貼文會被編輯為第一條訊息，另外兩條會在下次啟動或面板重新整理時發在其後；之後的啟動只在文字變化時編輯訊息。措辭、處罰和申訴期限位於 `src/modules/community/rules/rulesCatalog.ts`。
- 橫幅放進卡片內部。以前在卡片上方單獨框中顯示橫幅的回覆，現在把橫幅放在卡片本身的頂部，使用卡片的顏色，每個橫幅上的標題文字也垂直居中。
- Sapphire Framework 6。機器人現在執行在 Sapphire Framework 6.0.0 上，它只以 ES 模組形式發布並需要 Node.js 24，因此機器人本身現在也是 ES 模組（`package.json` 中的 `"type": "module"`）。對伺服器所有者來說沒有任何變化：啟動命令（`node dist/src/index.js`）、設定和 Pterodactyl egg 保持不變，而 Node.js 24 本來就是必需的。執行分支版本的人請注意，本地匯入現在以 `.js` 結尾，`__dirname` 已替換為 `import.meta.dirname`。

### 修復

- `/moderation purge` 在批次刪除後不再報錯。它的回覆以前是一條普通頻道訊息，因此批次刪除會把它和其他訊息一起刪掉，機器人隨後在嘗試顯示結果時因 "Unknown Message" 而失敗。現在回覆只對執行命令的員工可見，因此不會被刪除，摘要會如期顯示。無法顯示摘要時也不再被記錄為批次刪除失敗。

## [2.0.30] - 2026-12-13

### 新增

- 身分組面板自行搭建。擁有管理身分組許可權的員工現在可以用 `/roles add role:<role> group:<name>`（可選表情符號和說明）把任意身分組放到面板上，用 `/roles remove` 移除，用 `/roles list` 檢視面板內容，用 `/roles refresh` 重建，全程無需編輯設定或重啟。面板為每個分組顯示一個選單（內建的 `ROLE_*_ID` 身分組保留 Playstyle、Factions 和 Notifications 分組），因此在一個分組中選擇身分組不會再影響其他分組，另外還有 **My roles** 和 **Clear all roles** 按鈕。選單顯示每個身分組當前的 Discord 名稱，面板身分組被改名或刪除後幾秒內面板會自動更新。擁有稽核或管理許可權的身分組、員工身分組、由機器人管理的身分組以及高於機器人自身身分組的身分組永遠不會出現。從 Discord 更改面板需要 `DATABASE_URL`；參見 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)。
- 大幅擴充套件的機器人控制面板。控制中心（`BOT_CONTROL_CHANNEL_ID`）現在顯示實時統計：機器人版本、執行時間、延遲、分片、成員、記憶體、事件迴圈延遲、資料庫狀態，以及遊戲伺服器的狀態、人數、CPU、記憶體、磁碟和健康問題。分片 0 每 5 分鐘更新一次而無需重新上傳橫幅，**Refresh Stats** 可立即更新。新按鈕：**Diagnostics**、**Community Stats**（工單、申請、建議、抽獎、等級、訊息、語音房間、提醒、蜜罐）、**Server Status**、**Services**、**Health Check**（立即執行員工健康警報檢查）、**Backups**、**Create Backup**，以及帶確認步驟的 **Start Server**、**Restart Server** 和 **Stop Server**，另有 **Refresh one panel** 選單。它仍僅限伺服器所有者和 Owner 身分組，每次按下都會檢查；回覆是私密的，並記錄到活動日誌。遊戲伺服器按鈕僅在配置了 Console 時出現。參見 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)。
- 捐贈面板。設定 `DONATION_PANEL_CHANNEL_ID` 後，機器人會在該頻道保留一個 "Support the Server!" 貼文：一段簡短的感謝說明，解釋捐贈是自願的並幫助伺服器持續執行，外加 Ko-fi 連結和 **Donate on Ko-fi** 按鈕。和其他面板一樣，它會在重啟和所有者重新整理面板時就地編輯，絕不會重複發布，並需要 `DATABASE_URL`。`DONATION_URL` 可更改連結的頁面（僅限 https，預設 https://ko-fi.com/realxkenny）。Pterodactyl egg 包含這兩個設定；參見 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)。
- Import Base 面板。設定 `BASE_IMPORT_PANEL_CHANNEL_ID` 後，成員會看到 **Import Base** 按鈕：上傳基地下載或基地備份（.json），它會在其繫結的角色中重建為基地備份，可直接用遊戲內的基地備份工具放置。這項工作由儀表板完成，方式與其 **Base Backups** 頁面完全相同（相同的已學習部件，儲物箱以空的狀態放置，不復制物品），Discord 和網站共用每位成員每天三次的匯入次數。所有回覆都是私密的。需要 `DASHBOARD_URL`、`DASHBOARD_API_TOKEN` 和儀表板 2.0.39 或更高版本；Pterodactyl egg 包含此設定。

## [2.0.29] - 2026-12-12

### 變更

- 機器人更新日誌無需任何人合併即可在儀表板上線。Dashboard Changelog Sync 工作流程仍會在每次發布後開啟包含新更新日誌的儀表板拉取請求，現在還會等待儀表板的檢查，並在所有檢查透過且只更改了更新日誌及其兩個測試時進行 squash 合併。檢查失敗時拉取請求會保持開啟，留給人處理，重新執行工作流程會再次接手。在儀表板 2.0.37 下，儀表板會在大約五分鐘內提供合併後的更新日誌，因此機器人無需等待儀表板發布即可在 Discord 中發布公告。如需改回手動合併，請將倉庫變數 `DASHBOARD_CHANGELOG_AUTO_MERGE` 設為 `false`；參見 [guides/changelog-synchronization.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/changelog-synchronization.md)。

## [2.0.28] - 2026-12-12

### 新增

- 公會戰記分板。設定了 `DASHBOARD_URL` 和 `DASHBOARD_API_TOKEN` 後，`/leaderboard pvp` 和實時 PvP 貼文現在還會顯示來自儀表板的本週公會對戰排名：按 PvP 擊殺數排名前五的公會及其死亡數、K/D 和各公會的頭號戰士，三組最大的宿敵（兩個公會之間雙向的擊殺數），以及上週的頂尖公會。每週結果頻道（`WEEKLY_RECAP_CHANNEL_ID`）每週會收到一條公會戰結果帖。需要儀表板 2.0.36；舊版儀表板只是不顯示公會部分。
- Discord 中的玩家銀行。`/bank balance` 顯示你在儀表板玩家銀行中存放的 Solaris、物品和最近的轉移，`/bank withdraw solaris` 和 `/bank withdraw item` 會在你離線時把 Solaris 或物品轉到你的角色，下次登入即可領取。轉移由儀表板按與銀行頁面相同的規則完成，因此絕不會重複傳送。需要 `DASHBOARD_URL`、`DASHBOARD_API_TOKEN` 以及開啟了銀行的儀表板（儀表板 2.0.36）。回覆是私密的。
- 機器人更新日誌自動送達儀表板。每次機器人發布後，新的 Dashboard Changelog Sync 工作流程會開啟一個儀表板拉取請求：把更新日誌複製到儀表板的 `docs/changelog/bot.md`（發布公告讀取的檔案），用儀表板的 Prettier 格式化，並用新的 `scripts/update-dashboard-changelog-tests.mjs` 把儀表板的兩個機器人更新日誌測試移到新版本。它用儀表板自己的機器人更新日誌檢查來驗證結果，從不合並，並跳過已有同步拉取請求的版本。它需要一個 `DASHBOARD_CHANGELOG_TOKEN` 倉庫金鑰（為儀表板倉庫建立的細粒度權杖，Contents 和 Pull requests 設為讀寫）；參見 [guides/changelog-synchronization.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/changelog-synchronization.md)。
- 共享的遊戲聊天示例。`tests/fixtures/chat-map/` 與儀表板的副本逐位元組相同，包含精確的 `chat.map` 訊息正文、橋接必須接受或拒絕的訊息，以及 Discord 轉發行和儀表板從中讀回的內容。機器人的編解碼器和轉發行都以它們為準進行測試；用 `ARRAKIS_DASHBOARD_DIR=../Arrakis-Control-Dashboard npm test -- tests/modules/chat/chatMapContract.test.ts` 比較兩個副本。
- Deep Desert 香料提醒。設定 `SPICE_ALERT_ROLE_ID` 後，當 Deep Desert 出現新的 Large 香料田時，機器人會在 `SPICE_ALERT_CHANNEL_ID` 或風暴頻道中提及該身分組。它每兩分鐘檢查一次儀表板新的香料資料來源（儀表板 2.0.36），每次檢查傳送一條提醒，從最豐富的分割槽開始列出每塊新香料田的分割槽，例如 "New Large spice field in the Deep Desert: **D5** (1 Large)"。`SPICE_ALERT_SIZES` 可加入 Medium 或 Small 香料田（預設 `large`）。每條提醒都有用於訂閱或退訂的 **Spice alerts** 按鈕。機器人啟動時已存在的香料田從不提醒，從讀數中消失不到 30 分鐘的香料田也不會再次公告。需要 `DASHBOARD_URL` 和 `DASHBOARD_API_TOKEN`；舊版儀表板會在控制檯留下一條警告，提醒保持靜默。Pterodactyl egg 包含新設定。
- 伺服器重啟提醒。設定 `REBOOT_ALERT_ROLE_ID` 後，機器人會在每次每日伺服器重啟前，在 `REBOOT_ALERT_CHANNEL_ID` 或風暴頻道中提及該身分組（預設在美國東部時間凌晨 4:00 前 30 分鐘和 5 分鐘，遵循夏令時）。週二重啟的提醒會說明同時會清空 Deep Desert，好讓成員把載具和戰利品帶出來；每週的 Coriolis 清圖保留其風暴提醒。每條提醒都有用於訂閱或退訂的 **Reboot alerts** 按鈕。`REBOOT_ALERT_MINUTES`、`REBOOT_SCHEDULE` 和 `REBOOT_WIPE_DAY` 可更改時間。Pterodactyl egg 包含新設定。
- 從 Discord 還原系統備份。所有者可以執行 `/backup restore-system backup:<archive>`，用 Console 的先預覽後應用式還原來還原加密的系統備份。機器人會在私密表單中詢問存檔的口令，並顯示 Console 的預覽，預覽不會更改任何內容。隨後 **Apply restore** 會要求所有者在替換任何內容之前輸入存檔名稱。只有執行預覽的所有者可以在 14 分鐘內應用，機器人在每一步都會重新檢查 Owner 身分組。可選的 `identity` 和 `audit-log` 選項用於回答 Console 關於 Battlegroup 身份和審計日誌的問題。口令只在預覽開啟期間儲存在記憶體中，從不寫入日誌。每次預覽、應用、失敗和取消都會發到審計日誌頻道。還原後遊戲服務保持停止狀態，請用 `/server start` 啟動。機器人的 Console API 金鑰需要 `backups:restore-system` 許可權；參見 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)。
- 無需儀表板的維護私訊。`/base alerts:Turn on` 會為你訂閱基地水量或發電機燃料不足時機器人傳送的私訊，`/base alerts:Turn off` 則停止。以前只有在過去 30 天內開啟過儀表板的玩家才會收到這些私訊。儀表板會先檢查你的角色是否已繫結，訂閱會一直有效，直到你關閉或解除角色繫結。每條維護私訊現在都有 **Turn off upkeep DMs** 按鈕。單獨的 `/base` 仍會顯示你的基地。需要儀表板 2.0.36；舊版儀表板會回覆此更改暫不可用。
- 面向員工的伺服器健康警報。設定 `HEALTH_ALERT_CHANNEL_ID`（以及可選的 `HEALTH_ALERT_ROLE_ID` 用於提及）後，機器人每分鐘檢查一次 Dune Console，並在伺服器未就緒、某個服務宕機、Console 停止響應、CPU 或記憶體持續偏高、磁碟快滿或太久沒有備份（錯過計劃備份）時發帖。預設值：宕機 4 分鐘、CPU 或記憶體 90% 持續 10 分鐘、磁碟 90%、26 小時沒有備份；每項都是環境設定。每個問題只提及一次，恢復時傳送一行 "recovered"，重啟絕不會提及兩次，每日凌晨 4 點重啟後的 20 分鐘內暫停檢查。Pterodactyl egg 包含新設定；參見 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)。
- Discord 中的每週 PvP 和遊戲時長競賽。在儀表板 2.0.36 下，`/leaderboard pvp` 和 `/leaderboard playtime` 及其實時排行榜貼文會在總榜上方顯示儀表板新的每週競賽：本週 PvP 擊殺最多或遊戲時長最長的前三名、每個名次的獎品以及上週的獲勝者。這些獎品會發到獲勝者在儀表板上的玩家銀行，因此狀態顯示為 "in their bank" 或 "not collected yet"。每週結果貼文（`WEEKLY_RECAP_CHANNEL_ID`）也會公佈兩項競賽的獲勝者，並提醒他們領取獎品。舊版儀表板只是不顯示這些部分。
- Discord 中的市場價格歷史。`/market-history item:<name>` 顯示某物品在市場上的最低要價在過去五天的變化：當前價格和庫存量、五天內的最低價、最高價和漲跌，以及每小時最低價的小圖表，並附上在儀表板上規劃該物品和設定價格提醒的連結。加上 `grade` 只檢視一個品級，加上 `public:true` 則在頻道中公開顯示回覆。價格來自儀表板，它現在每 10 分鐘記錄一次所有掛單物品，因此即使無人檢視的物品也會積累歷史。需要 `DASHBOARD_URL`、`DASHBOARD_API_TOKEN` 和儀表板 2.0.36；舊版儀表板會回覆價格不可用。
- Discord 中的玩家舉報。成員可以透過工單面板中的 **Report a Player**，或右鍵點選成員 → **Apps** → **Report player**，使用舉報表單（誰、發生了什麼、時間和地點、證據）舉報玩家。員工會在舉報上看到兩個按鈕：**Combat log** 私下顯示被舉報角色在 Console 中記錄的 PvP 擊殺、死亡和最近擊殺，**Record verdict** 記錄一個結果並可附員工備註。舉報人在工單中看到結果，完整裁定傳送到審計日誌頻道，在儀表板 2.0.36 下還會寫入儀表板的審計日誌和被舉報成員的歷史。記錄裁定不會懲罰任何人；處罰仍透過 `/moderation` 進行。新的 `bot_player_reports` 表在啟動時建立，無需編號遷移，因此回滾到 2.0.27 仍然可行。參見 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)。
- Discord 中的懸賞板。在儀表板 2.0.36 下，`/bounty board` 顯示開放的懸賞，`/bounty post` 用你玩家銀行中的 Solaris 懸賞另一名玩家（在有人於 PvP 中擊殺對方之前一直凍結在你的銀行中，7 天后退還），`/bounty cancel` 撤下你的一個懸賞，`/bounty collect` 把你憑 PvP 擊殺記錄贏得的所有懸賞支付到你的銀行。規則由儀表板維護：你不能領取自己的懸賞，目標所在公會的任何人都不能領取針對他的懸賞，每位獵人每天對同一名玩家只能領取一次擊殺。懸賞發布者會在懸賞被領取、過期或被撤下時收到用其語言寫的私訊。回覆是私密的。
- 從語音訊道記錄活動出勤。在儀表板 2.0.36 下，員工可以在所有人都在活動語音訊道時執行 `/server event-attendance`（或選擇頻道，並可選填活動 ID）。機器人把頻道中的人員傳送給儀表板，儀表板會再次確認該員工是儀表板員工，並把每位已報名的成員標記為出席，這樣管理員就可以在 **Admin → Events** 中把活動的出勤獎勵發到他們的玩家銀行。回覆是私密的，只顯示人數。獎勵已發放的成員會收到用其語言寫的相關私訊。
- 成就獎勵 Solaris。成員解鎖 King of Spam、Voice of the Sietch 或 Path of the Kwisatz 成就時，機器人現在會通知儀表板（2.0.36 或更高版本），由儀表板把獎勵一次性發到成員的玩家銀行，成就公告也會顯示金額。銅、銀、金分別發放儀表板的獎勵等級 1 至 3（預設 10,000、50,000 和 250,000 Solaris，可在儀表板的 **Achievement Rewards** 中設定）。如果銀行關閉，獎勵會在儀表板新的 Achievements 頁面上等待。在此更新之前解鎖的成就會在成員下次解鎖其他成就時上報併發放。舊版儀表板會被靜默跳過。

### 變更

- 轉發的遊戲聊天中的玩家頭像會被重複使用。以前 120 個頭像中的每一個都永久屬於一名玩家，因此當 120 名玩家發言後，每個新玩家都只能得到普通的預設頭像。機器人現在會記住每位玩家最後一次在遊戲聊天中發言的時間。空閒頭像仍會優先分配；全部用完後，新玩家會得到沉默最久的那位玩家的頭像，前提是對方已 30 天沒有發言。如果那位玩家回來，會以同樣方式獲得新頭像。兩名玩家仍然不會共用一個頭像，活躍玩家會保留自己的頭像。現有的頭像持有者在更新時被視為剛出現過，因此前 30 天內沒有人會失去頭像。新列在啟動時新增，無需編號遷移，因此回滾到 2.0.27 仍然可行。
- 共享的機器人 API 示例與儀表板的副本核對。Updater Sync 工作流程現在除共享更新器外，還會把 `tests/fixtures/bot-api/` 與儀表板的 `tests/fixtures/bot-api/` 逐檔案比較：每天執行，也會在修改任一資料夾的 `main` 推送和涉及它們的拉取請求上執行，副本不同時失敗。以前只有在設定 `ARRAKIS_DASHBOARD_DIR` 並手動執行契約測試時才會比較兩個副本。只要有一個開啟的儀表板拉取請求帶有相同副本，拉取請求就會透過。`npm run updater:sync:check` 可在本地執行相同的檢查（新增 `-- <dashboard-checkout>` 與檢出副本比較）。

### 修復

- 帶冒號的 Discord 名稱會作為一個整體轉發到遊戲聊天。顯示名稱包含 `: ` 的成員（例如 `Shai: Hulud`）傳送的 Discord 訊息以前會寫成 `[Discord] Shai: Hulud: message`，因此玩家和儀表板的實時聊天會把名稱讀作 `Shai`，其餘部分當作訊息的一部分。現在冒號後面不再寫空格（`[Discord] Shai:Hulud: message`），名稱中的換行或其他控制字元會變成空格。不含冒號的名稱和訊息正文保持不變。

## [2.0.27] - 2026-12-12

### 新增

- 共享更新器與儀表板的副本核對。新的 Updater Sync 工作流程會把 `scripts/updater/` 與儀表板的 `scripts/deployment/updater/` 逐檔案比較：每天執行，也會在修改它的 `main` 推送和涉及它的拉取請求上執行，兩者不同時失敗。只要有一個開啟的儀表板拉取請求帶有相同副本，拉取請求就會透過，因此可以在兩個倉庫中同時進行更改。在本地用 `npm run updater:sync:check` 執行（或用 `npm run updater:sync:check -- <dashboard-worktree>` 與檢出副本比較）。

### 變更

- 儀表板指南連結在儀表板首頁地址開啟入口。操作指南論壇中的 _Your profile and character_ 和 _Dashboard tour_ 指南現在連結到儀表板根路徑上的入口，而不是 `/portal`，因為儀表板 2.0.33 只會把 `/portal` 重定向到根路徑。指南貼文會在下次啟動時就地編輯。舊版儀表板仍會響應根地址。

## [2.0.26] - 2026-12-11

### 新增

- 與儀表板核對員工身分組。設定了 `DASHBOARD_URL` 和 `DASHBOARD_API_TOKEN` 後，機器人會在啟動時讀取一次儀表板的員工等級，併為每個無法訪問儀表板的員工身分組記錄一條警告，指出應把它新增到哪個儀表板設定（`OWNER_DISCORD_ROLE_IDS`、`ADMINISTRATOR_DISCORD_ROLE_IDS` 或 `MODERATOR_DISCORD_ROLE_IDS`）。它從不阻止啟動，也不更改身分組。試用員工不在檢查範圍內。需要儀表板 2.0.29；舊版儀表板會靜默跳過檢查。
- 員工身分組指南。`guides/staff-roles.md` 說明機器人的六個員工身分組如何對應儀表板的三個等級，並附有兩個 `.env` 檔案的示例。

### 變更

- Dune 補丁說明現在會發布所有過往更新。每次啟動一分鐘後，機器人會讀取 Funcom 的全部補丁說明歷史，並從最舊的開始，每五秒一個貼文，發布頻道中尚未有的每個更新，包括 2.0.25 首次啟動時標記為已讀的舊更新。機器人之前發布的較新貼文會在舊帖之後重新發布（並刪除原帖），使頻道按從舊到新的順序閱讀，除非成員在其中發言或回應過。不會重複發布，被版主刪除的貼文也不會再次發布。`PATCH_NOTES_BACKFILL=off` 保留舊行為（首次啟動只發最新的，之後發新更新）。
- 更清晰的實時玩家列表。摘要現在把線上玩家、離線玩家和伺服器的玩家名額分別顯示為獨立數字，因此 "47 offline" 旁邊的 "3 of 60 online" 不會再看起來像總數出錯。在 Offline 下，最近下線的 10 個角色帶著實時的"最後線上"時間排在前面，然後是按名稱排序的其他所有人。時間在 Console 報告下線時間時取自 Console，否則取自機器人看到角色離開的時間（儲存在記憶體中，因此重啟後從空開始）。現有貼文會在更新後重繪一次。
- 活動日誌顯示人們做了什麼。由本機器人（面板更新、風暴倒計時改名、它開的貼文）或任何其他機器人帳號產生的 Discord 審計日誌條目不再轉發到活動日誌頻道；以前只跳過機器人的風暴倒計時改名。機器人和 webhook 訊息的編輯和刪除仍會存檔，但不再發布，批次刪除日誌只列出成員訊息。
- 更好的 egg 變數。機器人按真或假讀取的開關現在在面板中是 true/false 開關（Pelican 顯示為切換按鈕），整數設定只接受機器人可接受範圍內的整數，大多數原本只寫著 "see .env.example" 的設定現在附有那裡寫在旁邊的說明。機器人已接受的所有小寫值（例如在機器人讀取的地方的 on、off、yes、no、1 和 0）仍然有效，因此現有值照常工作；像 TRUE 這樣的大寫值現在必須寫成小寫。

### 修復

- 更新 egg 不再失敗。`AUTO_UPDATE_WINDOW_UTC` 的規則在其正規表示式中包含一個 `|`，面板會把它拆分成一條損壞的規則，導致 egg 匯入（以及儲存伺服器的啟動變數）出錯。該規則現在無需 `|` 即可接受相同的 HH:MM-HH:MM 時間視窗。
- 實時玩家列表不再把機器人自己的角色列為玩家。`PLAYER_LIST_HIDDEN_PLAYERS`（可選，以逗號分隔的角色名稱或 ID）可以從列表和計數中隱藏其他角色，例如測試帳號。
- 當 Console 對驗證碼的回覆不明確（例如空回覆或非 JSON 回覆）時，玩家繫結不再顯示 "Your Dune character has been linked."。現在只有 Console 明確返回成功時才會繫結角色、授予 `LINKED_PLAYER_ROLE_ID` 身分組並寫入審計條目；其他情況都會告訴成員代碼未被接受。超過 Discord 32 字元暱稱上限的角色名稱不再導致暱稱更新失敗，`LINKED_PLAYER_ROLE_ID` 現在也會像其他身分組設定一樣被檢查。

## [2.0.25] - 2026-12-11

### 新增

- 實時玩家列表。設定 `PLAYER_LIST_CHANNEL_ID` 後，機器人會在那裡保留一個貼文，按角色名顯示伺服器名額中有多少玩家線上，以及當前誰線上、誰離線。它每 2 分鐘檢查一次遊戲伺服器（`PLAYER_LIST_REFRESH_MINUTES`），只有在有人上線或下線時才編輯貼文；貼文會註明最後一次變化的時間。線上和離線資訊來自 Console 的玩家目錄，因此"離線"指伺服器知道的其他所有角色。該貼文帶有 Translate 按鈕，並像其他實時貼文一樣需要 `DATABASE_URL`。
- 頻道名稱中的線上人數。設定 `PLAYER_COUNT_CHANNEL_ID`（鎖定的語音訊道很合適）後，機器人會用伺服器的語言把它改名為伺服器名額中的線上玩家數，例如 "🟢 Players online: 12/60"。`SERVER_MAX_PLAYERS` 設定名額（預設 60），`PLAYER_COUNT_CHANNEL_NAME` 可用 `{online}` 和 `{max}` 設定你自己的名稱。Discord 只允許機器人每 10 分鐘給一個頻道改名兩次，因此名稱只在人數變化時更改，且最多每 5 分鐘一次。**請在該頻道上給機器人管理頻道許可權。**
- 統計計數器頻道。設定 `STAT_COUNTERS`（例如 `time,status,players,members,goal,online,messages`）後，機器人會在伺服器頂部建立一個 "📊 Server stats" 分類，每個計數器對應一個鎖定的語音訊道，頻道名稱顯示實時數字：UTC 時間（或 `STAT_COUNTERS_TIME_ZONE`）、遊戲伺服器是否線上、伺服器名額中的線上玩家、Discord 成員數、距目標還差多少成員（`STAT_COUNTERS_MEMBER_GOAL`，或下一個整數）、線上的 Discord 成員、過去 7 天的成員訊息數以及伺服器助力數。成員可以看到但無法加入。名稱跟隨伺服器的語言，每 5 分鐘檢查一次（`STAT_COUNTERS_REFRESH_MINUTES`）；每個頻道只在數字變化時改名，且最多每 5 分鐘一次，符合 Discord 每 10 分鐘兩次改名的限制。用 `STAT_COUNTERS_CATEGORY_ID` 可放到你自己的分類中。需要 `DATABASE_URL`。**請給機器人管理頻道許可權。**
- Discord 中的 Dune 補丁說明。設定 `DUNE_UPDATES_CHANNEL_ID` 後，機器人會從 Dune: Awakening 官方網站讀取 Funcom 的補丁說明，並把每個新更新的完整說明發布到以該更新命名的獨立貼文中：在論壇頻道中是論壇帖（與指南論壇一樣，帶 **Patch notes** 或 **Test client** 標籤），在文字或公告頻道中是下方帶貼文的訊息。它每 30 分鐘檢查一次（`PATCH_NOTES_CHECK_MINUTES`），每個更新只發布一次（即使經過重啟），一開始只發布最新的說明以免刷屏，並在 Funcom 為說明追加熱修復時就地編輯貼文，附一行簡短說明指出新增了什麼。除非設定 `PATCH_NOTES_TEST_CLIENT=off`，否則也包含 Public Test Client 的說明。需要 `DATABASE_URL`。

### 修復

- 在 Pterodactyl 2.0 上更新 egg。更新器不再在 Pterodactyl 2.0 面板上嘗試 Pelican 的 egg 匯入，那會返回 `405` 並在每次啟動時記錄 "Panel: the egg update failed"。現在當 `PTERODACTYL_CLIENT_KEY` 屬於根管理員時（或使用 `PTERODACTYL_ADMIN_USER` 和 `PTERODACTYL_ADMIN_PASSWORD`），它會透過 Pterodactyl 2.0 的 Admin API 更新 egg，否則每個版本提示一次如何手動匯入 egg。

## [2.0.24] - 2026-12-08

### 新增

- 維護不足私信。儀表板現在會每隔約 30 分鐘自動檢查每位成員的基地，當某個基地的水量或發電機剩餘執行時間降到成員的提醒線（10% 水量和 24 小時發電機時間，除非在儀表板的 Upkeep 頁面改過）時，機器人會發一條私信，說明哪個基地需要水或燃料，發電機的話還會說明預計何時耗盡。情況變得危急時（水已用完或發電機只剩約 2 小時）會再發一條；在基地補充之前不會重複。成員可以在 Upkeep 頁面關閉這些私信。私信使用成員的語言，與儀表板的其他提醒一樣需要 `DASHBOARD_URL` 和 `DASHBOARD_API_TOKEN`。
- 伺服器資訊面板跟隨伺服器的真實設定。設定 `DASHBOARD_URL` 和 `DASHBOARD_API_TOKEN` 後，機器人會在啟動時以及每 5 分鐘從儀表板讀取伺服器的實時設定（與儀表板 Server config 頁面相同的讀數，來自 RedBlink Console）。伺服器報告的每項客戶端設定（如領地分段、耐久度、用水量、揹包大小或 `Vehicle.MaxVehiclesPerPlayer`）會替換面板 `Game.ini` 和 `Engine.ini` 步驟以及 `crimson-skies-config.ps1` 中的對應行，伺服器未報告的設定（蘭茲拉德表格、Base Backup Tool 地圖列表、可選的快速建造）保持不變。"Server settings at a glance" 現在根據這些設定和伺服器的 PvP 模式生成，而不是手寫，並列出最多 15 項與遊戲預設值不同的其他伺服器設定（沙蟲、採集、製作等），其餘的用一行指向儀表板的 Server config 頁面。只有當面板顯示的內容變化時才會編輯它（會註明上次更新時間），玩家設定變化時仍會發布 "Player settings updated" 通知。如果無法連線儀表板，資訊面板保持原樣；沒有儀表板設定時，它會像以前一樣顯示寫在機器人裡的設定。
- 員工儀表板上的機器人資料。設定 `DASHBOARD_URL` 和 `DASHBOARD_API_TOKEN` 後，機器人每 5 分鐘向儀表板傳送一些數字：Discord 成員數（及線上人數）、未關閉和未認領的工單、每天及按類別新開的工單、關閉工單的中位時間、建議、進行中的抽獎及其參與數、蜜罐捕獲數、等待處理的員工申請、待傳送的提醒、有等級的成員、每天歸檔和刪除的訊息數以及私人語音房間。只傳送數字，絕不傳送名字、ID、頻道或訊息內容。版主在版主儀表板上看到工單和安全資料，管理員在管理儀表板上看到社群資料。早於 2.0.24 的儀表板在記錄一行日誌後不再傳送。
- `/base` 一眼看清你的基地：每個基地的水位、預計何時用完水（在儀表板看到足夠的用水資料後）以及發電機燃料何時耗盡，需要照料的基地排在前面並標記 ⚠️。它對你繫結的角色使用與儀表板 Upkeep 頁面相同的讀數，除非設定 `public`，否則私下回復。需要 `DASHBOARD_URL` 和 `DASHBOARD_API_TOKEN`。
- 市場價格提醒私信。儀表板 Market planner 關注列表上的價格提醒現在以 Discord 私信發給你：儀表板每隔約 10 分鐘檢查每個關注物品的最低掛單價，當價格跌到你的低價提醒或漲到你的高價提醒時，機器人會私信你物品、價格和你的提醒。每次越過只發一條私信（下次之前價格必須先回到你的區間內），關注的冷卻時間依然有效。可在 Market planner 中關閉。私信使用成員的語言，與儀表板的其他提醒一樣需要 `DASHBOARD_URL` 和 `DASHBOARD_API_TOKEN`。
- 在 Discord 報名社群活動。儀表板社群活動的帖子現在有 **Join**、**Leave** 和 **My status** 按鈕，機器人會用成員的 Discord 語言私下回復每次點選：是否參加或在候補名單上（以及排第幾），何時開始，有多少人參加，以及用於加入日曆的 **Google Calendar** 和 **Apple / Outlook (.ics)** 按鈕。點選 Join 佔用的名額與在儀表板上報名相同，帖子裡的參加人數會在一分鐘內更新。開始前的提醒私信現在有一個 **I can't make it** 按鈕，可將名額讓給候補名單上的下一位成員。需要儀表板 2.0.24 和 `DASHBOARD_URL` + `DASHBOARD_API_TOKEN`。
- 用每位成員的語言發私信。提醒、維護不足和市場提醒私信、工單關閉說明、員工申請回復、蜜罐通知和音樂私信現在都使用成員的語言：在儀表板上選擇的語言，否則是上次與機器人互動時使用的 Discord 語言，再否則是伺服器語言。機器人在新表 `bot_member_locales` 中記住每位成員的語言，該表在啟動時自動建立。`BOT_TRANSLATIONS=false` 仍會讓一切保持英文。公開面板保持英文並帶有 Translate 按鈕。
- 儀表板成員歷史中的 Discord 管理記錄。機器人現在會把 Discord 稽核日誌中的每次封禁、解封、踢出、禁言、解除禁言和 AutoMod 攔截髮送到儀表板，無論是誰執行的（機器人命令、Discord 自帶選單或 AutoMod），這樣員工可以在儀表板 Members 頁面的成員歷史中看到它們。只傳送操作、成員、執行者、原因和時間。需要 `DASHBOARD_URL` 和 `DASHBOARD_API_TOKEN`；早於 2.0.24 的儀表板在記錄一行日誌後不再傳送。**請給機器人 View Audit Log 許可權**（缺少時啟動會記錄警告）；機器人現在還會向 Discord 請求 Guild Moderation 閘道器 intent，無需在 Developer Portal 中開啟任何開關。

### 修正

- 在抽獎上按 **Enter** 可能還會觸發 "This control is no longer available" 回覆；抽獎按鈕現在會被識別為當前有效的控制元件。

## [2.0.23] - 2026-12-08

### 新增

- 可選的快速建造。伺服器資訊面板新增「Optional • Fast build」區塊,其中的三行設定能讓建造和填充快很多(`m_DefaultBuildAndFillTimeInSeconds`、`m_BuildAndFillStartThresholdTimerInSeconds`、`m_BuildableBuildAndFillHoldTimes`)。一鍵指令碼 `crimson-skies-config.ps1` 現在會詢問「Do you want fast build? (y/n)」,只有你回答「是」時才會新增它們。
- 玩家會收到新設定的通知。每當伺服器資訊面板中的玩家設定發生變化,機器人都會在伺服器資訊頻道發布一條「Player settings updated」通知,準確列出改動內容(新增、修改和刪除的行,例如 `Vehicle.MaxVehiclesPerPlayer`:`50` → `100`)以及更新方法:在面板中編輯 `Game.ini`/`Engine.ini`,或重新執行 `crimson-skies-config.ps1`。只保留最新的一條通知;發布新通知時會刪除舊的。2.0.23 首次啟動時會為本版本的改動發布一條通知。
- 向服務狀態報到。設定了 `DASHBOARD_URL` 和 `DASHBOARD_API_TOKEN` 後,機器人每分鐘向儀表板報到一次,這樣儀表板新的 Service status 頁面就能顯示機器人是否已連線 Discord(及其延遲)、它的資料庫是否有回應、Discord 聊天橋是否已連線遊戲的 RabbitMQ,以及音樂播放器是否有音樂伺服器。只傳送狀態標誌和數字。報到失敗只會記錄一次記錄,直到恢復正常。
- 科里奧利風暴階段。風暴面板和 `/storm` 現在按遊戲的實際流程顯示風暴:6 小時的 Communinet 預警、約 9 小時的形成期、約 1 小時的高峰,然後是深漠的清除與重置,每個階段都有自己的時間,並標出當前階段。面板還會說明風暴會清除什麼(深漠中的建築、載具、容器和戰利品;香料田、資源點和興趣點會移動)以及什麼是安全的(角色、技能、哈加盆地的基地以及存放在深漠以外的一切),並在清除後的幾個小時內顯示「Deep Desert reset: new layout」。
- 沒有控制台時的風暴時間。當控制台沒有報告科里奧利週期或無法連線時,風暴面板、`/storm`、提醒、倒計時頻道和 AI 回答會改用每週重置時間表(新增 `STORM_FALLBACK_SCHEDULE`,預設 `tue 10:00` UTC,適用於官方北美伺服器;歐洲為 `tue 05:00`;`off` 表示關閉)。

### 變更

- 風暴以深漠清除時間為準計算。控制台的科里奧利時間是深漠重置的時間;風暴現在會在此之前約 10 小時開始形成,而不再顯示為一個 24 小時的時間窗。風暴提醒會在形成期之前發出,並說明深漠何時被清除;風暴期間倒計時頻道顯示「Storm now, wipe in 5h」;AI 關於風暴的回答和科里奧利資料(`/dune`)涵蓋各個階段、官方重置時間以及會被清除的內容。
- AI 會自己回答遊戲問題,不再讓玩家去查 wiki。在遊戲聊天中被問到「when was Chapter 2 for Dune: Awakening released?」時,它現在會回答 2025 年 9 月 11 日(隨 1.2 更新一起推出)。以前遊戲 wiki 搜尋會傳送整個問題(「Chapter 2 Dune Awakening released」),wiki 什麼也找不到;現在會去掉遊戲名和「released」並用帶編號的名稱(「Chapter 2」)重試,並且 AI 被告知絕不要讓人去看 wiki 或讓人自己搜尋。
- 可用於回答的內容多得多。機器人現在內建整個 Dune: Awakening wiki 的快照(awakening.wiki 上每篇文章的開頭部分,遠超 1,500 頁:地點、物品、武器、載具、NPC、合約、旅程和更新),即使線上 wiki 很慢或無法使用也能使用;對於修補和更新相關的問題,它會讀取遊戲在 Steam 上的官方新聞(修補說明、緊急修正、更新公告);它內建的遊戲資料現在也知道遊戲和每次更新的發布時間:發售(Head Start 2025 年 6 月 5 日,正式發售 2025 年 6 月 10 日)、第 1 至 3 章、1.4 更新(自建伺服器)、1.5 更新(主機版發售和單人模式)、1.6 更新 Blood and Ice(Polar Sink,2026 年 12 月 1 日)、角色轉移以及每個 DLC 包。快照頁面只在有人詢問機器人時才會用到,絕不會主動回答。
- 伺服器資訊面板中的新客戶端設定。`Game.ini` 現在還包括 Base Backup Tool 的地圖限制(含 Polar Sink,`PolarCap_1`)以及 DuneGameMode 部分(耐久損耗減半、用水減半、風暴中用水加倍),與領地、揹包和 Landsraad 設定並列。
- `Engine.ini` 步驟回來了:`[ConsoleVariables]` 加上 `Vehicle.MaxVehiclesPerPlayer=100`,玩家最多可擁有 100 輛載具。一鍵指令碼會設定它(替換任何舊值)而不是刪除它,「Server settings at a glance」會列出載具上限、生存設定和可選的快速建造。

## [2.0.22] - 2026-12-07

### 新增

- `/profile` 從遊戲伺服器顯示更多角色資訊：每條專精路線的等級與你擁有的基石數量、與其他生命狀態並列的凍傷層數，以及新的 **Collection** 區段，顯示你的研究進度、已解鎖的外觀數量，以及有多少載具處於載具備份或已存放待取回。需要 2026 年 12 月以後的 RedBlink 控制台（v1.4.75 或更新）；舊版控制台未提供的內容不會顯示。

### 修正

- 翻譯後的回覆不再把一行的後半段留成英文：以「 · 」連接多個部分的行（例如 `/profile` 的活動行）現在會逐段翻譯。

## [2.0.21] - 2026-12-07

### 變更

- 指南偵察員發布的每篇指南現在都是完整撰寫的指南，和機器人自己的指南一樣：使用 `##` 小節、編號步驟、清單以及**粗體**的名稱和數字，而不是頁面標題清單加一個「閱讀完整指南」連結。AI 模型（`CHATBOT_AI`）每次寫幾個小節，因此長頁面也能完整涵蓋，而且只有每個部分都寫成功時才會發布指南（失敗三次的頁面會被略過）。沒有 AI 模型或設定了 `GUIDE_SCOUT_AI=off` 時，偵察員不再發布只有連結的摘要；新指南會等到 AI 能寫時再發布。CPU 使用量與 2.0.20 相同：每次檢查寫一篇，首次檢查在啟動 20 分鐘後。
- 17 篇新撰寫的指南涵蓋了偵察員找到的每篇 Method 指南，遊戲指南總數達到 74 篇：Testing Stations 136（火焰）、195（毒素）、24（黑暗）、89（輻射）、152（電擊）和 The Old Quarry 的最佳配裝，全部五個職業的職業指南，主線第 2 幕（A Sign From Above、Water Fat、The Jackal、Searching for Answers）以及將謎題答案作為劇透的 The Great Convention 第 3、4、5 幕，Lost Harvest DLC 的每個任務，Arrakeen 和 Harko Village 社交中心的合約，每個 Landsraad 擊殺任務的刷取地點，Gun Parts、Blade Parts 和 Sinkcharts 交付任務，The Old Quarry 武器和護甲排名，以及最佳獨特載具零件。角色創建、快速旅行（現附世界地圖）和 Trials of Aql 指南也得到了擴充。
- 偵察員在 2.0.19 和 2.0.20 中發布的僅含連結的貼文會在下次啟動時被取代。頁面現已被撰寫指南涵蓋的貼文會原地變成該指南（同一討論串、同一論壇），如果該指南在另一個論壇則會被刪除；已結束活動的貼文（Scourge 活動、CHOAM 打撈權）會被刪除；其他所有僅含連結的貼文會進入佇列，由 AI 原地重寫。刪除需要指南論壇中的「管理討論串」權限；沒有該權限時，機器人會記錄日誌並在下次啟動時重試。

## [2.0.20] - 2026-12-06

### 新增

- 給成員的使用指南。將 `HOW_TO_CHANNEL_ID` 設為一個論壇頻道，機器人就會發布 19 篇介紹如何使用機器人和儀表板的指南，附上 **How-to** 標籤，並像遊戲指南一樣保持更新：從這裡開始（機器人有管理討論串權限時置頂）、用 Link Account 按鈕連結遊戲角色、登入儀表板、你的個人資料、排行榜和每週獎勵、轉移 Solaris 與賭場、即時地圖、即時聊天與遊戲內 AI、和機器人對話、提醒與風暴警報、抽獎、降臨節日曆與賽季、撲克、等級、語音房間與音樂、客服單、建議與路線圖、語言與翻譯、儀表板導覽，以及所有成員指令速查表。指向儀表板頁面的連結使用 `DASHBOARD_URL`，連結、客服單、身分組等頻道透過你已有的頻道設定來提及，因此指南會指向你自己的伺服器；未設定的內容會顯示為一般文字。指南偵察員絕不會在這個論壇發文。
- 每次更新都會讓機器人的 Pterodactyl egg 保持最新。設定 `PTERODACTYL_URL` 和應用程式 API 金鑰（`PTERODACTYL_APPLICATION_KEY`）後，每個新版本不只會更新伺服器的啟動指令和 Docker 映像，也會更新 egg 本身：新設定會帶著預設值出現在 Startup 分頁，改過的說明、預設值和規則會重新整理，已不存在的設定會被移除，安裝腳本和映像也會跟著版本更新。egg 的說明會顯示它對應的版本，你已經設定的值絕不會被改動。在 Pelican 面板上由 API 直接完成（給金鑰 Eggs 讀寫權限）。Pterodactyl 的 API 無法編輯 egg，所以在那裡更新會以 `PTERODACTYL_ADMIN_USER` 和 `PTERODACTYL_ADMIN_PASSWORD` 登入面板管理後台（如果帳號啟用了雙重驗證，還需要驗證器密鑰 `PTERODACTYL_ADMIN_TOTP_SECRET`），在 Nests 中匯入新 egg，檢查結果後登出。為此面板的 reCAPTCHA 必須關閉。沒有管理員登入時，新 egg 會儲存為 `.arrakis/pterodactyl-egg.json`，主控台每個版本提示一次有哪些不同。只會改動機器人自己的 egg，登入失敗最早 6 小時後才會重試，`PTERODACTYL_EGG_SYNC=false` 則完全不動 egg。在 Pterodactyl 上，請手動匯入一次 2.0.20 的 egg，讓新的管理員設定出現；之後每次更新都會自動完成（從下次伺服器重新啟動開始）。
- 加工冰排行榜。`/leaderboard ice` 依加工冰（隨身攜帶加上所擁有基地中儲存的）為玩家排名，並在每列顯示明細。設定 `LEADERBOARD_ICE_CHANNEL_ID` 後，機器人也會在該頻道維護一則即時貼文。遊戲版本沒有加工冰的伺服器會看到一則簡短提示，而不是空的排行榜。
- 頂級基地建造者排行榜。`/leaderboard builders` 依所擁有基地中的建築構件數、其次依已放置物件（機器、儲存、家具）為玩家排名，並顯示每人擁有的基地數量。基地只計入其擁有者，從不計入共同擁有者。設定 `LEADERBOARD_BUILDERS_CHANNEL_ID` 可取得即時貼文。
- `/factions` 用一條橫條顯示有多少玩家屬於 Atreides、Harkonnen 或中立：左邊綠色是 Atreides，中間白色是中立，右邊紅色是 Harkonnen，並顯示各自的人數與比例。資料來自儀表板（需要 `DASHBOARD_URL` 和 `DASHBOARD_API_TOKEN`），每個角色依陣營聲望較高的家族計算；沒有聲望或兩邊相同則算中立。`private:true` 只對你顯示。

### 變更

- 遊戲聊天頻道會被清理。每個橋接頻道執行一次，機器人會刪除自己在 2.0.19 之前發出的舊式轉發訊息（`**[Hagga Basin] Keane:** text`），讓頻道只顯示帶玩家名稱和頭像的新樣式。成員的訊息、新的 Webhook 訊息和機器人的其他貼文都不會動。需要 PostgreSQL 來記住某個頻道已經清理完畢；清理在啟動後於背景進行，並在日誌中記錄刪除了多少行。在該頻道給機器人「管理訊息」權限會快很多。`CHAT_BRIDGE_CLEANUP=off` 可略過。
- 誘捕頻道現在的運作方式和知名的 honeypot 機器人一樣。預設會**踢出**在誘捕頻道發文的人（軟封鎖：封鎖後立即解除），讓 Discord 一併刪除此人最近一小時在所有頻道發的內容，等帳號安全後還能重新加入。`HONEYPOT_ACTION` 現在可選 `softban`（預設，也可寫 `kick`）、`ban`、`timeout` 或 `log`；`HONEYPOT_DELETE_MINUTES` 設定刪除多久以內的訊息（預設 60，最多 7 天，0 表示保留）。動手前，機器人會私訊告訴成員他被抓到了，以及如何保護被盜的帳號（`HONEYPOT_DM`，預設開啟；`HONEYPOT_REINVITE_URL` 會在踢出私訊中加入重新加入的連結）。`HONEYPOT_TIMEOUT_FIRST=true` 會先禁言一小時，重新加入後仍然有效；`HONEYPOT_FORWARD_MESSAGE=true` 會把他發的內容轉發到紀錄頻道。在誘捕頻道使用其他機器人斜線指令的成員也會被抓到。
- 誘捕頻道的警告更簡短了：一行說明在這裡發文的後果，以及一個計數按鈕（**Kicks: 12**、**Bans: 3**…），每抓到一次就更新，仍可開啟完整狀態。紀錄會列出成員（不會提及對方）、帳號建立時間和加入時間，以及哪些操作失敗。封鎖會附上 **Unban** 按鈕，一天內有效，供擁有「封鎖成員」權限的管理團隊使用。管理團隊和伺服器擁有者在誘捕頻道發文會被記錄而不是忽略，並收到成員私訊的預覽。
- egg 的每個設定現在都可以在伺服器的 Startup 分頁中檢視和編輯，包括以前只有面板管理員看得到的權杖、密碼和金鑰，讓你能在面板裡管理機器人的全部設定。任何有該伺服器 Startup 權限的人都能讀取它們，所以只把這個權限給你願意託付機器人憑證的人。
- 每個 Discord 排行榜都顯示所有人。即時排行榜貼文在超過十名玩家時會有「上一頁」「下一頁」「最後一頁」按鈕；點擊會在該頁開啟完整排行榜的個人私密副本，因此翻頁不會讓其他人看到的共享貼文變動。在 `/leaderboard` 回覆上，現在任何人都可以按頁碼按鈕：執行指令的成員會在原處翻頁，其他人會收到私密副本，即使回覆的控制項已過期。

### 修正

- 轉發的遊戲聊天中的玩家頭像不再悄無聲息地失效。啟動時，機器人會檢查控制面板是否提供頭像（`<DASHBOARD_URL>/api/assets/chat-avatars/001.png`），並在日誌中寫出「Player icons are on」或無法載入的確切原因：404（控制面板早於 2.0.19 或 `DASHBOARD_URL` 錯誤）、重新導向、被控制面板前方的服務（如 Cloudflare）攔截，或無法連線。它也會說明因缺少 `DASHBOARD_URL`、PostgreSQL 或 Webhook 而關閉頭像的情況，並在 PostgreSQL 無法儲存玩家頭像時發出警告。
- 機器人不再一直卡在 CPU 上限。2.0.19 的指南偵察會在每次啟動後和每次檢查時讓 AI 模型（`CHATBOT_AI`）寫最多 3 篇長指南，每篇最多佔滿 CPU 10 分鐘；而且即使伺服器只限 2 個核心（Pterodactyl 的「CPU 上限 200%」），模型也會使用 8 個 CPU 執行緒，多出的執行緒只會互相等待，讓 CPU 一直頂在上限。現在模型的執行緒數會跟隨伺服器的 CPU 上限（`CHATBOT_AI_THREADS=auto`，新的預設值：比伺服器可用核心數少一個，最多 8 個；更大的數字會降到上限），AI 每次檢查只寫一篇指南，工作也更短（最多 5 分鐘），第一次檢查在啟動 20 分鐘後進行，已寫好但未能發布的指南會在下次發布，而不是重新寫。`GUIDE_SCOUT_AI=off` 保留偵察，但發布附連結的摘要，而不是 AI 寫的內容。

## [2.0.19] - 2026-12-06

### 新增

- 滿是 Dune: Awakening 攻略的攻略論壇。將 `GUIDES_CHANNEL_ID`、`GAME_TIPS_CHANNEL_ID`、`BUILDS_CHANNEL_ID`、`CRAFTING_CHANNEL_ID` 和 `RESOURCES_CHANNEL_ID` 設為你的論壇頻道，機器人就會發布 57 篇完整攻略，適用於遊戲 1.6.0 版，每篇一則論壇貼文：guides 中有阿克爾試煉、Polar Sink 劇情、測試站、每位職業導師的任務線、深沙漠生存與路線、蘭茲拉德議會和 Lasgun；game-tips 中有生存、沙蟲、風暴、陣營、稅收、PvP 和寒冷；builds 中有角色配裝、專精和基地建造；crafting 中有強化、最好的武器、護甲和工具以及每種載具；resources 中有水、香料、每種礦石、Polar Sink 材料和每種製作零件的取得地點。貼文包含步驟、地點和數據，附有標籤，攻略更新時會就地編輯。被刪除的貼文不會再次發布。
- 機器人會持續尋找新攻略。每 6 小時（`GUIDE_SCOUT_HOURS`）它會在網路上搜尋尚未發布的 Dune: Awakening 攻略，並在合適的論壇發布最多 3 篇（`GUIDE_SCOUT_POSTS_PER_RUN`），附 **New** 標籤。開啟機器人的 AI（`CHATBOT_AI`）時，每篇都是機器人用自己的話寫成的完整攻略；未開啟時，則是攻略內容摘要加上連結。`GUIDE_SCOUT=off` 可關閉此功能。攻略貼文會在結尾以一小行註明參考的網站；`GUIDE_SOURCES=off` 可隱藏這一行。
- 翻譯任何訊息。在訊息上按右鍵（或長按）→ **應用程式** → **Translate**，即可看到以你的 Discord 語言顯示的私人副本。該選項也以你的語言命名（Übersetzen、Traduire、Traducir…）。機器人自己的貼文會立即從其目錄翻譯；成員的訊息使用機器人的 AI 模型（`CHATBOT_AI`）。當 AI 關閉或忙碌時，你會改為收到一則簡短說明和 **Open in Google Translate** 連結。翻譯不會提及任何人。
- Discord AutoMod 規則。設定 `AUTOMOD_RULES=on`，機器人會在你的伺服器中建立並維護 AutoMod 規則：Discord 的辱罵與色情內容清單、垃圾訊息偵測、具防突襲保護的提及洗版（`AUTOMOD_MENTION_LIMIT`，預設 6）、通往其他伺服器的邀請連結（`AUTOMOD_BLOCK_INVITES`，你自己的邀請仍然允許，`AUTOMOD_INVITE_ALLOW` 可再加入更多）以及你自己的 `AUTOMOD_BLOCKED_WORDS`。`AUTOMOD_ALERT_CHANNEL_ID` 會把 Discord 的警示傳到管理頻道，管理員身分組（或 `AUTOMOD_EXEMPT_ROLE_IDS`）不受限制。管理員手動建立的規則永遠不會被更動；`AUTOMOD_RULES=remove` 會刪除機器人的規則。需要「管理伺服器」權限。
- 一鍵套用伺服器設定。伺服器資訊面板中有一個 `crimson-skies-config.ps1` 檔案：關閉遊戲，在檔案上按右鍵並選擇 **用 PowerShell 執行**。它會備份 `Game.ini` 和 `Engine.ini`（在旁邊存成 `.bak` 檔），把伺服器的各個區段寫入 `Game.ini`（取代舊副本），移除舊版面板要求加入的行，並從 `Engine.ini` 移除 `Vehicle.MaxVehiclesPerPlayer`。它與面板顯示的設定來自同一來源，因此兩者始終一致。

### 變更

- 遊戲內聊天在 Discord 中看起來就像真正的對話。現在每一行都顯示在玩家自己的名字和發言地點下，例如 **Keane · Hagga Basin** 或 **Keane · Proximity**，並帶有玩家專屬的 Dune 圖示，而不是機器人在每行前加上的粗體 `[Hagga Basin] Keane:` 前綴。同一位玩家連續發送的行會像一般 Discord 訊息一樣分組。機器人為每個橋接頻道使用一個 Webhook，因此請在那裡給它 **管理 Webhook** 權限；沒有該權限或設定 `CHAT_BRIDGE_WEBHOOKS=off` 時，機器人會以 ``**Keane** `Hagga Basin` text`` 的形式發布。每位玩家第一次在遊戲聊天中發言時，會隨機獲得 120 個原創 Dune 圖示之一（沙蟲、晶牙匕、撲翼機、雙月、重擊器、香料噴發等，共六種配色）。機器人會記住它，所以圖示不會改變，也不會有兩位玩家共用同一個。圖示由儀表板（`DASHBOARD_URL`）提供，並記錄在 PostgreSQL 中；缺少任一項時，玩家會使用一般的預設頭像。
- 來自 Polar Sink 地圖（`PolarCap_1.0`）的聊天現在標示為 **Polar Cap**，而不是原始地圖名稱。
- Crimson Skies 現在在深沙漠開放 PvP。FAQ 面板寫明了這一點（「PvE + Deep Desert PvP」），「Crimson Skies 是 PvP 還是 PvE？」的回答說明在深沙漠中其他玩家可以攻擊你，聊天機器人也會據此回答「這個伺服器是 PvP 嗎？」。
- 伺服器資訊面板顯示新的玩家設定：`Game.ini` 現在只包含 BuildingSettings（9 個領地區段、Base Backup Tool 30 分鐘限制、建造限制上限關閉）、InventorySystemSettings（80 格、500 容量）和 LandsraadSettings 區段。`Engine.ini` 步驟已移除，舊的 50 輛載具那一行也一併移除，因此適用遊戲預設的載具上限。新的「伺服器設定一覽」區段以淺白的文字總結這些設定，包括蘭茲拉德議會（7 天週期、3 項法令、玩家投票與領地控制開啟、每週期 2 個控制點、前 5 名公會、最多 3 個進行中的合約，每日獎勵 70，任務目標 56,000）。

### 修正

- 風暴倒數頻道不再洗版活動紀錄。以前機器人每次重新命名 `STORM_COUNTDOWN_CHANNEL_ID` 頻道時，都會有一筆來自 Discord 稽核紀錄的「ChannelUpdate」項目被轉送到活動紀錄頻道。現在機器人會略過自己對該頻道的重新命名；其他人對該頻道的變更以及所有其他頻道更新仍會被記錄。

## [2.0.18] - 2026-12-05

### 新增

- PvP 排行榜。`/leaderboard pvp` 依據遊戲主控台記錄的戰鬥歷史（與 `/profile` 顯示的數字相同），按 PvP 擊殺數為玩家排名，並顯示他們的死亡數和 K/D 比。只計算玩家之間的戰鬥：死於風暴、沙蟲或自身失誤都不算，從未參加過 PvP 戰鬥的玩家不會列出。設定 `LEADERBOARD_PVP_CHANNEL_ID` 後，機器人也會在該頻道維護一則即時 PvP 貼文，和其他即時排行榜一樣，排名一變動就原地編輯。和機器人的其他部分一樣會被翻譯。
- 機器人一開始就懂 Dune: Awakening。內建回答涵蓋載具（Sandbike、Treadwheel、Buggy、Sandcrawler 以及 Scout、Assault 和 Carrier 撲翼機）、地區（Hagga Basin、深漠、Polar Sink、Arrakeen、Harko Village）、科里奧利風暴、沙蟲、香料、水和蒸餾服、高溫、護盾、Solari、陣營、蘭茲拉德和五大專精，在 Discord 和遊戲聊天中都適用。
- 網路查詢會先搜尋 Dune: Awakening wiki（awakening.wiki），再搜尋沙丘世界觀 wiki 和維基百科，因此遊戲問題會得到遊戲裡的答案。`CHATBOT_GAME_WIKI_URL` 可以變更它，設為 `none` 則關閉。
- `/dune` 是 Dune: Awakening 速查指令。開始輸入主題（載具、地區、科里奧利風暴、沙蟲、香料、水、護盾、陣營、職業等），機器人會用其 AI 所用的相同內建資料回答。加上 `private` 則只有你能看到回答。
- 抽獎。工作人員用 `/giveaway start` 開始抽獎，填寫獎品、持續時間（最長 60 天）和得獎人數。成員按下 **參加** 即可參與，再按一次即退出。時間到後，機器人隨機抽出得獎者，將貼文標為已結束並提及他們。`/giveaway end` 提前結束，`/giveaway reroll` 再抽一名得獎者，`/giveaway list` 顯示進行中的抽獎。
- 頻道列表中的風暴倒數。設定 `STORM_COUNTDOWN_CHANNEL_ID` 後，機器人每 10 分鐘會用伺服器語言把該頻道改名為距下次科里奧利風暴的剩餘時間，例如「🌪️ 風暴還有 2d 4h」。機器人需要該頻道的管理頻道權限。
- 每週競賽結果。設定 `WEEKLY_RECAP_CHANNEL_ID` 後，每當 Solaris 競賽或地城競賽的一週結束，機器人會在那裡發布一次該週的得獎者和獎品。`WEEKLY_RECAP_ROLE_ID` 可以在每次發布時提及一個身分組。
- 在排行榜上找到自己。`/leaderboard solaris`、`playtime` 和 `pvp` 可填寫 `player` 名字，開啟該角色所在的頁面，並顯示一行說明其排名。輸入部分名字即可。
- `/leaderboard halloffame` 從儀表板新的名人堂中顯示每週奪冠次數最多的角色以及最近四週的得獎者。

### 修正

- AI 不再從其他遊戲和電影中編造答案。在遊戲聊天中被問到「偵察撲翼機是什麼？」時，它曾說那是星際大戰的飛行機車。聊天機器人、遊戲內的 **Arrakis** AI 和工單助手現在會把每個問題都當作關於 Dune: Awakening 的問題，除非明顯是在問別的東西；當沒有依據時，它們會說不知道，而不是亂猜。
- 斜線指令在 2.0.17 中停止更新：由於 `/player` 加上翻譯後的描述超過了 Discord 每個指令 8000 字元的上限，Discord 以 "Command exceeds maximum size (8000)" 拒絕了整個指令清單。它的幾則重複選項描述現在更短了（"Dune player ID."、"Confirm this action."、"Console confirmation phrase."），使其回到上限以內，並且現在有測試會檢查每個指令在每種語言下的大小，確保這種問題不會再發布出去。

## [2.0.17] - 2026-12-04

### 新增

- Discord 即時排行榜貼文，每個排行榜都有自己的頻道。設定 `LEADERBOARD_SOLARIS_CHANNEL_ID`、`LEADERBOARD_DUNGEONS_CHANNEL_ID` 和 `LEADERBOARD_PLAYTIME_CHANNEL_ID` 後，機器人會把每個排行榜發到對應頻道，並透過編輯同一則貼文保持更新，成員不必使用指令就能看到誰排在前面。Solari 貼文顯示本週競賽（獎品和上週得主）以及含銀行、隨身和基地存放明細的歷史前 10 名；地城貼文顯示每週通關競賽和最快通關紀錄；遊戲時數貼文顯示遊戲時間最長的十個角色。機器人每 2 分鐘檢查一次（`LEADERBOARD_REFRESH_MINUTES`，1 到 60），只有排名變動時才編輯貼文。未設定頻道的排行榜為關閉。貼文帶有 Translate 按鈕，被刪除的貼文會在下次檢查時重新發布。
- `/leaderboard playtime` 依總遊戲時數為所有角色排名，每頁十個，和機器人的其他部分一樣會被翻譯。

### 變更

- AI 回答不再顯示來源。聊天機器人、遊戲內的 **Arrakis** AI 和工單助手仍會上網查找最新資訊，但回答結尾不再附上「來源」一行或原網站的連結。天氣、字典、Steam 和匯率回答也拿掉了來源行，機器人從聊天中學到的回答也不再連回原始訊息。新聞標題仍然連結到對應文章。
- 由於遊戲聊天無法提及任何人，遊戲內 AI 回答不再在玩家名稱前加 **@**。現在回答在遊戲內和地圖的 Discord 橋接頻道中都顯示為「[Arrakis AI] 玩家名稱 …」。

### 修正

- 當機器人無法連線到遊戲時，綁定遊戲角色不再卡住。無論是轉接器權杖錯誤、轉接器關閉還是伺服器當機，**綁定**、**驗證**和**解除綁定**現在都會回覆一則簡短訊息，說明遊戲伺服器的綁定服務目前無法使用，而不是通用的「此互動失敗」錯誤。`ADAPTER_TOKEN` 在送出前也會被整理（移除空白、多餘的引號和誤貼的 `Bearer ` 前綴），機器人啟動時會檢查一次權杖，若 Console 拒絕，會記錄一則指明 `DUNE_DISCORD_ADAPTER_TOKEN` 的清楚警告。新訊息和機器人的其他部分一樣會被翻譯。

## [2.0.16] - 2026-12-04

### 新增

- `/profile` 顯示更多角色資訊。新的**戰鬥與活動**區塊會依據 Console 記錄的戰鬥歷史列出你的 PvP 擊殺數、PvP 死亡數和 K/D 比，以及你的地城通關次數和總遊戲時數。**貨幣**新增你攜帶的加工冰（遊戲更新 1.6.0），**生命徵象**新增帶有**中暑**標記的熱衰竭，以及在遊戲開始儲存後顯示的寒冷條和凍傷階段。新增的內容和機器人的其他部分一樣會被翻譯。
- `/leaderboard solaris` 中的每週 Solaris 競賽現在會說明銀行、隨身攜帶和基地存放的 Solaris 都會計入，並且遊戲中的玩家每 30 秒檢查一次。儀表板現在每 30 秒重新讀取所有線上玩家，因此每週排名能跟上玩家在兩次完整更新之間賺到的錢。

### 修正

- 更新監督程式不再每隔幾分鐘就在主控台刷出 "Up to date"。它只在機器人啟動時顯示一次 "Up to date"，之後只在版本變更時再顯示；沒有發現新內容的檢查保持安靜。發現的更新、安裝和失敗的檢查仍會像以前一樣記錄。

## [2.0.15] - 2026-12-04

### 新增

- 在遊戲裡直接問 AI。在地圖聊天中以 **Arrakis** 加上問題開頭傳送訊息，例如「Arrakis 下一場風暴什麼時候來？」，機器人的聊天機器人會在片刻後於同一個地圖聊天中回覆你，並帶有 **[Arrakis AI]** 標記。它知道 Discord 聊天機器人知道的一切：常見問題、工作人員教過的與學到的回答、指令清單、風暴、伺服器狀態、Solari 排行榜、網路搜尋，以及在 `CHATBOT_AI` 開啟時機器人自己的 AI 模型。問題和回答也會顯示在該地圖的 Discord 橋接頻道中。它在 `CHAT_BRIDGE_ROUTES` 中的地圖上運作，只要聊天橋接和聊天機器人開啟就會開啟；設定 `GAME_CHAT_AI=off` 可關閉。每位玩家每 15 秒可提問一次（`GAME_CHAT_AI_COOLDOWN_SECONDS`），每張地圖每分鐘最多 6 則回答（`GAME_CHAT_AI_PER_MAP_PER_MINUTE`）。`GAME_CHAT_AI_TRIGGER`、`GAME_CHAT_AI_TAG` 和 `GAME_CHAT_AI_MAX_LENGTH`（400 字元）可變更喚醒詞、標記和回答長度。設定 `GAME_CHAT_AI_GUILD_CHAT=on` 後，它也會在公會聊天中回答（遊戲中公會聊天和隊伍聊天是同一個），只在該公會的聊天中回答，且絕不會把公會聊天貼到 Discord；這需要 `chat.guild.*` 的寫入權限和 `chat.intercept` 的讀取權限。附近聊天和密語永遠不會回答。
- 每則更新紀錄貼文都有 **Translate · Übersetzen · Traduire** 按鈕。更新紀錄論壇中的版本貼文、其說明的每個部分以及 `/changelog` 現在都有這個按鈕，按下後會以你的 Discord 語言私下顯示整個版本的副本。說明來自控制台的已翻譯版本說明；控制台尚未翻譯的版本，會在 `CHATBOT_AI` 開啟時由機器人自己的 AI 模型翻譯（每個版本第一次按下可能在 CPU 上需要幾分鐘，之後立即顯示），否則以英文顯示並附一行說明。現有版本貼文會在機器人下次啟動時透過原地編輯加上按鈕，因此不會重新發布任何內容。
- 機器人的 README 現在附上了我們的社群 Discord 連結：[discord.gg/crimsonskies](https://discord.gg/crimsonskies)。

### 修正

- 自動貼文上的 **翻譯** 按鈕現在會以你自己的語言在私人副本結尾附上說明。以前，使用西班牙文、日文等新語言的成員看到的這則說明是法文。

## [2.0.14] - 2026-12-03

### 新增

- `/advent` 在 Discord 中顯示控制台的聖誕降臨曆：今天的小門與免費遊戲禮物、下一扇門何時開啟（12 月 1 日至 25 日，每天美國東部時間午夜 12 點）、仍可領取的先前禮物，以及到控制台領取的按鈕。禮物會在登出遊戲後一兩分鐘內送達遊戲。與 `/roadmap` 一樣需要 `DASHBOARD_URL`。
- 機器人新增 10 種語言。除了英文、德文和法文，現在還能以中文（簡體與繁體）、義大利文、日文、韓文、波蘭文、葡萄牙文（巴西）、俄文、西班牙文（西班牙與拉丁美洲）和土耳其文回覆。Discord 的更多語言將在之後的版本加入。每位成員都會以自己 Discord 設定的語言收到指令回覆、按鈕、選單、表單和自動完成建議，斜線指令的說明也會在 Discord 的指令選擇器中以該語言顯示。自動貼文上的 **翻譯** 按鈕同樣支援這些語言。Discord 語言不在清單中的成員會收到伺服器的語言，其次是英文。設定 `BOT_TRANSLATIONS=false` 仍會讓所有回覆維持英文。
- 更快的自動更新。更新監督程式現在每 2 分鐘檢查一次 GitHub（`AUTO_UPDATE_INTERVAL_MINUTES` 取代 `AUTO_UPDATE_INTERVAL_HOURS`；新設定未設時，舊設定仍然有效）。沒有 `AUTO_UPDATE_GITHUB_TOKEN` 時最多每 5 分鐘檢查一次，因為 GitHub 每台伺服器每小時只允許 60 次匿名請求；有權杖時，沒有變化的回應不計成本。達到 GitHub 速率限制時，它會等到 GitHub 的重設時間，而不是再次詢問。控制台的版本訊號改為每 10 秒讀取一次，而非 30 秒。
- 機器人可以自己接收 GitHub 的版本發布 Webhook。在面板中替機器人伺服器分配第二個連接埠，設定 `AUTO_UPDATE_WEBHOOK_PORT` 和 `UPDATE_WEBHOOK_SECRET`，並將機器人儲存庫的發布 Webhook 指向它：機器人會在發布後幾秒內更新，不必經過控制台。只有來自機器人自身儲存庫的已簽署發布傳送才會觸發檢查，發布內容仍會照常驗證。
- 更新支援 Pterodactyl 面板。有了 `PTERODACTYL_URL` 和應用程式 API 金鑰（`PTERODACTYL_APPLICATION_KEY`，Servers 讀寫權限），監督程式會讓伺服器的啟動指令和 Docker 映像檔與所安裝的每個版本的 egg 保持一致，其他設定一律不動。有了用戶端 API 金鑰（`PTERODACTYL_CLIENT_KEY`），它還會重新啟動伺服器一次讓變更生效。由於 Pterodactyl 無法透過 API 編輯 egg，新版 egg 增加的變數會在主控台中列出。機器人本身永遠看不到這些金鑰。

### 修正

- 客服單評價表單現在接受成員自己語言的「是」和「否」（「Ja」、「Nein」、「Oui」、「Sí」、「はい」等）。以前只接受英文單字，德文的「Nein」還塞不進欄位。

### 升級

- 匯入新的機器人 egg 以啟用每 2 分鐘的更新檢查（它以 `AUTO_UPDATE_INTERVAL_MINUTES` 取代 `AUTO_UPDATE_INTERVAL_HOURS`），並設定 `AUTO_UPDATE_GITHUB_TOKEN`。新的監督程式會在本次更新後的下一次重新啟動時開始運作。

## [2.0.13] - 2026-12-02

### 新增

- 機器人支援德文和法文。它會以每位成員 Discord 設定的語言回覆：指令回覆、按鈕、選單、表單和自動完成建議會以英文、德文或法文顯示。使用其他 Discord 語言的成員，若伺服器語言是德文或法文就收到該語言，否則收到英文。斜線指令的說明在 Discord 的指令選擇器中也有德文和法文，而指令名稱對所有人都相同。機器人自行發的貼文維持英文（見下方的翻譯按鈕），版本發布貼文和圖片卡片也一樣。設定 `BOT_TRANSLATIONS=false` 可讓所有回覆維持英文。
- 機器人的自動貼文新增 **翻譯** 按鈕。面板（規則、常見問題、身分組、客服單、音樂、語音等）、風暴警報和歡迎訊息現在都有 **Translate · Übersetzen · Traduire** 按鈕，會以你的 Discord 語言私下顯示該貼文的副本。現有面板會在機器人下次啟動時加上按鈕。
- `/leaderboard dungeons` 和 `/leaderboard solaris` 在頂端顯示本週競賽：本週地城通關次數最多（或賺取 Solaris 最多）的三個角色、每個名次的獎品，以及上週的優勝者、他們贏得的 Solaris 和是否已發放。與 Discord 提醒一樣需要 `DASHBOARD_URL` 和 `DASHBOARD_API_TOKEN`。
- AI **客服單助手** 會在支援客服單中搶先回覆成員。它會讀取客服單表單，並立即根據常見問題、工作人員教過的回答、指令清單和網路搜尋作答，在 `CHATBOT_AI` 開啟時使用聊天機器人自己的 AI 模型。每則回答都有 **聯絡工作人員** 按鈕和 **已解決，關閉客服單** 按鈕。當它幫不上忙、成員要求真人（英文、德文或法文）、給出最後一則回答後（`TICKET_ASSISTANT_MAX_REPLIES`，預設 4），或工作人員一回覆或認領客服單時，它就會把客服單交給工作人員：提及一次工作人員身分組，把客服單卡片標記為 **等待工作人員**，之後即使重新啟動也不會再於該客服單回覆。玩家檢舉會直接交給工作人員（`TICKET_ASSISTANT_SKIP_CATEGORIES`）。預設關閉：設定 `TICKET_ASSISTANT=true`。助手開啟期間，聊天機器人不再回覆客服單頻道中的提及。

### 變更

- `/leaderboard solaris` 會計入玩家擁有的基地中存放的 Solaris 硬幣，在銀行與隨身 Solaris 旁顯示為「基地中」。共同擁有的基地只計入擁有者，因此不會重複計算。
