# Arrakis Control Bot リリースノート（日本語）

<!-- docs/changelog/bot.md の翻訳です。原文と同じセクションと同じ項目数にしてください。違う場合、この翻訳は使われません。 -->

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

### 変更

- サーバーのワイプ後に Discord のチャットをゲームに戻す方法。ゲームサーバーのワイプや再インストールでブリッジのチャットペルソナがゲームデータベースから消えると、ゲームのチャットは Discord に届き続けますが、Discord のメッセージはゲームに表示されなくなり、RabbitMQ はすべての送信を確認し続けるため、ボット側では何も問題がないように見えます。RabbitMQ ガイドに **Persona missing after a server wipe** セクションを追加し、その確認方法とサーバーの新しい ID の見つけ方を説明しました。また `guides/sql/restore-chat-persona.sql` を追加しました。これは元の ID のままペルソナを復元するので、RabbitMQ ユーザーとボットの設定はそのままです。このスクリプトはすべてを変更するか何も変更せず、最後にゲーム自身の検索でペルソナが見つからなければ自動的に元に戻ります。ボットのコードや設定は変更していません。[guides/rabbitmq-discord.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/rabbitmq-discord.md#persona-missing-after-a-server-wipe) を参照してください。

## [2.0.31] - 2026-12-14

### 追加

- スレッドとメッセージのリンクのプレビュー。このサーバーのスレッドへのリンクが投稿されると、ボットはそのスレッドを説明するカードで返信します。名前、チャンネル、作成者、タグ、最初の画像付きの最初の投稿、メッセージ数とメンバー数、**Open thread** ボタンです。スタッフがこのサーバーのメッセージへのリンクを投稿すると、ボットはそのメッセージを作成者、時刻、本文、画像、**Jump to message** ボタン付きのパネルとして再投稿します。プレビューは、チャンネルを見られる全員がリンク先のスレッドやメッセージをすでに読める場合にだけ表示されるため、スタッフ専用の文章が公開チャンネルに漏れることはなく、返信がメンションすることもありません。`LINK_PREVIEW_THREADS`（既定値 `everyone`）と `LINK_PREVIEW_MESSAGES`（既定値 `staff`）でそれぞれを誰が使えるかを選べます（`everyone`、`staff`、`owner`、`off`）。Pterodactyl の egg には両方の設定があります。[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md) を参照してください。
- 重複スレッドの整理。ボットのコントロールセンターに新しい **Duplicate Threads** ボタンが加わりました。ボットが同じチャンネルに 2 回投稿したスレッド（パッチノートのスレッドやガイドの投稿など）を見つけ、何も変更せずに非公開で一覧表示します。元のスレッドと、機能が自分のものとして保存したスレッドは常に残ります。続いて **Remove N duplicates** ボタンが、ボット以外に誰も書き込みやリアクションをしていないコピーだけを削除します。メンバーが使ったコピーは、スタッフが手作業で対応できるよう一覧に表示されます。オーナーと Owner ロールのみ使え、押すたびにアクティビティログに記録されます。
- ダッシュボードからデータベースを閲覧。ダッシュボードのオーナーは、ダッシュボードの新しい **Owner > Database** ページでボットの PostgreSQL テーブルを見られるようになりました。各テーブルのサイズと列、そして行をページごとに、任意の列で並べ替え、テキストで絞り込んで表示できます。ボットは各リクエストをダッシュボードから取得し、数秒以内に自分のデータベースから読み取り専用で応答するため、ダッシュボードが PostgreSQL に接続することはなく、ボットはこれまでどおりポートを開きません。パスワード、トークン、その他の秘密の列は送信されません。`DATABASE_URL`、`DASHBOARD_URL`、`DASHBOARD_API_TOKEN` とダッシュボード 2.0.40 が必要です。新しい設定はありません。[guides/database-viewer.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/database-viewer.md) を参照してください。
- ダッシュボードからモジュールを一時停止。管理者はダッシュボードの新しい **Discord bot** ページで、チャットボット、チケットヘルパー、コミュニティ XP、提案アシスタント、音楽リクエストチャンネル、ハニーポットを、ボットを再起動せずに一時停止または再開できるようになりました。ボットは 15 秒ごとに変更を確認するので、スイッチはその時間内に反映されます。最後のスイッチの状態はデータベースに記憶されるため、ダッシュボードが落ちている間に再起動しても保たれます。一時停止したモジュールは設定とデータを保ち、スラッシュコマンドは引き続き動作します。`DASHBOARD_URL`、`DASHBOARD_API_TOKEN` とダッシュボード 2.0.40 が必要です。古いダッシュボードでは、すべてのモジュールがこれまでどおり動作します。
- ダッシュボードからパネル、お知らせ、チャンネル設定。ダッシュボードの **Discord bot** ページで、ボットの任意のパネル（またはすべて）の更新、テキストチャンネルやアナウンスチャンネルへの任意のロールメンション付きパネルとしてのお知らせ投稿、ボットの再起動（オーナーのみ）、そしてチャンネルとロールの選択によるボットの投稿先と使用ロールの変更ができるようになりました。最初のシャードが各ジョブを 15 秒以内に受け取り、1 回だけ実行して結果を報告します。お知らせはスタッフが選んだロールだけにメンションします。チャンネルとロールの選択はボットのデータベースに保存され、次回の起動時に環境変数の値を置き換えます。環境変数は既定値のままで、ページの **Default** でそこに戻ります。スタッフロール、ボットのコントロールチャンネル、監査チャンネルは環境変数でのみ変更でき、どのロール設定もモデレーターや管理者の権限を持つロールを指すことはできません。ボットは起動の 1 分後と 5 分ごとに、チャンネル、ロール、パネルの一覧（名前と ID のみ）をダッシュボードに送ります。`DASHBOARD_URL`、`DASHBOARD_API_TOKEN`、設定用の `DATABASE_URL` とダッシュボード 2.0.40 が必要です。
- 利用規約とプライバシーポリシー。ボットの規約とプライバシーポリシーは、ダッシュボード（ダッシュボード 2.0.40）の `/terms` と `/privacy-policy` に置かれるようになりました。ボットとダッシュボードが実際に保存しているもの、つまりメッセージログ、チャットボットが学ぶ内容と `/chat optout`、レベル、チケット、応募、通報、その他の機能に基づいて書かれています。`DASHBOARD_URL` が設定されていれば、`/info` は新しい **Legal** セクションに両方のリンクを表示します。ボットの Discord アプリ紹介ページに表示するには、Discord Developer Portal の **General Information** で 2 つのアドレスを設定してください。[guides/legal.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/legal.md) を参照してください。
- サーバー設定パネル。`SERVER_SETTINGS_CHANNEL_ID` を設定すると、ボットはそこに接続方法、PvP のルール、サーバーのレート、Mod についての 1 行をまとめた投稿を 1 つ保ちます。PvP モード、サーバーブラウザーでの名前、レート（倍率、レート、収量にあたるすべてのライブ設定と、その横のゲームの既定値）はダッシュボードのライブサーバー設定から、その他の設定はサーバー情報パネルから、再起動と Deep Desert ワイプの時刻は `REBOOT_SCHEDULE` と `REBOOT_WIPE_DAY` から取るため、何も二重に入力する必要はありません。`SERVER_SETTINGS_SERVER_NAME`、`SERVER_SETTINGS_CONNECT_NOTE`（パスワードのヒントなど）、`SERVER_SETTINGS_MODS_NOTE` でオーナー自身の言葉を加えられます。サーバー情報パネルと一緒に 5 分ごとに更新され、何かが変わったときだけ編集されます。Pterodactyl の egg には新しい設定があります。[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md) を参照してください。
- 取引レートパネル。`TRADE_RATES_CHANNEL_ID` を設定すると、ボットはそこにライブの投稿を 1 つ保ちます。CHOAM Exchange の有効な出品数、販売中のアイテム数と買い取り率、最も多く出品されている 10 個のアイテムとその最安値、在庫、買い取り価格、そしてそれ以外のものを `/market` と `/market-history` で価格確認する方法です。`TRADE_RATES_REFRESH_MINUTES`（既定値 15）ごとに `/market` と同じ読み取り専用の Console 呼び出しで市場を読み、価格が変わったときだけ投稿を編集します。Pterodactyl の egg には新しい設定があります。
- Ko-fi のお礼投稿。ダッシュボード 2.0.40 が Ko-fi の webhook を受け取るため、ボットは Ko-fi の支援者全員に約 1 分以内に Discord でお礼をします。名前（Ko-fi で Discord を連携していれば、通知なしのメンション）、金額、内容（チップ、ティア付きの新規または更新のメンバーシップ、コミッション、ショップの注文）、メッセージ、そして寄付リンク付きの今月の合計です。非公開の支払いはメッセージなしで匿名でお礼し、Ko-fi のテスト支払いはテストとして表示します。投稿は `DONATION_ANNOUNCE_CHANNEL_ID`、空の場合は寄付パネルのチャンネルに送られます（`off` でオフ）。各支払いは再起動をまたいでも 1 回だけ投稿されます。`DASHBOARD_URL`、`DASHBOARD_API_TOKEN`、`DATABASE_URL` が必要です。Pterodactyl の egg には設定があります。[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md) を参照してください。
- 固定メモ。スタッフは新しい `/sticky` コマンド（メッセージの管理）で、任意のテキストチャンネルの一番下に短いメモを保てます。メンバーがそこに書き込むと、ボットはメモを一番下に投稿し直して古いコピーを削除します。`/sticky set` はよくあるチャンネル（general、introductions、in-game chat、off-topic、bot commands、Deep Desert、PvP、PvE、faction talk、guild politics、alliances、war room、community events）向けの用意された文章か、自分の文章を受け付け、`{#channel-name}` で名前からチャンネルにリンクできます。スパムや Discord のレート制限を避けるため、メモが移動するのは一定数のメンバーのメッセージの後（既定は 4、`after` で変更）、チャンネルが静かになってから、そしてチャンネルごとに最大 1 分に 1 回です。ボットと中継されたゲームチャットは数えません。`/sticky setup` は名前が該当するすべてのチャンネル（例: `💬・general` や `🏜️・deep-desert`）に用意されたメモを一度に置き、`/sticky remove`、`/sticky list`、`/sticky refresh` で管理します。`DATABASE_URL` が必要です。[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md) を参照してください。
- BAN がゲームサーバーにも届きます。`/moderation ban` は、コミュニティのルールどおり、メンバーがリンクした Dune: Awakening のキャラクターもゲームサーバーで BAN するようになりました。Discord で BAN する前にプレイヤーリンクでキャラクターを調べ、Discord で BAN し、その後ゲームサーバーのアカウント BAN を 1 回送ります。結果のカードには、BAN したキャラクター、メンバーにリンクしたキャラクターがなかったこと、またはゲームの BAN を送れなかった場合はスタッフが完了させるために実行できる `/ban-player` コマンドが表示されます。Discord の BAN はどちらの場合も有効です。BAN の解除はこれまでどおり別々に行います（Discord 自身の解除と `/unban-player`）。

### 変更

- メンバーは自動で認証されます。「Verify Your Membership」のキャプチャパネルはなくなりました。全員が参加するとすぐ、またはサーバーが Discord のルール画面を使っている場合はそれに同意するとすぐ、認証済みロール（`VERIFIED_MEMBER_ROLE_ID`）を受け取ります。起動時には、ボタンを押していなかった既存のメンバーにもロールを付与し、`VERIFY_CHANNEL_ID` から古いキャプチャパネルを削除します。ボットには **ロールの管理** と認証済みロールより上のロールが必要です。[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md) を参照してください。
- マップ付きのスパイス通知。新しいスパイスフィールドの通知は、Deep Desert の画像付きのカードになりました。新しいフィールドがあるすべてのセクターがマップ全体で光り、その横に最も豊かなセクターと周辺の拡大図が並びます。カードにはセクター、フィールドの大きさ、PvP と PvE のどちらのゾーンか、フィールドが見つかった時刻が表示され、同時に複数が出現した場合はすべての新しいフィールドを一覧にし、`DASHBOARD_URL` が設定されていればダッシュボードの Deep Desert マップへの **Live map** ボタンを追加します。ボットはスパイス通知チャンネルでファイルを添付の権限が必要になりました。
- 充実した嵐と再起動の警告。Coriolis の嵐とサーバー再起動の通知は、バナー、カウントダウン付きの完全な日時、Deep Desert のワイプ時刻、来る前にやること、通知ボタンを備えたカードになりました。火曜日のワイプ再起動には嵐のアートワークと赤いカードが使われます。
- 古い警告はカウントを止めます。嵐が到着したり再起動が終わったりすると、ボットは警告を固定の時刻付きの過去形に書き換えます（「The Coriolis storm arrived Sunday, December 6, 11:00 PM」）。そのため 1 週間前の警告が「7 日前に到着」のように読めることはなくなりました。以前のバージョンのプレーンテキストの警告も、次回の起動時に同じように修正されます。
- 統計カウンターはボットを数えません。`members`、`goal`、`online` のカウンターは人だけを数えるようになりました。ボットは起動後にサーバーのメンバー一覧を一度読み、参加と退出のイベントで最新に保ちます。
- メンバー目標の進捗バー。`goal` カウンターはサーバーが目標にどれだけ近いかを表示します。例: 「📈 ▰▰▰▰▰▰▰▰▰▱ 2 members until 50」。バーは 10 区切りで目標に達したときにだけ満たされるため、名前の変更回数はあまり増えません。
- オンライン、退席中、取り込み中、オフライン。新しい `DISCORD_PRESENCE_INTENT=true` を使うと、`online` カウンターは 1 つの合計ではなく「🟢 8 · 🌙 1 · ⛔ 1 · ⚫ 30」を表示します。設定する前に Discord Developer Portal で **Presence Intent** をオンにしてください。そうしないと Discord がボットのログインを拒否します。既定ではオフで、Pterodactyl の egg には設定があります。[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md) を参照してください。
- より大きく最新の FAQ。FAQ は、最近のリリースでボットと Web サイトに加わった内容を扱うようになりました。再起動と Deep Desert ワイプの時刻と通知ボタン、アカウントをリンクする理由、プレイヤー設定とその変更通知、プレイヤーバンクと賞金首、`/market` と `/market-history`、ランキングと週間レース、レベルと実績、イベント報酬、プレイヤー通報、Translate、`/chat` などの便利なコマンドです。新しいサーバー設定と取引レートのチャンネルにリンクします。Discord のメッセージ 1 つに収まらなくなったため 3 つの投稿になりました。既存の投稿はその場で編集され、残りの 2 つは次回の起動時またはパネル更新時にその下に追加されます。チャットボットも新しいセクションから回答します。
- 分かりやすくなったサーバー情報パネル。画面を埋めていた約 3,000 文字の 1 行の Landsraad 設定は、ワンクリックスクリプト（今も自動で追加してくれます）の横に、コピー用の `crimson-skies-landsraad.ini` ファイルとして置かれるようになりました。2 つのメッセージの間に出ていた汎用の「Arrakis Control / Response」バナーはなくなりました。
- 色分けされた設定変更。**Player settings updated** の投稿は、アイコンの一覧ではなく、ファイルとセクションごとにまとめた `diff` ブロックで変更点を表示します。追加する行は緑の `+`、削除する行は赤の `-` です（変更された値は古い行、続いて新しい行を表示）。
- すっきりした寄付パネル。「Support the server」の投稿は、ウェルカムの画像を借りる代わりに専用の温かみのあるバナーを使い、バナーのタイトルを大きな文字で繰り返す代わりに見出しを 1 つにし、任意のメモは小さな文字で、Ko-fi のリンクと **Donate on Ko-fi** ボタンを 1 行に並べます。お礼の言葉は小さなフッターに移りました。すでに投稿されたパネルは、次回の起動時またはパネル更新時にその場で編集されます。
- パネルの画像が増えました。モデレーション（BAN、キック、タイムアウト、一括削除）、`/help`、チケットとチケットのアーカイブ、スタッフ応募の審査、バックアップとシステムの復元、サーバー、プレイヤー、アップデートの操作、プレイヤーリンク、`/userinfo`、`/services`、`/reload`、`/storm`、`/advent`、`/roadmap`、`/changelog`、`/achievements`、Hall of Fame は、汎用の「Arrakis Control / Response」画像の代わりにその機能専用のバナーを表示し、`/advent`、`/roadmap`、`/changelog`、`/achievements` はすべての回答にバナーを表示するようになりました。`data/images/` に 8 つの新しい背景（achievements、advent、giveaway、help、moderation、roadmap、support、updates）が加わりました。
- 詳細なコミュニティルール。ルールチャンネルの投稿は、3 つのメッセージにわたる Crimson Skies の完全なルールブックとして書き直されました。導入と要約版、続いてスタッフが引用できる番号付きルール（「rule 8.2」）を持つ 10 の番号付きセクション（敬意と行動、チャットとコンテンツ、ボイスとイベント、取引とマーケット、ギルドと Landsraad、PvE ゾーン、Deep Desert の PvP、チートとエクスプロイト、アカウントと安全、スタッフ、通報と異議申し立て）、注意から永久 BAN までの処分の段階、即座に永久 BAN となる違反の一覧、異議申し立ての期間です。`DASHBOARD_URL` が設定されていれば利用規約とプライバシーポリシーにもリンクします。古いルールの投稿は 1 つ目のメッセージに書き換えられ、残りの 2 つは次回の起動時またはパネル更新時にその後に投稿されます。以降の起動では、本文が変わったメッセージだけを編集します。文言、処分、異議申し立ての期間は `src/modules/community/rules/rulesCatalog.ts` にあります。
- バナーはカードの中に収まります。これまでカードの上の別の枠にバナーを表示していた応答は、カード自体の一番上にカードの色で表示するようになり、すべてのバナーのタイトル文字が縦方向の中央にそろいました。
- Sapphire Framework 6。ボットは、ES モジュールとしてのみ提供され Node.js 24 を必要とする Sapphire Framework 6.0.0 で動作するようになったため、ボット自体も ES モジュールになりました（`package.json` の `"type": "module"`）。サーバーオーナーにとっては何も変わりません。起動コマンド（`node dist/src/index.js`）、設定、Pterodactyl の egg はそのままで、Node.js 24 はすでに必須でした。フォークを動かしている人は、ローカルの import が `.js` で終わるようになり、`__dirname` が `import.meta.dirname` に置き換わったことに注意してください。

### 修正

- `/moderation purge` が一括削除の後にエラーを報告しなくなりました。返信が通常のチャンネルメッセージだったため、一括削除がほかのメッセージと一緒にそれも削除してしまい、ボットは結果を表示しようとして「Unknown Message」で失敗していました。返信は実行したスタッフだけに見える非公開のものになったので削除されず、概要が期待どおり表示されます。概要を表示できなかった場合も、一括削除の失敗としてログに記録されなくなりました。

## [2.0.30] - 2026-12-13

### 追加

- ロールパネルが自分で組み立てられます。ロールの管理の権限を持つスタッフは、設定を編集したり再起動したりせずに、`/roles add role:<role> group:<name>`（任意の絵文字と説明付き）で任意のロールをパネルに置き、`/roles remove` でロールを外し、`/roles list` でパネルの内容を確認し、`/roles refresh` で作り直せるようになりました。パネルはグループごとに 1 つのメニューを表示し（組み込みの `ROLE_*_ID` ロールは Playstyle、Factions、Notifications のグループのまま）、あるグループでロールを選んでもほかのグループには影響しなくなりました。**My roles** と **Clear all roles** ボタンもあります。メニューには各ロールの現在の Discord 上の名前が表示され、パネルのロールが名前変更や削除されると数秒後にパネルが自動で更新されます。モデレーションや管理の権限を持つロール、スタッフロール、ボットが管理するロール、ボット自身のロールより上のロールは表示されません。Discord からパネルを変更するには `DATABASE_URL` が必要です。[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md) を参照してください。
- ずっと大きくなったボットのコントロールパネル。コントロールセンター（`BOT_CONTROL_CHANNEL_ID`）はライブの統計を表示するようになりました。ボットのバージョン、稼働時間、ping、シャード、メンバー、メモリ、イベントループの遅延、データベースの状態、そしてゲームサーバーの状態、人数、CPU、メモリ、ディスク、健全性の問題です。シャード 0 がバナーを再アップロードせずに 5 分ごとに更新し、**Refresh Stats** ですぐに更新できます。新しいボタン: **Diagnostics**、**Community Stats**（チケット、応募、提案、プレゼント企画、レベル、メッセージ、ボイスルーム、リマインダー、ハニーポット）、**Server Status**、**Services**、**Health Check**（スタッフ向けの健全性通知のチェックを今すぐ実行）、**Backups**、**Create Backup**、確認ステップ付きの **Start Server**、**Restart Server**、**Stop Server**、そして **Refresh one panel** メニュー。これまでどおりサーバーオーナーと Owner ロールに限られ、押すたびに確認されます。回答は非公開でアクティビティログに記録されます。ゲームサーバーのボタンは Console が設定されている場合にだけ表示されます。[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md) を参照してください。
- 寄付パネル。`DONATION_PANEL_CHANNEL_ID` を設定すると、ボットはそのチャンネルに「Support the Server!」の投稿を 1 つ保ちます。寄付は任意でサーバーの運営を助けることを説明する短いお礼のメモ、Ko-fi のリンク、**Donate on Ko-fi** ボタンです。ほかのパネルと同じく再起動時とオーナーがパネルを更新したときにその場で編集され、二重に投稿されることはなく、`DATABASE_URL` が必要です。`DONATION_URL` でリンク先のページを変更できます（https のみ、既定値 https://ko-fi.com/realxkenny）。Pterodactyl の egg には両方の設定があります。[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md) を参照してください。
- Import Base パネル。`BASE_IMPORT_PANEL_CHANNEL_ID` を設定すると、メンバーに **Import Base** ボタンが表示されます。拠点のダウンロードや拠点バックアップ（.json）をアップロードすると、リンクしたキャラクターの中に拠点バックアップとして再構築され、ゲーム内の拠点バックアップツールですぐに設置できます。処理はダッシュボードが **Base Backups** ページとまったく同じ方法（同じ学習済みパーツ、ストレージは空で設置、アイテムはコピーしない）で行い、Discord と Web サイトで各メンバーの 1 日 3 回のインポートを共有します。回答はすべて非公開です。`DASHBOARD_URL`、`DASHBOARD_API_TOKEN` とダッシュボード 2.0.39 以降が必要です。Pterodactyl の egg には設定があります。

## [2.0.29] - 2026-12-12

### 変更

- ボットのリリースノートは誰もマージしなくてもダッシュボードに公開されます。Dashboard Changelog Sync ワークフローは、これまでどおり公開された各リリースの後に新しいノートを含むダッシュボードのプルリクエストを開き、さらにダッシュボードのチェックを待って、すべてのチェックが通りノートとその 2 つのテストだけを変更している場合に squash マージするようになりました。チェックが失敗するとプルリクエストは人のために開いたままになり、ワークフローを再実行するとまた処理を引き継ぎます。ダッシュボード 2.0.37 では、マージされたノートを約 5 分以内に配信するため、ボットはダッシュボードのリリースを待たずに Discord で告知します。手作業でのマージに戻すには、リポジトリ変数 `DASHBOARD_CHANGELOG_AUTO_MERGE` を `false` にしてください。[guides/changelog-synchronization.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/changelog-synchronization.md) を参照してください。

## [2.0.28] - 2026-12-12

### 追加

- ギルド戦のスコアボード。`DASHBOARD_URL` と `DASHBOARD_API_TOKEN` を設定すると、`/leaderboard pvp` とライブの PvP 投稿に、ダッシュボードから今週のギルド対ギルドの順位も表示されます。PvP キル数上位 5 ギルドとそのデス数、K/D、各ギルドのトップファイター、最大の 3 つのライバル関係（2 つのギルド間の双方向のキル数）、先週の上位ギルドです。週間結果チャンネル（`WEEKLY_RECAP_CHANNEL_ID`）には週に 1 回ギルド戦の結果が投稿されます。ダッシュボード 2.0.36 が必要です。古いダッシュボードではギルドのセクションが表示されないだけです。
- Discord のプレイヤーバンク。`/bank balance` はダッシュボードのプレイヤーバンクに預けた Solaris、アイテム、最近の転送を表示し、`/bank withdraw solaris` と `/bank withdraw item` はログアウト中に Solaris やアイテムをキャラクターに移し、次のログイン時に受け取れます。転送はダッシュボードがバンクページと同じルールで行うため、二重に送られることはありません。`DASHBOARD_URL`、`DASHBOARD_API_TOKEN` とバンクがオンのダッシュボード（ダッシュボード 2.0.36）が必要です。回答は非公開です。
- ボットのリリースノートが自動でダッシュボードに届きます。ボットのリリースが公開されるたびに、新しい Dashboard Changelog Sync ワークフローがダッシュボードのプルリクエストを開きます。ノートをダッシュボードの `docs/changelog/bot.md`（リリース告知が読むファイル）にコピーし、ダッシュボードの Prettier で整形し、新しい `scripts/update-dashboard-changelog-tests.mjs` でダッシュボードの 2 つのボット変更履歴テストを新しいバージョンに更新します。結果はダッシュボード自身のボット変更履歴チェックで確認し、マージは決してせず、すでに同期プルリクエストがあるバージョンは飛ばします。`DASHBOARD_CHANGELOG_TOKEN` リポジトリシークレット（ダッシュボードのリポジトリ用に Contents と Pull requests を読み書きに設定したきめ細かいトークン）が必要です。[guides/changelog-synchronization.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/changelog-synchronization.md) を参照してください。
- 共有のゲームチャットの例。ダッシュボードのコピーとバイト単位で同一の `tests/fixtures/chat-map/` に、正確な `chat.map` メッセージ本文、ブリッジが受け入れるべきまたは拒否すべきメッセージ、そしてダッシュボードがそこから読み取る内容付きの Discord 中継行が入っています。ボットのコーデックと中継行はこれらに対してテストされます。2 つのコピーは `ARRAKIS_DASHBOARD_DIR=../Arrakis-Control-Dashboard npm test -- tests/modules/chat/chatMapContract.test.ts` で比較できます。
- Deep Desert のスパイス通知。`SPICE_ALERT_ROLE_ID` を設定すると、Deep Desert に新しい Large スパイスフィールドが出現したとき、ボットは `SPICE_ALERT_CHANNEL_ID` または嵐のチャンネルでそのロールにメンションします。ダッシュボードの新しいスパイスフィード（ダッシュボード 2.0.36）を 2 分ごとに確認し、1 回の確認につき、最も豊かなセクターから順に新しいフィールドのセクターを挙げた通知を 1 つ送ります。例: 「New Large spice field in the Deep Desert: **D5** (1 Large)」。`SPICE_ALERT_SIZES` で Medium や Small のフィールドを追加できます（既定値 `large`）。各通知には参加・解除用の **Spice alerts** ボタンがあります。ボットの起動時にすでにあるフィールドは通知されず、30 分未満だけ読み取りから消えたフィールドは再告知されません。`DASHBOARD_URL` と `DASHBOARD_API_TOKEN` が必要です。古いダッシュボードではコンソールに警告を 1 つ出して通知は止まったままになります。Pterodactyl の egg には新しい設定があります。
- サーバー再起動の通知。`REBOOT_ALERT_ROLE_ID` を設定すると、ボットは毎日のサーバー再起動の前に、`REBOOT_ALERT_CHANNEL_ID` または嵐のチャンネルでそのロールにメンションします（既定は東部時間午前 4:00 の 30 分前と 5 分前、夏時間に対応）。火曜日の再起動の通知は Deep Desert もワイプされることを伝えるので、メンバーは乗り物と戦利品を持ち出せます。毎週の Coriolis ワイプには引き続き嵐の通知があります。各通知には参加・解除用の **Reboot alerts** ボタンがあります。`REBOOT_ALERT_MINUTES`、`REBOOT_SCHEDULE`、`REBOOT_WIPE_DAY` で時刻を変更できます。Pterodactyl の egg には新しい設定があります。
- Discord からシステムバックアップを復元。オーナーは `/backup restore-system backup:<archive>` を実行し、Console のプレビューしてから適用する復元で暗号化されたシステムバックアップを復元できます。ボットは非公開のフォームでアーカイブのパスフレーズを尋ね、何も変更しない Console のプレビューを表示します。続いて **Apply restore** が、何かを置き換える前にオーナーにアーカイブ名の入力を求めます。プレビューを実行したオーナーだけが 14 分間それを適用でき、ボットは各ステップで Owner ロールを再確認します。任意の `identity` と `audit-log` オプションで、Console の Battlegroup の識別と監査ログについての質問に答えます。パスフレーズはプレビューが開いている間だけメモリにあり、ログには残りません。すべてのプレビュー、適用、失敗、キャンセルは監査ログチャンネルに送られます。復元後もゲームのサービスは停止したままなので、`/server start` で起動してください。ボットの Console API キーには `backups:restore-system` の権限が必要です。[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md) を参照してください。
- ダッシュボードなしでメンテナンスの DM。`/base alerts:Turn on` で、拠点の水や発電機の燃料が少なくなったときにボットが送る DM に登録し、`/base alerts:Turn off` で止めます。これまでは過去 30 日にダッシュボードを開いたプレイヤーだけがこの DM を受け取っていました。ダッシュボードはまずキャラクターがリンクされていることを確認し、登録はオフにするかキャラクターのリンクを解除するまで続きます。すべてのメンテナンス DM に **Turn off upkeep DMs** ボタンが付きました。`/base` だけなら引き続き拠点を表示します。ダッシュボード 2.0.36 が必要です。古いダッシュボードでは今はこの変更を利用できないと回答します。
- スタッフ向けのサーバー健全性通知。`HEALTH_ALERT_CHANNEL_ID`（メンション用に任意で `HEALTH_ALERT_ROLE_ID`）を設定すると、ボットは Dune Console を 1 分ごとに確認し、サーバーの準備ができていないとき、サービスが落ちたとき、Console が応答しなくなったとき、CPU やメモリが高いままのとき、ディスクがほぼいっぱいのとき、長い間バックアップが作られていないとき（予定のバックアップの取りこぼし）に投稿します。既定値: 4 分間のダウン、10 分間の CPU またはメモリ 90%、ディスク 90%、26 時間バックアップなし。どれも環境変数で設定できます。各問題は 1 回だけメンションし、解消すると「recovered」の行を 1 つ出します。再起動で 2 回メンションすることはなく、毎日午前 4 時の再起動から 20 分間はチェックを止めます。Pterodactyl の egg には新しい設定があります。[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md) を参照してください。
- Discord で週間 PvP とプレイ時間のレース。ダッシュボード 2.0.36 では、`/leaderboard pvp` と `/leaderboard playtime`、およびそれらのライブランキング投稿が、通算のボードの上にダッシュボードの新しい週間レースを表示します。今週の PvP キル数またはプレイ時間の上位 3 人、各順位の賞品、先週の勝者です。これらの賞品は勝者のダッシュボード上のプレイヤーバンクに入るため、状態は「in their bank」または「not collected yet」と表示されます。週間結果の投稿（`WEEKLY_RECAP_CHANNEL_ID`）でも両レースの勝者を発表し、賞品の受け取りを促します。古いダッシュボードではこれらのセクションが表示されないだけです。
- Discord で市場価格の履歴。`/market-history item:<name>` は、アイテムの市場での最安値が過去 5 日間にどう動いたかを表示します。現在の価格と在庫量、5 日間の最安値、最高値、変動、1 時間ごとの最安値の小さなグラフ、そしてダッシュボードでアイテムを計画し価格アラートを設定するためのリンクです。1 つのグレードだけを見るには `grade` を、チャンネルに回答を表示するには `public:true` を追加します。価格はダッシュボードから取得され、ダッシュボードは出品されたすべてのアイテムを 10 分ごとに記録するようになったので、誰も見ていないアイテムでも履歴がたまります。`DASHBOARD_URL`、`DASHBOARD_API_TOKEN` とダッシュボード 2.0.36 が必要です。古いダッシュボードでは価格を利用できないと回答します。
- Discord でプレイヤー通報。メンバーはチケットパネルの **Report a Player**、またはメンバーを右クリック → **Apps** → **Report player** から、通報フォーム（誰が、何が起きたか、いつどこで、証拠）を使ってプレイヤーを通報します。スタッフには通報に 2 つのボタンが付きます。**Combat log** は通報されたキャラクターの Console に記録された PvP キル、デス、最近のキルを非公開で表示し、**Record verdict** は任意のスタッフメモ付きで結果を 1 つ記録します。通報者はチケットで結果を確認し、判定の全文は監査ログチャンネルに、ダッシュボード 2.0.36 ではダッシュボードの監査ログと通報されたメンバーの履歴にも送られます。判定を記録しても誰も処罰されず、処分は `/moderation` のままです。新しい `bot_player_reports` テーブルは番号付きマイグレーションなしで起動時に作成されるため、2.0.27 へのロールバックも引き続き可能です。[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md) を参照してください。
- Discord で賞金首ボード。ダッシュボード 2.0.36 では、`/bounty board` が受付中の賞金首を表示し、`/bounty post` がプレイヤーバンクの Solaris を別のプレイヤーに懸け（誰かが PvP で倒すまでバンクで保留され、7 日後に返金）、`/bounty cancel` で自分の懸賞を取り下げ、`/bounty collect` で記録された PvP キルで獲得したすべての賞金をバンクに入金します。ルールはダッシュボードが管理します。自分の懸賞は受け取れず、対象と同じギルドの人は誰もその賞金を受け取れず、各ハンターは同じプレイヤーのキルを 1 日 1 回だけ受け取れます。懸賞を出した人は、賞金が受け取られたとき、期限切れになったとき、取り下げられたときに自分の言語で DM を受け取ります。回答は非公開です。
- ボイスチャンネルからイベントの出席。ダッシュボード 2.0.36 では、スタッフは全員がイベントのボイスチャンネルにいる間に `/server event-attendance` を実行できます（またはチャンネルと、任意でイベント ID を選べます）。ボットはチャンネルにいる人をダッシュボードに送り、ダッシュボードはそのスタッフがダッシュボードのスタッフであることを再確認して、登録済みのメンバー全員を出席にするので、管理者は **Admin → Events** からイベントの出席報酬を各プレイヤーバンクに支払えます。回答は非公開で人数だけを表示します。報酬が支払われたメンバーには、そのことを伝える DM が自分の言語で届きます。
- 実績で Solaris がもらえます。メンバーが King of Spam、Voice of the Sietch、Path of the Kwisatz の実績を解除すると、ボットはダッシュボード（2.0.36 以降）に伝え、ダッシュボードが報酬を 1 回だけメンバーのプレイヤーバンクに支払い、実績の告知に金額が表示されます。ブロンズ、シルバー、ゴールドはダッシュボードの報酬ティア 1～3 を支払います（既定値 10,000、50,000、250,000 Solaris。ダッシュボードの **Achievement Rewards** で設定）。バンクが閉じている場合、報酬はダッシュボードの新しい Achievements ページで待機します。このアップデート以前に解除された実績は、メンバーが次に別の実績を解除したときに報告され、支払われます。古いダッシュボードでは何も言わずにスキップされます。

### 変更

- 中継されたゲームチャットのプレイヤーアイコンが再利用されます。これまでは 120 個のアイコンがそれぞれ 1 人のプレイヤーにずっと割り当てられていたため、120 人が発言した後は新しいプレイヤー全員が無地の既定アバターになっていました。ボットは各プレイヤーがゲームチャットで最後に発言した時刻を記憶するようになりました。空いているアイコンが引き続き先に配られ、すべて使われている場合、新しいプレイヤーは最も長く発言していないプレイヤーのアイコンを受け取ります。ただしそのプレイヤーが 30 日間発言していない場合に限ります。そのプレイヤーが戻ってきたら、同じ方法で新しいアイコンを受け取ります。2 人のプレイヤーが同じアイコンを共有することはなく、アクティブなプレイヤーは自分のアイコンを保ちます。既存のアイコンの持ち主はアップデート時点で発言したものとみなされるため、最初の 30 日間に誰もアイコンを失いません。新しい列は番号付きマイグレーションなしで起動時に追加されるため、2.0.27 へのロールバックも引き続き可能です。
- 共有のボット API の例がダッシュボードのコピーと照合されます。Updater Sync ワークフローは共有アップデーターに加えて、`tests/fixtures/bot-api/` もダッシュボードの `tests/fixtures/bot-api/` とファイルごとに比較するようになりました。毎日、どちらかのフォルダーを変更する `main` への push、そしてそれらに触れるプルリクエストで実行され、コピーが異なると失敗します。これまでは、`ARRAKIS_DASHBOARD_DIR` を設定して契約テストを手動で実行したときにしか 2 つのコピーは比較されませんでした。開いているダッシュボードのプルリクエストが同じコピーを持っていればプルリクエストは通ります。`npm run updater:sync:check` で同じチェックをローカルで実行できます（チェックアウトと比較するには `-- <dashboard-checkout>` を追加）。

### 修正

- コロンを含む Discord の名前がひとまとまりでゲームチャットに中継されます。表示名に `: ` を含むメンバー（例: `Shai: Hulud`）の Discord メッセージは `[Discord] Shai: Hulud: message` と書かれていたため、プレイヤーとダッシュボードのライブチャットは名前を `Shai`、残りをメッセージの一部として読んでいました。コロンは後ろのスペースなしで書かれるようになり（`[Discord] Shai:Hulud: message`）、名前の中の改行やその他の制御文字はスペースになります。コロンのない名前とメッセージ本文は変わりません。

## [2.0.27] - 2026-12-12

### 追加

- 共有アップデーターがダッシュボードのコピーと照合されます。新しい Updater Sync ワークフローが、`scripts/updater/` をダッシュボードの `scripts/deployment/updater/` とファイルごとに比較します。毎日、それを変更する `main` への push、そしてそれに触れるプルリクエストで実行され、違いがあると失敗します。開いているダッシュボードのプルリクエストが同じコピーを持っていればプルリクエストは通るので、両方のリポジトリで一緒に変更できます。ローカルでは `npm run updater:sync:check`（チェックアウトと比較するには `npm run updater:sync:check -- <dashboard-worktree>`）で実行できます。

### 変更

- ダッシュボードのガイドのリンクはダッシュボードのホームアドレスでポータルを開きます。ハウツーフォーラムの _Your profile and character_ と _Dashboard tour_ のガイドは、`/portal` ではなくダッシュボードのルートでポータルにリンクするようになりました。ダッシュボード 2.0.33 は `/portal` をルートにリダイレクトするだけだからです。ガイドの投稿は次回の起動時にその場で編集されます。古いダッシュボードもルートのアドレスに応答します。

## [2.0.26] - 2026-12-11

### 追加

- ダッシュボードとのスタッフロールの照合。`DASHBOARD_URL` と `DASHBOARD_API_TOKEN` が設定されていると、ボットは起動時にダッシュボードのスタッフ階層を一度読み、ダッシュボードへのアクセスを与えないスタッフロールごとに、追加すべきダッシュボードの設定（`OWNER_DISCORD_ROLE_IDS`、`ADMINISTRATOR_DISCORD_ROLE_IDS`、`MODERATOR_DISCORD_ROLE_IDS`）を挙げた警告をログに出します。起動を妨げたりロールを変更したりすることはありません。トライアルスタッフは確認しません。ダッシュボード 2.0.29 が必要です。古いダッシュボードでは何も言わずに確認を飛ばします。
- スタッフロールのガイド。`guides/staff-roles.md` で、ボットの 6 つのスタッフロールがダッシュボードの 3 つの階層にどう対応するかを、両方の `.env` ファイルの例付きで説明しています。

### 変更

- Dune のパッチノートが過去のすべてのアップデートを投稿するようになりました。起動のたびに 1 分後、ボットは Funcom のパッチノートの全履歴を読み、チャンネルにまだないすべてのアップデートを古い順に 5 秒ごとに 1 スレッドずつ投稿します。2.0.25 の最初の起動が既読にした古いアップデートも含みます。ボットが以前に投稿した新しいスレッドは、メンバーが書き込みやリアクションをしていなければ、チャンネルが古い順に並ぶよう古いものの後に投稿し直されます（古いほうは削除）。二重に投稿されることはなく、モデレーターが削除したスレッドは再投稿されません。`PATCH_NOTES_BACKFILL=off` で以前の動作（最初の起動では最新のみ、その後は新しいアップデート）を保てます。
- 分かりやすくなったライブのプレイヤー一覧。概要にオンラインのプレイヤー、オフラインのプレイヤー、サーバーのプレイヤー枠が別々の数値で表示されるようになり、「47 offline」の横の「3 of 60 online」が合計の誤りのように見えることはなくなりました。Offline の下では、最近ログアウトした 10 キャラクターがライブの「最終確認」時刻付きで先に並び、その後にほかの全員が名前順で続きます。時刻は Console がログアウト時刻を報告していればそこから、そうでなければボットがキャラクターの退出を見た時刻から取ります（メモリに保持されるため、再起動後は空から始まります）。既存の投稿はアップデート後に 1 回描き直されます。
- アクティビティログは人の行動を表示します。このボット（パネルの更新、嵐のカウントダウンの名前変更、開いたスレッド）やほかのボットアカウントによる Discord の監査ログの項目は、アクティビティログのチャンネルに転送されなくなりました。これまではボットの嵐のカウントダウンの名前変更だけが除外されていました。ボットと webhook のメッセージの編集と削除は引き続きアーカイブされますが投稿はされず、一括削除のログにはメンバーのメッセージだけが並びます。
- より良い egg の変数。ボットが true か false として読むスイッチは、パネルで true/false のスイッチになり（Pelican ではトグルを表示）、整数の設定はボットが受け付ける範囲の整数だけを受け付け、「see .env.example」としか書かれていなかったほとんどの設定には、そこで横に書かれていた説明が付きました。ボットがすでに受け付けている小文字の値（ボットが読む箇所での on、off、yes、no、1、0 など）はすべて有効なままなので、既存の値はそのまま動作します。TRUE のような大文字の値は小文字で書く必要があります。

### 修正

- egg の更新が失敗しなくなりました。`AUTO_UPDATE_WINDOW_UTC` のルールの正規表現に `|` が含まれており、パネルがそれを分割して壊れたルールにしていたため、egg のインポート（とサーバーの起動変数の保存）がエラーになっていました。ルールは `|` なしで同じ HH:MM-HH:MM の時間帯を受け付けるようになりました。
- ライブのプレイヤー一覧にボット自身のキャラクターがプレイヤーとして表示されなくなりました。`PLAYER_LIST_HIDDEN_PLAYERS`（任意、カンマ区切りのキャラクター名または ID）で、テストアカウントなどほかのキャラクターを一覧と人数から隠せます。
- 確認コードに対する Console の応答が不明確な場合（空の応答や JSON でない応答など）、プレイヤーリンクが「Your Dune character has been linked.」と表示しなくなりました。Console からの明確な成功だけがキャラクターをリンクし、`LINKED_PLAYER_ROLE_ID` ロールを付与し、監査の項目を書きます。それ以外の場合はコードが受け付けられなかったとメンバーに伝えます。Discord のニックネームの 32 文字制限より長いキャラクター名でニックネームの更新が失敗することはなくなり、`LINKED_PLAYER_ROLE_ID` もほかのロール設定と同じように確認されるようになりました。

## [2.0.25] - 2026-12-11

### 追加

- ライブのプレイヤー一覧。`PLAYER_LIST_CHANNEL_ID` を設定すると、ボットはそこに、サーバーの枠のうち何人のプレイヤーがオンラインか、今オンラインの人とオフラインの人をキャラクター名で示す投稿を 1 つ保ちます。ゲームサーバーを 2 分ごと（`PLAYER_LIST_REFRESH_MINUTES`）に確認し、誰かがログインまたはログアウトしたときだけ投稿を編集します。投稿には最後にそれが起きた時刻が表示されます。オンラインとオフラインは Console のプレイヤー名簿から取るため、「オフライン」はサーバーが知っているほかのすべてのキャラクターを意味します。投稿には Translate ボタンがあり、ほかのライブ投稿と同じく `DATABASE_URL` が必要です。
- チャンネル名にオンライン人数。`PLAYER_COUNT_CHANNEL_ID`（ロックしたボイスチャンネルが向いています）を設定すると、ボットはそのチャンネルの名前を、サーバーの言語で、サーバーの枠のうちオンラインのプレイヤー数に変更します。例: 「🟢 Players online: 12/60」。`SERVER_MAX_PLAYERS` で枠数（既定値 60）を、`PLAYER_COUNT_CHANNEL_NAME` で `{online}` と `{max}` を使った独自の名前を設定できます。Discord ではボットがチャンネル名を変更できるのは 10 分に 2 回だけなので、名前は人数が変わったときだけ、最大 5 分に 1 回変わります。**そのチャンネルでボットにチャンネルの管理の権限を与えてください。**
- 統計カウンターのチャンネル。`STAT_COUNTERS`（例: `time,status,players,members,goal,online,messages`）を設定すると、ボットはサーバーの一番上に「📊 Server stats」カテゴリーを作り、カウンターごとにロックしたボイスチャンネルを 1 つ置きます。名前にはライブの数値が表示されます。UTC（または `STAT_COUNTERS_TIME_ZONE`）の時刻、ゲームサーバーがオンラインかどうか、サーバーの枠のうちオンラインのプレイヤー、Discord のメンバー数、目標までのメンバー数（`STAT_COUNTERS_MEMBER_GOAL`、または次のきりのいい数）、オンラインの Discord メンバー、過去 7 日間のメンバーのメッセージ数、サーバーブーストです。メンバーは見られますが参加はできません。名前はサーバーの言語に従い、5 分ごと（`STAT_COUNTERS_REFRESH_MINUTES`）に確認されます。各チャンネルは数値が変わったときだけ、最大 5 分に 1 回、Discord の 10 分に 2 回という名前変更の制限内で変更されます。自分のカテゴリーに置くには `STAT_COUNTERS_CATEGORY_ID` を使ってください。`DATABASE_URL` が必要です。**ボットにチャンネルの管理の権限を与えてください。**
- Discord で Dune のパッチノート。`DUNE_UPDATES_CHANNEL_ID` を設定すると、ボットは公式の Dune: Awakening サイトから Funcom のパッチノートを読み、新しいアップデートごとの全文を、そのアップデートの名前を付けた専用のスレッドに投稿します。フォーラムチャンネルではフォーラムの投稿（ガイドのフォーラムと同じく **Patch notes** または **Test client** のタグ付き）、テキストチャンネルやアナウンスチャンネルではスレッド付きのメッセージです。30 分ごと（`PATCH_NOTES_CHECK_MINUTES`）に確認し、再起動をまたいでも各アップデートを 1 回だけ投稿し、チャンネルがあふれないよう最初は最新のノートだけから始め、Funcom がノートにホットフィックスを追加したときは、追加内容を示す短い行を添えてスレッドをその場で編集します。Public Test Client のノートも `PATCH_NOTES_TEST_CLIENT=off` でない限り含まれます。`DATABASE_URL` が必要です。

### 修正

- Pterodactyl 2.0 での egg の更新。アップデーターは Pterodactyl 2.0 のパネルで Pelican の egg インポートを試さなくなりました。パネルは `405` を返し、起動のたびに「Panel: the egg update failed」とログに出していました。`PTERODACTYL_CLIENT_KEY` がルート管理者のものであれば（または `PTERODACTYL_ADMIN_USER` と `PTERODACTYL_ADMIN_PASSWORD` を使って）Pterodactyl 2.0 の Admin API で egg を更新し、そうでなければリリースごとに 1 回、egg を手動でインポートする方法を伝えます。

## [2.0.24] - 2026-12-08

### 追加

- メンテナンス不足のDM。ダッシュボードが約30分ごとに全メンバーの拠点を自動でチェックし、拠点の水や発電機の残り稼働時間がメンバーの警告レベル（ダッシュボードの Upkeep ページで変更していなければ水10%と発電機24時間）まで下がると、ボットがどの拠点に水や燃料が必要か、発電機の場合はいつ止まる見込みかを1通のDMで知らせます。危険な状態（水が空、または発電機が残り約2時間）になるともう1通届きます。拠点が補充されるまで繰り返しません。メンバーは Upkeep ページでこのDMをオフにできます。DMはメンバーの言語で書かれ、他のダッシュボードのリマインダーと同様に `DASHBOARD_URL` と `DASHBOARD_API_TOKEN` が必要です。
- サーバー情報パネルがサーバーの実際の設定に従うようになりました。`DASHBOARD_URL` と `DASHBOARD_API_TOKEN` を設定すると、ボットは起動時と5分ごとにダッシュボードからサーバーのライブ設定を読み取ります（ダッシュボードの Server config ページと同じ、RedBlink Console からの読み取り）。サーバーが報告するクライアント設定（土地占有セグメント、耐久度、水の消費量、インベントリサイズ、`Vehicle.MaxVehiclesPerPlayer` など）は、パネルの `Game.ini` と `Engine.ini` の手順および `crimson-skies-config.ps1` の該当行を置き換え、サーバーが報告しない設定（ランズラードの表、Base Backup Tool のマップ一覧、任意の高速建築）はそのまま残ります。「Server settings at a glance」は手書きではなく、これらの設定とサーバーのPvPモードから作られるようになり、ゲームの既定値と異なるその他のサーバー設定（サンドワーム、採集、クラフトなど）を最大15件表示し、残りはダッシュボードの Server config ページを案内する1行が付きます。パネルは表示内容が変わったときだけ編集され（最終更新時刻を表示）、プレイヤー設定が変わったときは引き続き「Player settings updated」のお知らせを投稿します。ダッシュボードに接続できない場合、パネルはそのままです。ダッシュボードの設定がない場合は、これまでどおりボットに書かれた設定を表示します。
- スタッフダッシュボードにボットの数値。`DASHBOARD_URL` と `DASHBOARD_API_TOKEN` を設定すると、ボットは5分ごとにいくつかの数値をダッシュボードに送ります。Discordメンバー数（とオンライン数）、未解決・未担当のチケット、1日あたり・カテゴリ別のチケット数、チケットが閉じられるまでの時間の中央値、提案、開催中のギブアウェイとその応募数、ハニーポットの検出数、保留中のスタッフ応募、保留中のリマインダー、レベルを持つメンバー、1日あたりのアーカイブ・削除されたメッセージ数、プライベートボイスルームです。送られるのは数値だけで、名前、ID、チャンネル、メッセージ本文は送られません。モデレーターはモデレーターダッシュボードでチケットと安全関連の数値を、管理者は管理者ダッシュボードでコミュニティの数値を確認できます。2.0.24より古いダッシュボードには、ログを1行出した後は送信しません。
- `/base` で拠点を一目で確認できます。各拠点の水位、水が尽きる見込みの時刻（ダッシュボードが水の消費を十分に記録した後）、発電機の燃料が尽きる時刻を表示し、手入れが必要な拠点を先頭に ⚠️ 付きで並べます。リンクしたキャラクターについてダッシュボードの Upkeep ページと同じ値を使い、`public` を指定しない限り非公開で返信します。`DASHBOARD_URL` と `DASHBOARD_API_TOKEN` が必要です。
- マーケット価格アラートのDM。ダッシュボードの Market planner のウォッチリストの価格アラートが Discord のDMで届くようになりました。ダッシュボードは約10分ごとに監視中の各アイテムの最安出品価格をチェックし、下限アラートまで下がるか上限アラートまで上がると、ボットがアイテム、価格、アラートをDMで知らせます。DMは境界を越えるごとに1通（次の通知の前に価格が範囲内に戻る必要があります）で、ウォッチのクールダウンも引き続き適用されます。Market planner でオフにできます。DMはメンバーの言語で書かれ、他のダッシュボードのリマインダーと同様に `DASHBOARD_URL` と `DASHBOARD_API_TOKEN` が必要です。
- Discordでコミュニティイベントに参加登録。ダッシュボードのコミュニティイベントの投稿に **Join**、**Leave**、**My status** ボタンが付き、ボットは押されるたびにメンバーのDiscord言語で非公開に返信します。参加かキャンセル待ちか（何番目か）、開始時刻、参加人数、そしてカレンダーに追加する **Google Calendar** と **Apple / Outlook (.ics)** ボタンです。Join を押すとダッシュボードでの登録と同じ枠を確保し、投稿の参加人数は1分以内に更新されます。開始前のリマインダーDMには、キャンセル待ちの次のメンバーに枠を譲る **I can't make it** ボタンが付きました。ダッシュボード2.0.24と `DASHBOARD_URL` + `DASHBOARD_API_TOKEN` が必要です。
- メンバーごとの言語でDM。リマインダー、メンテナンス不足やマーケットアラートのDM、チケットのクローズメモ、スタッフ応募への返信、ハニーポットの通知、音楽のDMが、メンバーの言語で書かれるようになりました。ダッシュボードで選んだ言語、なければ最後にボットと使ったDiscordの言語、それもなければサーバーの言語です。ボットは各メンバーの言語を、起動時に自動作成される新しいテーブル `bot_member_locales` に記憶します。`BOT_TRANSLATIONS=false` なら引き続きすべて英語のままです。公開パネルは Translate ボタン付きで英語のままです。
- ダッシュボードのメンバー履歴にDiscordのモデレーション。ボットは、Discordの監査ログにあるBAN、BAN解除、キック、タイムアウト、タイムアウト解除、AutoModによるブロックを、誰が行ったか（ボットのコマンド、Discord自身のメニュー、AutoMod）にかかわらずダッシュボードに送るようになり、スタッフはダッシュボードの Members ページのメンバー履歴でそれらを確認できます。送られるのは操作、メンバー、実行者、理由、時刻だけです。`DASHBOARD_URL` と `DASHBOARD_API_TOKEN` が必要です。2.0.24より古いダッシュボードには、ログを1行出した後は送信しません。**ボットに View Audit Log 権限を付与してください**（ない場合は起動時に警告をログに出します）。ボットは Guild Moderation ゲートウェイインテントも要求するようになりましたが、Developer Portal での設定は不要です。

### 修正

- ギブアウェイで **Enter** を押すと「This control is no longer available」という返信も出ることがありました。ギブアウェイのボタンは現在有効なコントロールとして認識されるようになりました。

## [2.0.23] - 2026-12-08

### 追加

- 任意の高速建築。サーバー情報パネルに新しい「Optional • Fast build」ブロックが追加され、建築と充填を大幅に速くする3行(`m_DefaultBuildAndFillTimeInSeconds`、`m_BuildAndFillStartThresholdTimerInSeconds`、`m_BuildableBuildAndFillHoldTimes`)が載っています。ワンクリックスクリプト `crimson-skies-config.ps1` は「Do you want fast build? (y/n)」と尋ね、「はい」と答えたときだけそれらを追加します。
- 新しい設定がプレイヤーに届きます。サーバー情報パネルのプレイヤー設定が変わるたびに、ボットはサーバー情報チャンネルに「Player settings updated」通知を投稿し、何が変わったか(新規・変更・削除された行。例: `Vehicle.MaxVehiclesPerPlayer`: `50` → `100`)と更新方法(パネルから `Game.ini`/`Engine.ini` を編集するか、`crimson-skies-config.ps1` を再実行する)を正確に示します。残るのは最新の通知だけで、新しい通知が投稿されると古いものは削除されます。2.0.23 の初回起動時に、このリリースの変更についての通知が1件投稿されます。
- サービス状態へのチェックイン。`DASHBOARD_URL` と `DASHBOARD_API_TOKEN` が設定されていると、ボットは1分ごとにダッシュボードへチェックインします。これにより、ダッシュボードの新しい Service status ページで、ボットが Discord に接続しているか(とその ping)、データベースが応答しているか、Discord チャットブリッジがゲームの RabbitMQ に接続しているか、音楽プレイヤーに音楽サーバーがあるかを表示できます。送信されるのは状態フラグと数値だけです。チェックインに失敗した場合は、再び成功するまで一度だけログに記録されます。
- コリオリの嵐の段階。嵐パネルと `/storm` は、ゲームの進行どおりに嵐を表示するようになりました。6時間の Communinet 警報、約9時間の発達、約1時間のピーク、そして深部砂漠のワイプとリセットで、各段階に時刻があり、現在の段階に印が付きます。パネルには嵐で消えるもの(深部砂漠の建造物、乗り物、コンテナ、戦利品。スパイスフィールド、資源ノード、注目地点は移動します)と安全なもの(キャラクター、スキル、ハガ盆地の拠点、深部砂漠の外に保管したもの)も表示され、ワイプ後の数時間は「Deep Desert reset: new layout」と表示されます。
- コンソールなしでも嵐の時刻を表示。コンソールがコリオリのサイクルを報告しない、または接続できない場合、嵐パネル、`/storm`、アラート、カウントダウンチャンネル、AI の回答は、代わりに毎週のリセット予定を使います(新しい `STORM_FALLBACK_SCHEDULE`。既定値は公式北米サーバー向けの `tue 10:00` UTC、ヨーロッパは `tue 05:00`、`off` で無効)。

### 変更

- 嵐は深部砂漠のワイプを基準に計算されます。コンソールのコリオリ時刻は深部砂漠がリセットされる時刻です。嵐は24時間の枠として表示されるのではなく、その約10時間前から発達し始めるようになりました。嵐アラートは発達前に通知し、深部砂漠がいつワイプされるかも伝えます。嵐の間、カウントダウンチャンネルは「Storm now, wipe in 5h」と表示し、AI の嵐に関する回答とコリオリの情報(`/dune`)は、段階、公式のリセット時刻、ワイプされるものを扱います。
- AI はプレイヤーを wiki に案内する代わりに、ゲームの質問に自分で答えます。ゲーム内チャットで「when was Chapter 2 for Dune: Awakening released?」と聞かれると、2025年9月11日(アップデート1.2と同時)と答えるようになりました。以前はゲーム wiki の検索が質問全体(「Chapter 2 Dune Awakening released」)を送っていたため何も見つかりませんでしたが、今はゲーム名と「released」を除いて再検索し、番号付きの名前(「Chapter 2」)でも試します。また AI には、wiki を案内したり検索を頼んだりしないよう指示しています。
- 回答の材料が大幅に増えました。ボットは Dune: Awakening wiki 全体のスナップショット(awakening.wiki の各記事の冒頭、1,500ページを大きく超える量: 場所、アイテム、武器、乗り物、NPC、契約、ジャーニー、アップデート)を内蔵し、ライブの wiki が遅いときや停止しているときでも使えます。パッチやアップデートに関する質問にはゲームの公式 Steam ニュース(パッチノート、ホットフィックス、アップデートのお知らせ)を読みます。さらに、内蔵のゲーム情報がゲームと各アップデートのリリース日を把握するようになりました: 発売(Head Start 2025年6月5日、正式発売 2025年6月10日)、チャプター1〜3、アップデート1.4(セルフホストサーバー)、アップデート1.5(コンソール版発売とシングルプレイ)、アップデート1.6 Blood and Ice(Polar Sink、2026年12月1日)、キャラクター移行、そしてすべての DLC パック。スナップショットのページが使われるのは誰かがボットに質問したときだけで、勝手に答えることはありません。
- サーバー情報パネルに新しいクライアント設定。`Game.ini` には、土地の権利、インベントリ、ランドスラードの設定に加えて、Base Backup Tool のマップ制限(Polar Sink の `PolarCap_1` を含む)と DuneGameMode セクション(耐久度の減少が半分、水の消費が半分、嵐の中では水の消費が2倍)も入りました。
- `Engine.ini` の手順が復活しました: `[ConsoleVariables]` と `Vehicle.MaxVehiclesPerPlayer=100` により、プレイヤーは最大100台の乗り物を所有できます。ワンクリックスクリプトはこの設定を削除するのではなく設定し(古い値は置き換えます)、「Server settings at a glance」には乗り物の上限、サバイバル設定、任意の高速建築が載ります。

## [2.0.22] - 2026-12-07

### 追加

- `/profile` がゲームサーバーからキャラクターの情報をさらに表示します。各専門化ツリーのレベルと所持しているキーストーンの数、ほかのバイタルと並ぶ凍傷スタック、そして新しい **Collection** セクションで研究の進み具合、解放したカスタマイズの数、車両バックアップまたは回収用に保管中の車両の数が分かります。2026年12月以降の RedBlink コンソール（v1.4.75 以降）が必要です。古いコンソールが報告しない項目は表示されません。

### 修正

- 翻訳された返信で行の後半が英語のまま残らなくなりました。`/profile` のアクティビティ行のように「 · 」で複数の部分をつなぐ行は、部分ごとに翻訳されます。

## [2.0.21] - 2026-12-07

### 変更

- ガイドスカウトが投稿するガイドはすべて、ボット自身のガイドと同じく完全に書き下ろされたガイドになりました。ページの見出し一覧と「ガイド全文を読む」リンクではなく、`##` セクション、番号付きの手順、箇条書き、**太字**の名前や数値で書かれます。AI モデル（`CHATBOT_AI`）が各ガイドを数セクションずつ書くので長いページも最後までカバーされ、すべての部分がうまく書けたときだけ投稿されます（3 回失敗したページは除外）。AI モデルがない場合や `GUIDE_SCOUT_AI=off` の場合、スカウトはリンクだけの要約をもう投稿せず、新しいガイドは AI が書けるようになるまで待ちます。CPU 使用量は 2.0.20 と同じで、チェックごとに 1 件の執筆、最初のチェックは起動の 20 分後です。
- スカウトが見つけた Method のガイドをすべてカバーする 17 本の新しいガイドが加わり、ゲームガイドは合計 74 本になりました。Testing Stations 136（火）、195（毒）、24（闇）、89（放射線）、152（電気）と The Old Quarry のおすすめビルド、5 クラスすべてのクラスガイド、メインストーリー第 2 幕（A Sign From Above、Water Fat、The Jackal、Searching for Answers）と、謎解きの答えをネタバレ扱いにした The Great Convention 第 3・4・5 幕、Lost Harvest DLC の全クエスト、Arrakeen と Harko Village のソーシャルハブの契約、Landsraad の各討伐タスクの稼ぎ場所、Gun Parts・Blade Parts・Sinkcharts の納品タスク、The Old Quarry の武器と防具のランキング、ユニーク車両パーツのおすすめです。キャラクター作成、ファストトラベル（ワールドマップ付きに）、Trials of Aql のガイドも拡充しました。
- スカウトが 2.0.19 と 2.0.20 で投稿したリンクだけの投稿は、次回起動時に置き換えられます。ページが書き下ろしガイドでカバーされた投稿は、その場でそのガイドに変わる（同じスレッド、同じフォーラム）か、ガイドが別のフォーラムにある場合は削除されます。終了したイベント（Scourge イベント、CHOAM のサルベージ権）の投稿は削除され、それ以外のリンクだけの投稿はキューに入り、AI がその場で書き直します。削除にはガイドフォーラムでの「スレッドの管理」権限が必要で、権限がない場合はログに記録し、次回起動時に再試行します。

## [2.0.20] - 2026-12-06

### 追加

- メンバー向けの使い方ガイド。`HOW_TO_CHANNEL_ID` にフォーラムチャンネルを設定すると、ボットとダッシュボードの使い方を説明する19本のガイドを投稿します。**How-to** タグ付きで、ゲームガイドと同じように最新の状態に保たれます：はじめに（ボットにスレッドの管理権限があれば上部に固定）、Link Account ボタンでのゲームキャラクター連携、ダッシュボードへのサインイン、プロフィール、ランキングと週間賞品、Solaris の移動とカジノ、ライブマップ、ライブチャットとゲーム内AI、ボットとの会話、リマインダーと嵐アラート、プレゼント企画、アドベントカレンダーとシーズン、ポーカー、レベル、ボイスルームと音楽、チケット、提案とロードマップ、言語と翻訳、ダッシュボードの案内、そしてメンバー用コマンドの早見表です。ダッシュボードのページへのリンクは `DASHBOARD_URL` を使い、連携・チケット・ロールなどのチャンネルは既存のチャンネル設定でメンションされるため、ガイドはあなたのサーバーを指します。未設定のものは通常のテキストになります。ガイドスカウトはこのフォーラムには投稿しません。
- アップデートのたびに Bot の Pterodactyl egg が最新に保たれるようになりました。`PTERODACTYL_URL` とアプリケーション API キー（`PTERODACTYL_APPLICATION_KEY`）があれば、新しいリリースごとにサーバーの起動コマンドと Docker イメージだけでなく egg そのものも更新されます。新しい設定は既定値付きで Startup タブに現れ、変わった説明・既定値・ルールは更新され、なくなった設定は削除され、インストールスクリプトとイメージもリリースに合わせて変わります。egg の説明には対応するリリースが表示され、すでに設定した値は決して変更されません。Pelican パネルでは API が直接行います（キーに Eggs の読み取りと書き込みを付与してください）。Pterodactyl の API は egg を編集できないため、そこでは `PTERODACTYL_ADMIN_USER` と `PTERODACTYL_ADMIN_PASSWORD`（アカウントが二要素認証を使う場合は認証アプリのシークレット `PTERODACTYL_ADMIN_TOTP_SECRET` も）でパネルの管理画面にサインインし、Nests で新しい egg をインポートし、結果を確認してサインアウトします。そのためにはパネルの reCAPTCHA をオフにする必要があります。管理者サインインがない場合、新しい egg は `.arrakis/pterodactyl-egg.json` に保存され、違いはリリースごとに一度コンソールに表示されます。変更されるのは Bot 自身の egg だけで、失敗したサインインの再試行は早くても 6 時間後、`PTERODACTYL_EGG_SYNC=false` で egg には触れません。Pterodactyl では新しい管理者設定を用意するため、2.0.20 の egg を一度だけ手動でインポートしてください。その後はアップデートのたびに自動で行われます（次回のサーバー再起動から）。
- 加工済みの氷ランキング。`/leaderboard ice` は、所持している分と所有する拠点に保管している分を合わせた加工済みの氷でプレイヤーを順位付けし、各行に内訳を表示します。`LEADERBOARD_ICE_CHANNEL_ID` を設定すると、そのチャンネルでライブ投稿も更新し続けます。加工済みの氷がないゲームバージョンのサーバーでは、空のランキングの代わりに短いお知らせが表示されます。
- 拠点建築ランキング。`/leaderboard builders` は、所有する拠点の建築パーツ数、次に設置物（機械、保管庫、家具）の数でプレイヤーを順位付けし、それぞれの所有拠点数も表示します。拠点は所有者だけに数えられ、共同所有者には数えられません。ライブ投稿には `LEADERBOARD_BUILDERS_CHANNEL_ID` を設定してください。
- `/factions` で Atreides・Harkonnen・中立のプレイヤー数を 1 本のバーで表示します。左が緑の Atreides、中央が白の中立、右が赤の Harkonnen で、それぞれの人数と割合も出ます。数値はダッシュボードから取得し（`DASHBOARD_URL` と `DASHBOARD_API_TOKEN` が必要）、各キャラクターは勢力の評判が高い方の家に数えられます。評判がない、または両方同じ場合は中立です。`private:true` で自分だけに表示します。

### 変更

- ゲームチャットチャンネルを整理します。ブリッジチャンネルごとに一度だけ、ボットは 2.0.19 より前の旧形式の中継行（`**[Hagga Basin] Keane:** text`）を削除し、チャンネルにはプレイヤー名とアイコン付きの新しい表示だけが残ります。メンバーのメッセージ、新しい Webhook の行、ボットのその他の投稿はそのままです。チャンネルの完了を記録するために PostgreSQL が必要で、起動後にバックグラウンドで実行され、削除した行数をログに出します。そのチャンネルでボットに「メッセージの管理」権限を与えるとずっと速くなります。`CHAT_BRIDGE_CLEANUP=off` でスキップできます。
- ハニーポットが有名なハニーポットボットと同じように動くようになりました。デフォルトでは、トラップチャンネルに投稿した人を**キック**します（ソフトBAN：BAN してすぐ解除）。これにより Discord がその人の直近 1 時間の全チャンネルの投稿も削除し、アカウントを守れたら再参加できます。`HONEYPOT_ACTION` は `softban`（デフォルト、`kick` も可）、`ban`、`timeout`、`log` になりました。`HONEYPOT_DELETE_MINUTES` でメッセージを削除する範囲を設定します（デフォルト 60、最大 7 日、0 で残す）。処理の前に、捕まったことと乗っ取られたアカウントの守り方を DM で伝えます（`HONEYPOT_DM`、デフォルトでオン。`HONEYPOT_REINVITE_URL` でキックの DM に再参加リンクを追加）。`HONEYPOT_TIMEOUT_FIRST=true` は先に 1 時間タイムアウトし、再参加しても残ります。`HONEYPOT_FORWARD_MESSAGE=true` は投稿内容をログチャンネルに転送します。トラップで他のボットのスラッシュコマンドを使ったメンバーも捕まります。
- ハニーポットの警告が短くなりました。投稿するとどうなるかの 1 行と、捕まえるたびに更新され、引き続き詳しい状況を開けるカウンターボタン（**Kicks: 12**、**Bans: 3**…）です。ログにはメンバー名（メンションなし）、アカウント作成日時と参加日時、失敗した処理が表示されます。BAN には 1 日間、「メンバーを BAN」権限を持つスタッフ向けの **Unban** ボタンが付きます。トラップに投稿したスタッフやオーナーは無視されずにログに記録され、メンバー向け DM をプレビューとして受け取ります。
- egg のすべての設定がサーバーの Startup タブで表示・編集できるようになりました。以前はパネル管理者しか見られなかったトークン、パスワード、キーも含まれるので、Bot の設定全体をパネルから管理できます。サーバーの Startup にアクセスできる人は誰でもそれらを読めるため、そのアクセスは Bot の認証情報を任せられる人にだけ与えてください。
- Discordのすべてのランキングで全員を表示します。ライブランキング投稿には、10人を超えると「前へ」「次へ」「最後」ボタンが付き、押すとそのページの全ランキングの自分専用コピーが開くため、ページ送りで共有投稿が他の人の画面で動くことはありません。`/leaderboard` の返信では誰でもページボタンを押せるようになりました。実行したメンバーはその場でページを送り、他のメンバーには返信の操作期限が切れた後でも自分専用のコピーが届きます。

### 修正

- 中継されたゲームチャットのプレイヤーアイコンが、黙って表示されなくなることはなくなりました。起動時にボットはダッシュボードがアイコンを配信しているか（`<DASHBOARD_URL>/api/assets/chat-avatars/001.png`）を確認し、「Player icons are on」か、読み込めない正確な理由をログに出します：404（2.0.19 より古いダッシュボード、または `DASHBOARD_URL` の誤り）、リダイレクト、Cloudflare などダッシュボードの前段によるブロック、または接続不可。`DASHBOARD_URL`、PostgreSQL、Webhook がないためにアイコンがオフの場合もそう伝え、PostgreSQL がプレイヤーのアイコンを保存できないときは警告します。
- ボットがCPU上限に張り付かなくなりました。2.0.19のガイドスカウトは、起動直後と毎回のチェックのたびにAIモデル（`CHATBOT_AI`）に長いガイドを最大3本書かせており、1本あたり最大10分間CPUをフルに使っていました。さらにモデルは2コアに制限されたサーバー（Pterodactylの「CPU上限200%」）でも8スレッドを使っていたため、余分なスレッドが互いを待つだけでCPUが上限に張り付いていました。今後はモデルのスレッド数がサーバーのCPU上限に従います（`CHATBOT_AI_THREADS=auto`、新しい既定値：サーバーが使えるコア数より1つ少なく、最大8。上限より大きい数は上限まで下げられます）。AIが書くガイドはチェックごとに1本で、作業も短くなり（最大5分）、最初のチェックは起動の20分後に行われます。書き上げたものの投稿できなかったガイドは、書き直さずに次回投稿されます。`GUIDE_SCOUT_AI=off` にするとスカウトは動いたまま、AIの文章の代わりにリンク付きの要約を投稿します。

## [2.0.19] - 2026-12-06

### 追加

- Dune: Awakening のガイドがそろったガイドフォーラム。`GUIDES_CHANNEL_ID`、`GAME_TIPS_CHANNEL_ID`、`BUILDS_CHANNEL_ID`、`CRAFTING_CHANNEL_ID`、`RESOURCES_CHANNEL_ID` にフォーラムチャンネルを設定すると、ボットがゲームバージョン 1.6.0 に対応した 57 本の完全なガイドを、1 本ずつフォーラム投稿として公開します。guides にはアクルの試練、Polar Sink のストーリー、テストステーション、各クラストレーナーのクエストライン、ディープデザートでの生存とルート、ランドスラード、Lasgun。game-tips には生存、ワーム、嵐、勢力、税、PvP、寒さ。builds にはキャラクタービルド、専門化、拠点建築。crafting にはオーグメント、最強の武器・防具・ツール、すべての乗り物。resources には水、スパイス、各鉱石、Polar Sink の素材、各クラフト部品の集め方。投稿には手順、場所、数値があり、タグ付けされ、ガイドが更新されるとその場で編集されます。削除された投稿が再投稿されることはありません。
- ボットは新しいガイドを探し続けます。6 時間ごと（`GUIDE_SCOUT_HOURS`）にまだ投稿していない Dune: Awakening のガイドをウェブで探し、最大 3 本（`GUIDE_SCOUT_POSTS_PER_RUN`）を **New** タグ付きで合うフォーラムに投稿します。ボットの AI（`CHATBOT_AI`）がオンなら、それぞれボット自身の言葉で書いた完全なガイドになり、オフならガイドの内容の要約とリンクになります。`GUIDE_SCOUT=off` でオフにできます。ガイド投稿は元になったサイトを末尾の小さな行に記載し、`GUIDE_SOURCES=off` で非表示にできます。
- どのメッセージでも翻訳。メッセージを右クリック（または長押し）→ **アプリ** → **Translate** で、あなたの Discord の言語での非公開コピーが表示されます。項目名もあなたの言語で表示されます（Übersetzen、Traduire、Traducir…）。ボット自身の投稿はカタログからすぐに翻訳され、メンバーのメッセージはボットの AI モデル（`CHATBOT_AI`）を使います。AI がオフまたは混雑中のときは、短いメモと **Open in Google Translate** リンクが代わりに届きます。翻訳で誰かにメンションが飛ぶことはありません。
- Discord の AutoMod ルール。`AUTOMOD_RULES=on` にすると、ボットがサーバーに AutoMod ルールを作成し、最新に保ちます。Discord の侮辱語・性的コンテンツのリスト、スパム検出、レイド対策付きのメンションスパム（`AUTOMOD_MENTION_LIMIT`、既定値 6）、他サーバーへの招待リンク（`AUTOMOD_BLOCK_INVITES`。自分のサーバーの招待は許可されたままで、`AUTOMOD_INVITE_ALLOW` で追加可能）、そして独自の `AUTOMOD_BLOCKED_WORDS` です。`AUTOMOD_ALERT_CHANNEL_ID` で Discord の通知をスタッフチャンネルに送り、スタッフロール（または `AUTOMOD_EXEMPT_ROLE_IDS`）は対象外になります。スタッフが手動で作ったルールは変更されません。`AUTOMOD_RULES=remove` でボットのルールを削除します。「サーバー管理」権限が必要です。
- サーバー設定をワンクリックで適用。サーバー情報パネルに `crimson-skies-config.ps1` ファイルがあります。ゲームを閉じ、ファイルを右クリックして **PowerShell で実行** を選んでください。`Game.ini` と `Engine.ini` をバックアップし（同じ場所に `.bak` ファイルとして）、サーバーのセクションを `Game.ini` に書き込み（古いコピーは置き換え）、以前のパネルが求めていた行を削除し、`Engine.ini` から `Vehicle.MaxVehiclesPerPlayer` を削除します。パネルに表示されるのと同じ設定から作られるので、両者は常に一致します。

### 変更

- ゲーム内チャットが Discord で本物の会話のように見えるようになりました。各行は、ボットが毎行に付けていた太字の `[Hagga Basin] Keane:` という接頭辞の代わりに、**Keane · Hagga Basin** や **Keane · Proximity** のようにプレイヤー自身の名前と発言場所、そしてプレイヤー専用の Dune アイコンで表示されます。同じプレイヤーの連続した行は通常の Discord メッセージのようにまとめられます。ボットはブリッジチャンネルごとに 1 つの Webhook を使うので、そこで **ウェブフックの管理** 権限を与えてください。権限がない場合や `CHAT_BRIDGE_WEBHOOKS=off` の場合は、``**Keane** `Hagga Basin` text`` の形でボットが投稿します。各プレイヤーには、ゲームチャットで初めて発言したときにランダムに選ばれる 120 種のオリジナル Dune アイコン（サンドワーム、クリスナイフ、オーニソプター、双子の月、サンパー、スパイスブロウなど、6 色）のうち 1 つが割り当てられます。ボットが記憶するので変わることはなく、2 人のプレイヤーが同じアイコンになることもありません。アイコンはダッシュボード（`DASHBOARD_URL`）から配信され、PostgreSQL に記憶されます。どちらかがない場合は、シンプルな既定のアバターになります。
- Polar Sink マップ（`PolarCap_1.0`）からのチャットは、生のマップ名ではなく **Polar Cap** と表示されます。
- Crimson Skies でディープデザートの PvP が有効になりました。FAQ パネルにそう記載され（「PvE + Deep Desert PvP」）、「Crimson Skies は PvP と PvE のどちら？」への回答はディープデザートでは他のプレイヤーに攻撃されることがあると説明し、チャットボットは「このサーバーは PvP？」にこれをもとに答えます。
- サーバー情報パネルに新しいプレイヤー設定が表示されます。`Game.ini` は BuildingSettings（土地区画 9 セグメント、Base Backup Tool の 30 分制限、建築制限の上限オフ）、InventorySystemSettings（80 スロット、容量 500）、LandsraadSettings のセクションだけになりました。`Engine.ini` の手順はなくなり、旧来の 50 台の乗り物の行も消えたため、ゲーム既定の乗り物上限が適用されます。新しい「サーバー設定の概要」セクションは、ランドスラード（7 日サイクル、布告 3 件、プレイヤー投票と領地支配オン、サイクルごとに制御ポイント 2、上位 5 ギルド、契約は最大 3 件同時進行・デイリーボーナス 70・タスク目標 56,000）を含め、設定をわかりやすい言葉でまとめています。

### 修正

- 嵐のカウントダウンチャンネルがアクティビティログを埋め尽くさなくなりました。ボットが `STORM_COUNTDOWN_CHANNEL_ID` のチャンネル名を変更するたびに、Discord の監査ログから「ChannelUpdate」エントリがアクティビティログチャンネルに転送されていました。ボットはこのチャンネルの自分による名前変更をスキップするようになりました。他の人による変更や、その他すべてのチャンネル更新は引き続き記録されます。

## [2.0.18] - 2026-12-05

### 追加

- PvP ランキングを追加しました。`/leaderboard pvp` は、ゲームコンソールが記録した戦闘履歴（`/profile` と同じ数値）にもとづき、プレイヤーを PvP キル数順に、デス数と K/D 比とともに並べます。数えるのはプレイヤー同士の戦闘だけで、嵐やサンドワーム、自分のミスによる死亡は含まれず、PvP 戦闘をしたことのないプレイヤーは表示されません。`LEADERBOARD_PVP_CHANNEL_ID` を設定すると、ボットはほかのライブランキングと同じように、順位が変わるたびにその場で編集されるライブ PvP 投稿もそのチャンネルに置きます。ボットのほかの部分と同じように翻訳されます。
- ボットが最初から Dune: Awakening を知っているようになりました。組み込みの回答は、乗り物（Sandbike、Treadwheel、Buggy、Sandcrawler、Scout・Assault・Carrier の各オーニソプター）、地域（Hagga Basin、ディープデザート、Polar Sink、Arrakeen、Harko Village）、コリオリの嵐、サンドワーム、スパイス、水とスティルスーツ、暑さ、シールド、Solari、勢力、ランドスラードと 5 つのディシプリンを、Discord とゲーム内チャットの両方でカバーします。
- Web 検索は Dune の設定 wiki や Wikipedia より先に Dune: Awakening の wiki（awakening.wiki）を調べるため、ゲームに関する質問にはゲームの答えが返ります。`CHATBOT_GAME_WIKI_URL` で変更でき、`none` でオフになります。
- `/dune` は Dune: Awakening のクイックリファレンスです。トピック（乗り物、地域、コリオリの嵐、サンドワーム、スパイス、水、シールド、勢力、クラスなど）を入力し始めると、ボットの AI が使うのと同じ内蔵情報で答えます。`private` を付けると自分だけに表示されます。
- プレゼント企画。スタッフが `/giveaway start` で賞品、期間（最大60日）、当選者数を指定して開始します。メンバーは **参加** を押して参加し、もう一度押すと取り消せます。時間になるとボットが当選者を無作為に抽選し、投稿を終了済みにして当選者をメンションします。`/giveaway end` で早めに終了、`/giveaway reroll` で当選者をもう1人抽選、`/giveaway list` で開催中の企画を表示します。
- チャンネル一覧に嵐のカウントダウン。`STORM_COUNTDOWN_CHANNEL_ID` を設定すると、ボットがそのチャンネル名を10分ごとに次のコリオリの嵐までの残り時間（例：「🌪️ 嵐まで 2d 4h」）にサーバーの言語で変更します。ボットにはそのチャンネルのチャンネル管理権限が必要です。
- 週間レースの結果。`WEEKLY_RECAP_CHANNEL_ID` を設定すると、ソラリスレースまたはダンジョン攻略レースの1週間が締め切られたとき、その週の優勝者と賞品をボットが一度だけ投稿します。`WEEKLY_RECAP_ROLE_ID` で投稿ごとにロールをメンションできます。
- ランキングで自分を探せます。`/leaderboard solaris`、`playtime`、`pvp` に `player` の名前を指定すると、そのキャラクターのいるページが開き、順位を示す行が表示されます。名前の一部でも構いません。
- `/leaderboard halloffame` は、週間優勝回数の多いキャラクターと直近4週の優勝者を、ダッシュボードの新しい殿堂から表示します。

### 修正

- AI がほかのゲームや映画から答えをでっち上げなくなりました。ゲーム内チャットで「Scout オーニソプターとは？」と聞かれ、スター・ウォーズのスピーダーバイクだと答えていました。チャットボット、ゲーム内の **Arrakis** AI、チケットヘルパーは、明らかに別の話題でない限りすべての質問を Dune: Awakening についての質問として扱い、根拠がないときは推測せずに「わからない」と答えるようになりました。
- 2.0.17 でスラッシュコマンドが更新されなくなっていました。翻訳された説明を含む `/player` が Discord の 1 コマンドあたり 8,000 文字の上限を超えたため、Discord がコマンド一覧全体を「Command exceeds maximum size (8000)」で拒否していました。繰り返し使われているいくつかのオプション説明を短くして（「Dune player ID.」「Confirm this action.」「Console confirmation phrase.」）上限内に戻し、すべてのコマンドのサイズを全言語で確認するテストを追加したので、同じ問題が再びリリースされることはありません。

## [2.0.17] - 2026-12-04

### 追加

- Discord にライブのランキング投稿を追加し、それぞれ専用のチャンネルに置けるようにしました。`LEADERBOARD_SOLARIS_CHANNEL_ID`、`LEADERBOARD_DUNGEONS_CHANNEL_ID`、`LEADERBOARD_PLAYTIME_CHANNEL_ID` を設定すると、ボットが各ランキングをそのチャンネルに投稿し、同じ投稿を編集して最新に保つので、メンバーはコマンドを使わずに誰がトップかを確認できます。Solari の投稿には今週のレース（賞品と先週の勝者）と、銀行・手持ち・拠点保管の内訳付きの歴代トップ 10 が、ダンジョンの投稿には週間攻略レースと最速攻略が、プレイ時間の投稿にはプレイ時間が最も長い 10 キャラクターが表示されます。ボットは 2 分ごとに確認し（`LEADERBOARD_REFRESH_MINUTES`、1〜60）、順位が変わったときだけ投稿を編集します。チャンネルを設定していないランキングはオフです。投稿には Translate ボタンがあり、削除された投稿は次の確認で復活します。
- `/leaderboard playtime` で、すべてのキャラクターを総プレイ時間順に 1 ページ 10 件で表示します。ボットのほかの部分と同じように翻訳されます。

### 変更

- AI の回答に出典が表示されなくなりました。チャットボット、ゲーム内の **Arrakis** AI、チケットヘルパーは最新の回答のために引き続きオンラインで調べますが、回答の最後に「出典」の行や参照元サイトへのリンクが付かなくなりました。天気、辞書、Steam、為替の回答からも出典の行がなくなり、ボットがチャットから学んだ回答も元のメッセージにリンクしなくなりました。ニュースの見出しは引き続き記事にリンクします。
- ゲーム内チャットでは誰もメンションできないため、ゲーム内 AI の回答はプレイヤー名の前に **@** を付けなくなりました。回答は、ゲーム内でもマップの Discord ブリッジチャンネルでも「[Arrakis AI] プレイヤー名 …」と表示されます。

### 修正

- ボットがゲームに接続できないときに、キャラクターの連携が止まったままになることがなくなりました。**連携**、**確認**、**連携解除** は、アダプタートークンが間違っている場合もアダプターがオフの場合もサーバーが落ちている場合も、一般的な「インタラクションに失敗しました」エラーではなく、ゲームサーバーの連携サービスが現在利用できないことを伝える短いメッセージで応答します。`ADAPTER_TOKEN` も送信前に整えられ（空白、余分な引用符、貼り付けられた `Bearer ` 接頭辞を除去）、起動時にボットがトークンを一度確認し、Console に拒否された場合は `DUNE_DISCORD_ADAPTER_TOKEN` を示すわかりやすい警告を 1 件ログに出します。新しいメッセージもボットのほかの部分と同じように翻訳されます。

## [2.0.16] - 2026-12-04

### 追加

- `/profile` でキャラクターの情報がさらに表示されるようになりました。新しい **戦闘と活動** セクションには、Console が記録した戦闘履歴にもとづく PvP キル数、PvP デス数、K/D 比に加え、ダンジョン攻略回数と総プレイ時間が表示されます。**通貨** には所持している加工済みの氷（ゲームアップデート 1.6.0）が、**バイタル** には **日射病** タグ付きの熱疲労と、ゲームが保存するようになれば寒さゲージと凍傷の段階が加わります。新しい行もボットのほかの部分と同じように翻訳されます。
- `/leaderboard solaris` の週間 Solaris レースに、銀行・所持・拠点保管の Solaris がすべて対象になること、ゲーム中のプレイヤーは 30 秒ごとに確認されることが表示されるようになりました。ダッシュボードはオンラインの全員を 30 秒ごとに読み直すようになったため、週間順位は完全更新の合間にプレイヤーが稼いだ分にも追いつきます。

### 修正

- アップデート監視プロセスが数分ごとに「Up to date」でコンソールを埋めなくなりました。「Up to date」はボットの起動時に一度、そしてバージョンが変わったときにだけ表示され、新しいものが見つからない確認では何も出ません。見つかったアップデート、インストール、失敗した確認はこれまでどおりログに残ります。

## [2.0.15] - 2026-12-04

### 追加

- ゲーム内から AI に質問できます。マップチャットのメッセージを **Arrakis** と質問で始めると（例:「Arrakis 次の嵐はいつ?」）、少しあとでボットのチャットボットが同じマップチャットに **[Arrakis AI]** のタグを付けてあなた宛てに答えます。Discord のチャットボットが知っていることはすべて知っています。FAQ、スタッフが教えた回答と学習した回答、コマンド一覧、嵐、サーバーの状態、Solari ランキング、Web 検索、そして `CHATBOT_AI` がオンならボット自身の AI モデルです。質問と回答はそのマップの Discord ブリッジチャンネルにも表示されます。`CHAT_BRIDGE_ROUTES` のマップで動作し、チャットブリッジとチャットボットがオンなら常にオンです。止めるには `GAME_CHAT_AI=off` を設定してください。各プレイヤーは15秒に1回質問でき（`GAME_CHAT_AI_COOLDOWN_SECONDS`）、各マップへの回答は1分あたり最大6件です（`GAME_CHAT_AI_PER_MAP_PER_MINUTE`）。`GAME_CHAT_AI_TRIGGER`、`GAME_CHAT_AI_TAG`、`GAME_CHAT_AI_MAX_LENGTH`（400文字）で、呼びかけの言葉、タグ、回答の長さを変えられます。`GAME_CHAT_AI_GUILD_CHAT=on` にするとギルドチャットでも答えます（ゲーム内ではギルドチャットとパーティーチャットは同じです）。答えるのはそのギルドのチャットだけで、ギルドチャットを Discord に投稿することはありません。`chat.guild.*` への書き込みと `chat.intercept` の読み取り権限が必要です。近距離チャットとささやきには決して答えません。
- すべての変更履歴の投稿に **Translate · Übersetzen · Traduire** ボタンが付きました。変更履歴フォーラムのリリース投稿、そのノートの各パート、`/changelog` にボタンがあり、押すとリリース全体をあなたの Discord 言語にした非公開のコピーが表示されます。ノートはダッシュボードの翻訳済みリリースノートから取得します。ダッシュボードでまだ翻訳されていないリリースは、`CHATBOT_AI` がオンならボット自身の AI モデルが翻訳し（リリースごとの最初の押下は CPU で数分かかることがありますが、以降はすぐです）、オフなら英語のまま、その旨の一文を添えて表示します。既存のリリース投稿には、ボットの次回起動時にその場で編集してボタンが付くため、再投稿はされません。
- ボットの README にコミュニティ Discord へのリンクを追加しました: [discord.gg/crimsonskies](https://discord.gg/crimsonskies)。

### 修正

- 自動投稿の **翻訳** ボタンは、非公開コピーの最後の注記をあなた自身の言語で表示するようになりました。以前は、スペイン語、日本語などの新しい言語のメンバーにはこの注記がフランス語で表示されていました。

## [2.0.14] - 2026-12-03

### 追加

- `/advent` でダッシュボードのクリスマス・アドベントカレンダーを Discord に表示します。今日の扉とゲーム内の無料ギフト、次の扉が開く時刻（12月1日から25日まで、毎日米国東部時間の午前0時）、まだ開いている過去の扉のギフト、そしてダッシュボードで受け取るためのボタンが表示されます。ギフトはログアウトから1〜2分以内にゲームに届きます。`/roadmap` と同様に `DASHBOARD_URL` が必要です。
- ボットがさらに10言語に対応しました。英語、ドイツ語、フランス語に加え、中国語（簡体字・繁体字）、イタリア語、日本語、韓国語、ポーランド語、ポルトガル語（ブラジル）、ロシア語、スペイン語（スペイン・中南米）、トルコ語で応答します。Discord のほかの言語は今後のリリースで追加されます。各メンバーには Discord の設定言語でコマンドの返信、ボタン、メニュー、フォーム、オートコンプリート候補が表示され、スラッシュコマンドの説明も Discord のコマンド選択画面にその言語で表示されます。自動投稿の **翻訳** ボタンもすべての言語で使えます。Discord の言語が対象外のメンバーにはサーバーの言語、なければ英語が使われます。`BOT_TRANSLATIONS=false` にすると、これまでどおりすべての返信が英語になります。
- 自動アップデートが速くなりました。アップデート監視は GitHub を2分ごとに確認します（`AUTO_UPDATE_INTERVAL_MINUTES` が `AUTO_UPDATE_INTERVAL_HOURS` に代わります。新しい設定が未設定の間は古い設定も使えます）。`AUTO_UPDATE_GITHUB_TOKEN` がない場合、GitHub はサーバーごとに1時間60件の匿名リクエストしか許可しないため、確認は最短でも5分ごとになります。トークンがあれば、変化のない応答はカウントされません。GitHub のレート制限に達した場合は、再度問い合わせずに GitHub のリセット時刻まで待ちます。ダッシュボードのリリース通知は30秒ではなく10秒ごとに読み取ります。
- ボットが GitHub のリリース Webhook を自分で受け取れるようになりました。パネルでボットのサーバーに2つ目のポートを割り当て、`AUTO_UPDATE_WEBHOOK_PORT` と `UPDATE_WEBHOOK_SECRET` を設定し、ボットのリポジトリのリリース Webhook をそこに向けてください。ボットはダッシュボードを経由せず、リリースから数秒で更新されます。確認を始めるのはボット自身のリポジトリからの署名付きリリース配信だけで、リリースはこれまでどおり検証されます。
- アップデートで Pterodactyl パネルに対応しました。`PTERODACTYL_URL` とアプリケーション API キー（`PTERODACTYL_APPLICATION_KEY`、Servers の読み書き）があれば、監視はインストールする各リリースの egg に合わせてサーバーの起動コマンドと Docker イメージを保ち、設定は一切変えません。クライアント API キー（`PTERODACTYL_CLIENT_KEY`）があれば、変更を反映するためにサーバーを1回再起動します。Pterodactyl は API で egg を編集できないため、新しい egg が追加する変数はコンソールに表示されます。ボット自身がこれらのキーを見ることはありません。

### 修正

- チケット評価フォームが、メンバー自身の言語の「はい」「いいえ」を受け付けるようになりました（「Ja」「Nein」「Oui」「Sí」「はい」など）。以前は英語の単語しか受け付けず、ドイツ語の「Nein」は入力欄に収まりませんでした。

### アップグレード

- 2分ごとのアップデート確認には新しいボットの egg をインポートし（`AUTO_UPDATE_INTERVAL_HOURS` が `AUTO_UPDATE_INTERVAL_MINUTES` に置き換わります）、`AUTO_UPDATE_GITHUB_TOKEN` を設定してください。新しい監視は、このアップデート後の次回の再起動から動きます。

## [2.0.13] - 2026-12-02

### 追加

- ボットがドイツ語とフランス語に対応しました。各メンバーに Discord の設定言語で応答し、コマンドの返信、ボタン、メニュー、フォーム、オートコンプリート候補が英語、ドイツ語、フランス語で表示されます。ほかの Discord 言語のメンバーには、サーバーの言語がドイツ語かフランス語ならその言語、それ以外は英語が使われます。スラッシュコマンドの説明も Discord のコマンド選択画面にドイツ語とフランス語で表示され、コマンド名は全員共通のままです。ボットが自動で行う投稿は英語のままです（下の翻訳ボタンを参照）。リリース投稿と画像カードも同様です。`BOT_TRANSLATIONS=false` にするとすべての返信が英語になります。
- ボットの自動投稿に **翻訳** ボタンが付きました。パネル（ルール、FAQ、ロール、チケット、音楽、ボイスなど）、嵐の警報、歓迎メッセージに **Translate · Übersetzen · Traduire** ボタンがあり、投稿をあなたの Discord 言語にした非公開のコピーを表示します。既存のパネルには、ボットの次回起動時にボタンが付きます。
- `/leaderboard dungeons` と `/leaderboard solaris` の上部に今週のレースが表示されます。今週もっともダンジョンを周回した（または Solaris を稼いだ）上位3キャラクター、各順位の賞品、そして先週の勝者と獲得した Solaris、支払い済みかどうかです。Discord のリマインダーと同様に `DASHBOARD_URL` と `DASHBOARD_API_TOKEN` が必要です。
- AI の **チケットヘルパー** が、サポートチケットでメンバーに最初に返信します。チケットのフォームを読み、FAQ、スタッフが教えた回答、コマンド一覧、Web 検索からすぐに答え、`CHATBOT_AI` がオンならチャットボットの AI モデルを使います。各回答には **スタッフと話す** ボタンと **解決、チケットを閉じる** ボタンがあります。対応できないとき、メンバーが人間を求めたとき（英語、ドイツ語、フランス語）、最後の回答の後（`TICKET_ASSISTANT_MAX_REPLIES`、既定値4）、またはスタッフが返信・担当した時点で、チケットをスタッフに引き継ぎます。スタッフのロールに1回メンションし、チケットカードを **スタッフ待ち** にして、再起動後もそのチケットには二度と返信しません。プレイヤーの通報は直接スタッフに届きます（`TICKET_ASSISTANT_SKIP_CATEGORIES`）。既定ではオフです。`TICKET_ASSISTANT=true` を設定してください。ヘルパーがオンの間、チャットボットはチケットチャンネルでのメンションに応答しません。

### 変更

- `/leaderboard solaris` は、プレイヤーが所有する拠点に保管された Solaris コインも数え、銀行と所持中の Solaris の横に「拠点内」として表示します。共同所有の拠点は所有者の分だけ数えるので、二重に数えられることはありません。
