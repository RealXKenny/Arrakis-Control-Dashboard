# Arrakis Control Bot 릴리스 노트 (한국어)

<!-- docs/changelog/bot.md 번역입니다. 원문과 같은 섹션, 같은 항목 수여야 하며, 다르면 이 번역은 쓰이지 않습니다. -->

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

### 변경

- 서버 초기화 후 Discord 채팅을 게임으로 되돌리기. 게임 서버를 초기화하거나 다시 설치하면서 브리지의 채팅 페르소나가 게임 데이터베이스에서 사라지면, 게임 채팅은 계속 Discord에 도착하지만 Discord 메시지는 더 이상 게임에 나타나지 않고 RabbitMQ는 모든 전송을 계속 확인하므로 봇 쪽에서는 아무 문제도 없어 보입니다. 이제 RabbitMQ 가이드에 **Persona missing after a server wipe** 섹션이 있어 이를 확인하는 방법과 서버의 새 ID를 찾는 방법을 설명합니다. 또한 원래 ID로 페르소나를 되살리는 `guides/sql/restore-chat-persona.sql`을 추가하여 RabbitMQ 사용자와 봇 설정은 그대로 유지됩니다. 이 스크립트는 전부 적용하거나 아무것도 적용하지 않으며, 마지막에 게임 자체 조회로 페르소나를 찾지 못하면 스스로 되돌립니다. 봇 코드나 설정은 바뀌지 않았습니다. [guides/rabbitmq-discord.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/rabbitmq-discord.md#persona-missing-after-a-server-wipe)를 참고하세요.

## [2.0.31] - 2026-12-14

### 추가

- 스레드와 메시지 링크 미리보기. 누군가 이 서버의 스레드 링크를 올리면 봇이 그 스레드를 설명하는 카드로 답합니다. 이름, 채널, 시작한 사람, 태그, 첫 그림이 포함된 첫 게시물, 메시지 수와 멤버 수, **Open thread** 버튼입니다. 스태프가 이 서버의 메시지 링크를 올리면 봇이 그 메시지를 작성자, 시간, 본문, 그림, **Jump to message** 버튼과 함께 패널로 다시 올립니다. 미리보기는 채널을 볼 수 있는 모든 사람이 링크된 스레드나 메시지를 이미 읽을 수 있을 때만 나타나므로 스태프 전용 글이 공개 채널로 새어 나가지 않고, 답장은 절대 멘션하지 않습니다. `LINK_PREVIEW_THREADS`(기본값 `everyone`)와 `LINK_PREVIEW_MESSAGES`(기본값 `staff`)로 각각 누가 쓸 수 있는지 고릅니다(`everyone`, `staff`, `owner`, `off`). Pterodactyl egg에 두 설정이 모두 있습니다. [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)를 참고하세요.
- 중복 스레드 정리. 봇 제어 센터에 새 **Duplicate Threads** 버튼이 생겼습니다. 봇이 같은 채널에 두 번 올린 스레드(패치 노트 스레드나 가이드 게시물 등)를 찾아 아무것도 바꾸지 않고 비공개로 목록을 보여 줍니다. 원본과 어떤 기능이 자기 것으로 저장한 스레드는 항상 남습니다. 이어서 **Remove N duplicates** 버튼이 봇 말고 아무도 글을 쓰거나 반응하지 않은 사본만 지웁니다. 멤버가 쓴 사본은 스태프가 직접 처리하도록 목록에 표시됩니다. 소유자와 Owner 역할만 쓸 수 있고, 누를 때마다 활동 로그에 기록됩니다.
- 대시보드에서 데이터베이스 둘러보기. 대시보드 소유자는 이제 대시보드의 새 **Owner > Database** 페이지에서 봇의 PostgreSQL 테이블을 볼 수 있습니다. 모든 테이블의 크기와 열, 그리고 행을 한 페이지씩, 아무 열로나 정렬하고 텍스트로 걸러서 봅니다. 봇은 각 요청을 대시보드에서 가져와 몇 초 안에 자기 데이터베이스에서 읽기 전용으로 답하므로, 대시보드는 PostgreSQL에 연결하지 않고 봇은 여전히 포트를 열지 않습니다. 비밀번호, 토큰 및 기타 비밀 열은 절대 보내지 않습니다. `DATABASE_URL`, `DASHBOARD_URL`, `DASHBOARD_API_TOKEN`과 대시보드 2.0.40이 필요하며, 새 설정은 없습니다. [guides/database-viewer.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/database-viewer.md)를 참고하세요.
- 대시보드에서 모듈 일시 중지. 관리자는 이제 대시보드의 새 **Discord bot** 페이지에서 봇을 재시작하지 않고 챗봇, 티켓 도우미, 커뮤니티 XP, 제안 도우미, 음악 요청 채널, 허니팟을 일시 중지하거나 다시 시작할 수 있습니다. 봇은 15초마다 변경을 확인하므로 스위치는 그 시간 안에 적용되고, 마지막 스위치 상태를 데이터베이스에 기억하므로 대시보드가 내려가 있는 동안 재시작해도 유지됩니다. 일시 중지된 모듈은 설정과 데이터를 유지하며, 슬래시 명령은 계속 작동합니다. `DASHBOARD_URL`, `DASHBOARD_API_TOKEN`과 대시보드 2.0.40이 필요합니다. 이전 대시보드에서는 모든 모듈이 예전처럼 실행됩니다.
- 대시보드에서 패널, 공지, 채널 설정. 대시보드의 **Discord bot** 페이지에서 이제 봇의 아무 패널(또는 전부)을 새로 고치고, 텍스트 채널이나 공지 채널에 선택적 역할 멘션과 함께 공지를 패널로 올리고, 봇을 재시작하고(소유자만), 채널과 역할 선택기로 봇이 글을 올릴 곳과 쓸 역할을 바꿀 수 있습니다. 첫 번째 샤드가 각 작업을 15초 안에 받아 한 번 실행하고 결과를 보고합니다. 공지는 스태프가 고른 역할만 멘션합니다. 채널과 역할 선택은 봇의 데이터베이스에 저장되어 봇이 다음에 시작할 때 환경 값을 대신하므로, 환경 값은 기본값으로 남고 페이지의 **Default**가 그 값으로 되돌립니다. 스태프 역할, 봇 제어 채널, 감사 채널은 환경에서만 바꿀 수 있고, 어떤 역할 설정도 모더레이션이나 관리자 권한이 있는 역할을 가리킬 수 없습니다. 봇은 시작 1분 뒤와 5분마다 채널, 역할, 패널 목록(이름과 ID만)을 대시보드로 보냅니다. `DASHBOARD_URL`, `DASHBOARD_API_TOKEN`, 설정용 `DATABASE_URL`과 대시보드 2.0.40이 필요합니다.
- 서비스 약관과 개인정보 처리방침. 봇의 약관과 개인정보 처리방침이 이제 대시보드(대시보드 2.0.40)의 `/terms`와 `/privacy-policy`에 있으며, 봇과 대시보드가 실제로 저장하는 것을 바탕으로 작성되었습니다. 메시지 로그, 챗봇이 배우는 것과 `/chat optout`, 레벨, 티켓, 지원서, 신고 및 기타 기능입니다. `DASHBOARD_URL`이 설정되어 있으면 `/info`가 새 **Legal** 섹션에 두 링크를 보여 줍니다. 봇의 Discord 앱 소개 페이지에 표시하려면 Discord Developer Portal의 **General Information**에서 두 주소를 설정하세요. [guides/legal.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/legal.md)를 참고하세요.
- 서버 설정 패널. `SERVER_SETTINGS_CHANNEL_ID`를 설정하면 봇이 그곳에 접속 방법, PvP 규칙, 서버 배율, 모드에 관한 한 줄을 담은 게시물 하나를 유지합니다. PvP 모드, 서버 브라우저 이름, 배율(배수, 비율, 산출량에 해당하는 모든 실시간 설정과 옆에 게임 기본값)은 대시보드의 실시간 서버 설정에서, 다른 설정은 서버 정보 패널에서, 재시작과 Deep Desert 초기화 시간은 `REBOOT_SCHEDULE`과 `REBOOT_WIPE_DAY`에서 가져오므로 아무것도 두 번 입력하지 않습니다. `SERVER_SETTINGS_SERVER_NAME`, `SERVER_SETTINGS_CONNECT_NOTE`(비밀번호 힌트 등), `SERVER_SETTINGS_MODS_NOTE`로 소유자의 말을 덧붙입니다. 서버 정보 패널과 함께 5분마다 새로 고치고, 무언가 바뀌었을 때만 수정됩니다. Pterodactyl egg에 새 설정이 있습니다. [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)를 참고하세요.
- 거래 시세 패널. `TRADE_RATES_CHANNEL_ID`를 설정하면 봇이 그곳에 실시간 게시물 하나를 유지합니다. CHOAM Exchange의 활성 등록 수, 판매 중인 아이템과 매입률, 가장 많이 등록된 아이템 10개와 그 최저가, 재고, 매입가, 그리고 나머지 시세를 `/market`과 `/market-history`로 확인하는 방법입니다. `TRADE_RATES_REFRESH_MINUTES`(기본값 15)마다 `/market`과 같은 읽기 전용 Console 호출로 시장을 읽고, 가격이 바뀔 때만 게시물을 수정합니다. Pterodactyl egg에 새 설정이 있습니다.
- Ko-fi 감사 게시물. 대시보드 2.0.40이 Ko-fi의 webhook을 받으므로, 봇은 모든 Ko-fi 후원자에게 약 1분 안에 Discord에서 감사 인사를 합니다. 이름(Ko-fi에서 Discord를 연결했다면 알림 없는 멘션), 금액, 한 일(팁, 등급과 함께 새 멤버십 또는 갱신, 커미션, 상점 주문), 메시지, 그리고 후원 링크와 함께 이번 달 합계입니다. 비공개 결제는 메시지 없이 익명으로 감사하고, Ko-fi의 테스트 결제는 테스트로 표시합니다. 게시물은 `DONATION_ANNOUNCE_CHANNEL_ID`로, 비어 있으면 후원 패널 채널로 갑니다(`off`로 끔). 각 결제는 재시작을 거쳐도 한 번만 올라갑니다. `DASHBOARD_URL`, `DASHBOARD_API_TOKEN`, `DATABASE_URL`이 필요하며, Pterodactyl egg에 설정이 있습니다. [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)를 참고하세요.
- 고정 메모. 스태프는 새 `/sticky` 명령(메시지 관리)으로 아무 텍스트 채널 맨 아래에 짧은 메모를 둘 수 있습니다. 멤버가 그곳에 글을 쓰면 봇이 메모를 다시 맨 아래에 올리고 이전 사본을 지웁니다. `/sticky set`은 흔한 채널(general, introductions, in-game chat, off-topic, bot commands, Deep Desert, PvP, PvE, faction talk, guild politics, alliances, war room, community events)용 준비된 글이나 직접 쓴 글을 받고, `{#channel-name}`은 이름으로 채널을 링크합니다. 스팸과 Discord의 속도 제한을 피하려고 메모는 멤버 메시지가 일정 수(기본 4, `after`로 변경) 쌓인 뒤, 채널이 조용해지면, 채널마다 최대 1분에 한 번만 움직입니다. 봇과 중계된 게임 채팅은 세지 않습니다. `/sticky setup`은 이름이 그에 해당하는 모든 채널(예: `💬・general`, `🏜️・deep-desert`)에 준비된 메모를 한 번에 놓고, `/sticky remove`, `/sticky list`, `/sticky refresh`로 관리합니다. `DATABASE_URL`이 필요합니다. [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)를 참고하세요.
- 차단이 게임 서버까지 닿습니다. `/moderation ban`이 이제 커뮤니티 규칙대로 멤버가 연결한 Dune: Awakening 캐릭터도 게임 서버에서 차단합니다. Discord 차단 전에 플레이어 연결로 캐릭터를 찾고, Discord에서 차단한 뒤, 게임 서버의 계정 차단을 한 번 보냅니다. 결과 카드는 어떤 캐릭터가 차단되었는지, 멤버에게 연결된 캐릭터가 없었는지, 또는 게임 차단을 보내지 못했다면 스태프가 마무리하려고 실행할 `/ban-player` 명령을 알려 줍니다. Discord 차단은 어느 경우든 유지됩니다. 차단 해제는 여전히 따로 합니다(Discord 자체 차단 해제와 `/unban-player`).

### 변경

- 멤버가 자동으로 인증됩니다. "Verify Your Membership" 캡차 패널이 없어졌습니다. 모두가 들어오자마자, 또는 서버가 Discord 규칙 화면을 쓴다면 그것을 수락하자마자 인증 역할(`VERIFIED_MEMBER_ROLE_ID`)을 받습니다. 시작할 때 봇은 버튼을 누르지 않았던 기존 멤버에게도 역할을 주고, `VERIFY_CHANNEL_ID`에서 이전 캡차 패널을 지웁니다. 봇에게는 **역할 관리** 권한과 인증 역할보다 높은 역할이 필요합니다. [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)를 참고하세요.
- 지도가 있는 스파이스 알림. 새 스파이스 필드 알림이 이제 Deep Desert 그림이 담긴 카드입니다. 새 필드가 있는 모든 섹터가 전체 지도에 밝게 표시되고, 옆에 가장 풍부한 섹터와 주변 섹터의 확대 화면이 있습니다. 카드는 섹터, 필드 크기, PvP와 PvE 중 어느 구역인지, 필드가 발견된 시간을 알려 주고, 여러 필드가 한꺼번에 생기면 새 필드를 모두 나열하며, `DASHBOARD_URL`이 설정되어 있으면 대시보드의 Deep Desert 지도로 가는 **Live map** 버튼을 더합니다. 이제 봇에게 스파이스 알림 채널의 파일 첨부 권한이 필요합니다.
- 더 풍성한 폭풍 및 재시작 경고. Coriolis 폭풍과 서버 재시작 알림이 이제 배너, 카운트다운이 있는 전체 날짜와 시간, Deep Desert 초기화 시간, 닥치기 전에 할 일, 알림 버튼을 갖춘 카드입니다. 화요일 초기화 재시작에는 폭풍 아트워크와 빨간 카드가 쓰입니다.
- 지난 경고는 카운트를 멈춥니다. 폭풍이 도착했거나 재시작이 끝나면 봇이 경고를 고정된 시간과 함께 과거형으로 고칩니다("The Coriolis storm arrived Sunday, December 6, 11:00 PM"). 그래서 일주일 된 경고가 더 이상 "7일 전에 도착합니다"처럼 읽히지 않습니다. 이전 버전의 일반 텍스트 경고도 다음 시작 때 같은 방식으로 고쳐집니다.
- 통계 카운터가 봇을 빼고 셉니다. `members`, `goal`, `online` 카운터가 이제 사람만 셉니다. 봇은 시작한 뒤 서버의 멤버 목록을 한 번 읽고 입장과 퇴장 이벤트로 최신 상태를 유지합니다.
- 멤버 목표 진행 막대. `goal` 카운터가 이제 서버가 목표에 얼마나 가까운지 보여 줍니다. 예: "📈 ▰▰▰▰▰▰▰▰▰▱ 2 members until 50". 막대는 10칸이고 목표에 도달해야만 다 차므로 이름 변경이 거의 늘지 않습니다.
- 온라인, 자리 비움, 방해 금지, 오프라인. 새 `DISCORD_PRESENCE_INTENT=true`를 쓰면 `online` 카운터가 합계 하나 대신 "🟢 8 · 🌙 1 · ⛔ 1 · ⚫ 30"을 보여 줍니다. 설정하기 전에 Discord Developer Portal에서 **Presence Intent**를 켜세요. 그러지 않으면 Discord가 봇의 로그인을 거부합니다. 기본적으로 꺼져 있으며 Pterodactyl egg에 설정이 있습니다. [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)를 참고하세요.
- 더 크고 최신인 FAQ. FAQ가 이제 최근 릴리스에서 봇과 웹사이트에 생긴 것을 다룹니다. 재시작과 Deep Desert 초기화 시간과 알림 버튼, 계정을 연결해야 하는 이유, 플레이어 설정과 변경 알림, 플레이어 은행과 현상금, `/market`과 `/market-history`, 순위표와 주간 경주, 레벨과 업적, 이벤트 보상, 플레이어 신고, Translate, `/chat` 및 기타 유용한 명령입니다. 새 서버 설정과 거래 시세 채널로 링크합니다. 더 이상 Discord 메시지 하나에 들어가지 않아 이제 게시물 세 개가 되었습니다. 기존 게시물은 그 자리에서 수정되고 나머지 두 개는 다음 시작이나 패널 새로 고침 때 그 아래에 추가됩니다. 챗봇도 새 섹션을 바탕으로 답합니다.
- 더 분명해진 서버 정보 패널. 화면을 채우던 약 3,000자짜리 한 줄인 Landsraad 설정이 이제 원클릭 스크립트(여전히 대신 추가해 줍니다) 옆에 복사용 `crimson-skies-landsraad.ini` 파일로 놓입니다. 두 메시지 사이에 나타나던 일반 "Arrakis Control / Response" 배너가 없어졌습니다.
- 색으로 구분된 설정 변경. **Player settings updated** 게시물이 이제 아이콘 목록 대신 파일과 섹션별로 묶은 `diff` 블록으로 바뀐 내용을 보여 줍니다. 추가할 줄은 초록색 `+`, 지울 줄은 빨간색 `-`입니다(바뀐 값은 이전 줄, 이어서 새 줄을 보여 줌).
- 더 깔끔해진 후원 패널. "Support the server" 게시물이 환영 그림을 빌리지 않고 자기만의 따뜻한 배너를 쓰며, 배너 제목을 큰 글씨로 반복하는 대신 제목 하나, 작은 글씨의 선택 메모, 한 줄에 나란히 놓인 Ko-fi 링크와 **Donate on Ko-fi** 버튼을 둡니다. 감사 인사는 작은 바닥글로 옮겨졌습니다. 이미 올라간 패널은 다음 시작이나 패널 새로 고침 때 그 자리에서 수정됩니다.
- 패널 이미지가 늘었습니다. 모더레이션(차단, 추방, 타임아웃, 일괄 삭제), `/help`, 티켓과 티켓 보관함, 스태프 지원서 검토, 백업과 시스템 복원, 서버, 플레이어, 업데이트 작업, 플레이어 연결, `/userinfo`, `/services`, `/reload`, `/storm`, `/advent`, `/roadmap`, `/changelog`, `/achievements`, Hall of Fame이 이제 일반 "Arrakis Control / Response" 이미지 대신 해당 기능용 배너를 보여 주고, `/advent`, `/roadmap`, `/changelog`, `/achievements`는 이제 모든 답에 배너를 보여 줍니다. `data/images/`에 새 배경 여덟 개(achievements, advent, giveaway, help, moderation, roadmap, support, updates)가 추가되었습니다.
- 자세한 커뮤니티 규칙. 규칙 채널 게시물이 메시지 세 개에 걸친 완전한 Crimson Skies 규칙집으로 다시 쓰였습니다. 소개와 요약본, 이어서 스태프가 인용할 수 있는 번호 붙은 규칙("rule 8.2")이 있는 번호 붙은 섹션 열 개(존중과 행동, 채팅과 콘텐츠, 음성과 이벤트, 거래와 시장, 길드와 Landsraad, PvE 구역, Deep Desert PvP, 치트와 악용, 계정과 보안, 스태프, 신고와 이의 제기), 주의에서 영구 차단까지의 제재 단계, 곧바로 영구 차단되는 위반 목록, 이의 제기 기간입니다. `DASHBOARD_URL`이 설정되어 있으면 서비스 약관과 개인정보 처리방침으로도 링크합니다. 이전 규칙 게시물은 첫 번째 메시지로 고쳐지고, 나머지 두 개는 다음 시작이나 패널 새로 고침 때 그 뒤에 올라갑니다. 이후 시작에서는 글이 바뀐 메시지만 수정합니다. 문구, 처벌, 이의 제기 기간은 `src/modules/community/rules/rulesCatalog.ts`에 있습니다.
- 배너가 카드 안에 들어갑니다. 예전에 카드 위 별도 상자에 배너를 보여 주던 응답이 이제 카드 자체의 맨 위에 카드 색으로 보여 주며, 모든 배너의 제목 글자가 세로 가운데에 놓입니다.
- Sapphire Framework 6. 봇이 이제 ES 모듈로만 배포되고 Node.js 24가 필요한 Sapphire Framework 6.0.0에서 실행되므로, 봇 자체도 이제 ES 모듈입니다(`package.json`의 `"type": "module"`). 서버 소유자에게는 바뀌는 것이 없습니다. 시작 명령(`node dist/src/index.js`), 설정, Pterodactyl egg는 그대로이며 Node.js 24는 이미 필요했습니다. 포크를 운영하는 사람은 로컬 import가 이제 `.js`로 끝나고 `__dirname`이 `import.meta.dirname`으로 바뀌었다는 점에 유의하세요.

### 수정

- `/moderation purge`가 일괄 삭제 뒤 더 이상 오류를 보고하지 않습니다. 답장이 일반 채널 메시지였기 때문에 일괄 삭제가 다른 메시지와 함께 그것도 지웠고, 봇은 결과를 보여 주려다 "Unknown Message"로 실패했습니다. 이제 답장은 명령을 실행한 스태프에게만 보이는 비공개라 지워질 수 없고, 요약이 제대로 표시됩니다. 요약을 보여 주지 못한 경우도 더 이상 일괄 삭제 실패로 기록되지 않습니다.

## [2.0.30] - 2026-12-13

### 추가

- 역할 패널이 스스로 구성됩니다. 역할 관리 권한이 있는 스태프는 이제 설정을 고치거나 재시작하지 않고 `/roles add role:<role> group:<name>`(선택적 이모지와 설명 포함)으로 아무 역할이나 패널에 올리고, `/roles remove`로 역할을 빼고, `/roles list`로 패널 내용을 보고, `/roles refresh`로 다시 만들 수 있습니다. 패널은 그룹마다 메뉴 하나를 보여 주므로(기본 제공 `ROLE_*_ID` 역할은 Playstyle, Factions, Notifications 그룹을 유지) 한 그룹에서 역할을 골라도 다른 그룹에 영향이 없으며, **My roles**와 **Clear all roles** 버튼도 있습니다. 메뉴는 각 역할의 현재 Discord 이름을 보여 주고, 패널 역할의 이름이 바뀌거나 삭제되면 몇 초 뒤 패널이 스스로 갱신됩니다. 모더레이션이나 관리 권한이 있는 역할, 스태프 역할, 봇이 관리하는 역할, 봇 자신의 역할보다 높은 역할은 절대 제공되지 않습니다. Discord에서 패널을 바꾸려면 `DATABASE_URL`이 필요합니다. [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)를 참고하세요.
- 훨씬 커진 봇 제어판. 제어 센터(`BOT_CONTROL_CHANNEL_ID`)가 이제 실시간 통계를 보여 줍니다. 봇 버전, 가동 시간, 핑, 샤드, 멤버, 메모리, 이벤트 루프 지연, 데이터베이스 상태, 그리고 게임 서버의 상태, 인원, CPU, 메모리, 디스크, 상태 문제입니다. 샤드 0이 배너를 다시 올리지 않고 5분마다 갱신하고, **Refresh Stats**로 바로 갱신합니다. 새 버튼: **Diagnostics**, **Community Stats**(티켓, 지원서, 제안, 경품 행사, 레벨, 메시지, 음성 방, 알림, 허니팟), **Server Status**, **Services**, **Health Check**(스태프 상태 알림 검사를 지금 실행), **Backups**, **Create Backup**, 확인 단계가 있는 **Start Server**, **Restart Server**, **Stop Server**, 그리고 **Refresh one panel** 메뉴. 여전히 서버 소유자와 Owner 역할로 제한되며 누를 때마다 확인합니다. 답은 비공개이고 활동 로그에 기록됩니다. 게임 서버 버튼은 Console이 설정된 경우에만 나타납니다. [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)를 참고하세요.
- 후원 패널. `DONATION_PANEL_CHANNEL_ID`를 설정하면 봇이 그 채널에 "Support the Server!" 게시물 하나를 유지합니다. 후원은 선택이며 서버 운영에 도움이 된다고 설명하는 짧은 감사 메모, Ko-fi 링크, **Donate on Ko-fi** 버튼입니다. 다른 패널처럼 재시작할 때와 소유자가 패널을 새로 고칠 때 그 자리에서 수정되고, 두 번 올라가지 않으며, `DATABASE_URL`이 필요합니다. `DONATION_URL`로 링크할 페이지를 바꿉니다(https만, 기본값 https://ko-fi.com/realxkenny). Pterodactyl egg에 두 설정이 모두 있습니다. [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)를 참고하세요.
- Import Base 패널. `BASE_IMPORT_PANEL_CHANNEL_ID`를 설정하면 멤버에게 **Import Base** 버튼이 생깁니다. 기지 다운로드나 기지 백업(.json)을 올리면 연결된 캐릭터 안에 기지 백업으로 다시 만들어져, 게임 속 기지 백업 도구로 바로 놓을 수 있습니다. 작업은 대시보드가 **Base Backups** 페이지와 똑같이 하며(같은 학습된 조각, 보관함은 빈 채로 설치, 아이템은 복사하지 않음), Discord와 웹사이트가 멤버마다 하루 세 번의 가져오기를 함께 씁니다. 모든 답은 비공개입니다. `DASHBOARD_URL`, `DASHBOARD_API_TOKEN`과 대시보드 2.0.39 이상이 필요하며, Pterodactyl egg에 설정이 있습니다.

## [2.0.29] - 2026-12-12

### 변경

- 봇 릴리스 노트가 아무도 병합하지 않아도 대시보드에 게시됩니다. Dashboard Changelog Sync 워크플로는 여전히 게시된 각 릴리스 뒤에 새 노트가 담긴 대시보드 풀 리퀘스트를 열고, 이제 대시보드의 검사를 기다렸다가 모든 검사가 통과하고 노트와 그 테스트 두 개만 바꾸는 경우 squash 병합합니다. 검사가 실패하면 풀 리퀘스트는 사람이 보도록 열린 채로 남고, 워크플로를 다시 실행하면 다시 이어서 처리합니다. 대시보드 2.0.37에서는 병합된 노트를 약 5분 안에 제공하므로, 봇은 대시보드 릴리스를 기다리지 않고 Discord에서 알립니다. 수동 병합으로 돌아가려면 저장소 변수 `DASHBOARD_CHANGELOG_AUTO_MERGE`를 `false`로 설정하세요. [guides/changelog-synchronization.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/changelog-synchronization.md)를 참고하세요.

## [2.0.28] - 2026-12-12

### 추가

- 길드 전쟁 점수판. `DASHBOARD_URL`과 `DASHBOARD_API_TOKEN`이 설정되어 있으면 `/leaderboard pvp`와 실시간 PvP 게시물에 대시보드에서 가져온 이번 주 길드 대 길드 순위도 표시됩니다. PvP 처치 수 상위 다섯 길드와 그 사망 수, K/D, 각 길드의 최고 전투원, 가장 큰 라이벌 관계 세 개(두 길드 사이 양방향 처치 수), 지난주 상위 길드입니다. 주간 결과 채널(`WEEKLY_RECAP_CHANNEL_ID`)에는 일주일에 한 번 길드 전쟁 결과 게시물이 올라갑니다. 대시보드 2.0.36이 필요하며, 이전 대시보드에서는 길드 섹션이 나오지 않을 뿐입니다.
- Discord의 플레이어 은행. `/bank balance`는 대시보드 플레이어 은행에 보관한 Solaris, 아이템, 최근 이체를 보여 주고, `/bank withdraw solaris`와 `/bank withdraw item`은 로그아웃해 있는 동안 Solaris나 아이템을 캐릭터로 옮겨 다음 로그인 때 받을 수 있게 합니다. 이체는 대시보드가 은행 페이지와 같은 규칙으로 하므로 두 번 보내지는 일이 없습니다. `DASHBOARD_URL`, `DASHBOARD_API_TOKEN`과 은행이 켜진 대시보드(대시보드 2.0.36)가 필요합니다. 답은 비공개입니다.
- 봇 릴리스 노트가 알아서 대시보드에 도착합니다. 봇 릴리스가 게시될 때마다 새 Dashboard Changelog Sync 워크플로가 대시보드 풀 리퀘스트를 엽니다. 노트를 대시보드의 `docs/changelog/bot.md`(릴리스 공지가 읽는 파일)로 복사하고, 대시보드의 Prettier로 정리하며, 새 `scripts/update-dashboard-changelog-tests.mjs`로 대시보드의 봇 변경 기록 테스트 두 개를 새 버전으로 옮깁니다. 결과는 대시보드 자체의 봇 변경 기록 검사로 확인하고, 절대 병합하지 않으며, 이미 동기화 풀 리퀘스트가 있는 버전은 건너뜁니다. `DASHBOARD_CHANGELOG_TOKEN` 저장소 시크릿(대시보드 저장소용으로 Contents와 Pull requests를 읽기와 쓰기로 설정한 세분화된 토큰)이 필요합니다. [guides/changelog-synchronization.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/changelog-synchronization.md)를 참고하세요.
- 공유 게임 채팅 예제. 대시보드 사본과 바이트 단위로 같은 `tests/fixtures/chat-map/`에 정확한 `chat.map` 메시지 본문, 브리지가 받아들이거나 거부해야 하는 메시지, 그리고 대시보드가 거기서 읽어 내는 내용이 붙은 Discord 중계 줄이 들어 있습니다. 봇의 코덱과 중계 줄은 이것들로 테스트됩니다. 두 사본은 `ARRAKIS_DASHBOARD_DIR=../Arrakis-Control-Dashboard npm test -- tests/modules/chat/chatMapContract.test.ts`로 비교하세요.
- Deep Desert 스파이스 알림. `SPICE_ALERT_ROLE_ID`를 설정하면 Deep Desert에 새 Large 스파이스 필드가 생길 때 봇이 `SPICE_ALERT_CHANNEL_ID` 또는 폭풍 채널에서 그 역할을 멘션합니다. 대시보드의 새 스파이스 피드(대시보드 2.0.36)를 2분마다 확인하고, 확인마다 새 필드의 섹터를 가장 풍부한 섹터부터 적은 알림 하나를 보냅니다. 예: "New Large spice field in the Deep Desert: **D5** (1 Large)". `SPICE_ALERT_SIZES`로 Medium이나 Small 필드를 더합니다(기본값 `large`). 알림마다 구독하거나 해지하는 **Spice alerts** 버튼이 있습니다. 봇이 시작할 때 이미 있던 필드는 알리지 않고, 30분이 안 되게 읽기에서 빠졌던 필드는 다시 알리지 않습니다. `DASHBOARD_URL`과 `DASHBOARD_API_TOKEN`이 필요하며, 이전 대시보드에서는 콘솔에 경고 하나를 남기고 알림이 조용히 있습니다. Pterodactyl egg에 새 설정이 있습니다.
- 서버 재시작 알림. `REBOOT_ALERT_ROLE_ID`를 설정하면 봇이 매일 서버 재시작 전에 `REBOOT_ALERT_CHANNEL_ID` 또는 폭풍 채널에서 그 역할을 멘션합니다(기본값은 동부 시간 오전 4:00의 30분 전과 5분 전, 서머타임 반영). 화요일 재시작 알림은 Deep Desert도 초기화된다고 알려 주므로 멤버가 탈것과 전리품을 빼낼 수 있습니다. 주간 Coriolis 초기화는 폭풍 알림을 그대로 유지합니다. 알림마다 구독하거나 해지하는 **Reboot alerts** 버튼이 있습니다. `REBOOT_ALERT_MINUTES`, `REBOOT_SCHEDULE`, `REBOOT_WIPE_DAY`로 시간을 바꿉니다. Pterodactyl egg에 새 설정이 있습니다.
- Discord에서 시스템 백업 복원. 소유자는 `/backup restore-system backup:<archive>`를 실행해 Console의 미리 보기 후 적용 방식 복원으로 암호화된 시스템 백업을 복원할 수 있습니다. 봇은 비공개 양식으로 보관 파일의 암호문을 묻고, 아무것도 바꾸지 않는 Console 미리 보기를 보여 줍니다. 이어서 **Apply restore**가 무엇이든 교체하기 전에 소유자에게 보관 파일 이름을 입력하라고 합니다. 미리 보기를 실행한 소유자만 14분 동안 적용할 수 있고, 봇은 단계마다 Owner 역할을 다시 확인합니다. 선택적 `identity`와 `audit-log` 옵션은 Console의 Battlegroup 식별과 감사 로그 질문에 답합니다. 암호문은 미리 보기가 열려 있는 동안에만 메모리에 있고 절대 기록되지 않습니다. 모든 미리 보기, 적용, 실패, 취소는 감사 로그 채널로 갑니다. 복원 뒤 게임 서비스는 멈춘 상태로 있으므로 `/server start`로 시작하세요. 봇의 Console API 키에는 `backups:restore-system` 권한이 필요합니다. [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)를 참고하세요.
- 대시보드 없이 유지 관리 DM. `/base alerts:Turn on`으로 기지의 물이나 발전기 연료가 부족할 때 봇이 보내는 DM에 가입하고, `/base alerts:Turn off`로 끕니다. 예전에는 지난 30일 안에 대시보드를 연 플레이어만 이 DM을 받았습니다. 대시보드는 먼저 캐릭터가 연결되어 있는지 확인하고, 가입은 끄거나 캐릭터 연결을 해제할 때까지 유지됩니다. 이제 모든 유지 관리 DM에 **Turn off upkeep DMs** 버튼이 있습니다. 그냥 `/base`는 여전히 기지를 보여 줍니다. 대시보드 2.0.36이 필요하며, 이전 대시보드는 지금은 이 변경을 쓸 수 없다고 답합니다.
- 스태프를 위한 서버 상태 알림. `HEALTH_ALERT_CHANNEL_ID`(멘션하려면 선택적으로 `HEALTH_ALERT_ROLE_ID`)를 설정하면 봇이 1분마다 Dune Console을 확인하고, 서버가 준비되지 않았을 때, 서비스가 내려갔을 때, Console이 응답을 멈췄을 때, CPU나 메모리가 계속 높을 때, 디스크가 거의 찼을 때, 너무 오래 백업이 없었을 때(놓친 예약 백업) 글을 올립니다. 기본값: 4분 동안 다운, 10분 동안 CPU나 메모리 90%, 디스크 90%, 26시간 동안 백업 없음. 모두 환경 설정입니다. 문제마다 한 번만 멘션하고 해결되면 "recovered" 줄 하나를 남기며, 재시작으로 두 번 멘션하는 일은 없고, 매일 오전 4시 재시작부터 20분 동안 검사를 멈춥니다. Pterodactyl egg에 새 설정이 있습니다. [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)를 참고하세요.
- Discord에서 주간 PvP와 플레이 시간 경주. 대시보드 2.0.36에서는 `/leaderboard pvp`, `/leaderboard playtime`과 그 실시간 순위 게시물이 통산 순위표 위에 대시보드의 새 주간 경주를 보여 줍니다. 이번 주 PvP 처치 수나 플레이 시간 상위 3명, 순위별 상품, 지난주 우승자입니다. 이 상품은 우승자의 대시보드 플레이어 은행으로 가므로 상태가 "in their bank" 또는 "not collected yet"으로 표시됩니다. 주간 결과 게시물(`WEEKLY_RECAP_CHANNEL_ID`)도 두 경주의 우승자를 발표하고 상품을 받으라고 알려 줍니다. 이전 대시보드에서는 이 섹션이 나오지 않을 뿐입니다.
- Discord에서 시장 가격 기록. `/market-history item:<name>`은 아이템의 시장 최저 호가가 지난 5일 동안 어떻게 움직였는지 보여 줍니다. 현재 가격과 재고량, 5일 최저가, 최고가, 변동, 시간별 최저가의 작은 차트, 그리고 대시보드에서 아이템을 계획하고 가격 알림을 설정하는 링크입니다. 한 등급만 보려면 `grade`를, 채널에 답을 보여 주려면 `public:true`를 더하세요. 가격은 대시보드에서 오며, 대시보드는 이제 등록된 모든 아이템을 10분마다 기록하므로 아무도 보지 않은 아이템도 기록이 쌓입니다. `DASHBOARD_URL`, `DASHBOARD_API_TOKEN`과 대시보드 2.0.36이 필요하며, 이전 대시보드는 가격을 쓸 수 없다고 답합니다.
- Discord에서 플레이어 신고. 멤버는 티켓 패널의 **Report a Player**나 멤버 우클릭 → **Apps** → **Report player**에서 신고 양식(누구, 무슨 일, 언제 어디서, 증거)으로 플레이어를 신고합니다. 스태프는 신고에서 버튼 두 개를 받습니다. **Combat log**는 신고된 캐릭터의 Console에 기록된 PvP 처치, 사망, 최근 처치를 비공개로 보여 주고, **Record verdict**는 선택적 스태프 메모와 함께 결과 하나를 기록합니다. 신고자는 티켓에서 결과를 보고, 전체 판정은 감사 로그 채널로, 대시보드 2.0.36에서는 대시보드 감사 로그와 신고된 멤버의 기록으로도 갑니다. 판정을 기록해도 누구도 처벌되지 않으며, 제재는 `/moderation`에 남습니다. 새 `bot_player_reports` 테이블은 번호 붙은 마이그레이션 없이 시작할 때 만들어지므로 2.0.27로 되돌리는 것도 여전히 됩니다. [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)를 참고하세요.
- Discord의 현상금 게시판. 대시보드 2.0.36에서 `/bounty board`는 열린 현상금을 보여 주고, `/bounty post`는 플레이어 은행의 Solaris를 다른 플레이어에게 겁니다(누군가 PvP에서 처치할 때까지 은행에 묶이고, 7일 뒤 환불). `/bounty cancel`은 내 현상금 하나를 내리고, `/bounty collect`는 기록된 PvP 처치로 번 모든 현상금을 은행으로 지급합니다. 규칙은 대시보드가 지킵니다. 자기 현상금은 받을 수 없고, 대상의 길드원은 아무도 그 현상금을 받을 수 없으며, 사냥꾼마다 같은 플레이어 처치는 하루에 하나만 받습니다. 현상금을 건 사람은 현상금이 지급되거나, 만료되거나, 내려지면 자기 언어로 DM을 받습니다. 답은 비공개입니다.
- 음성 채널로 이벤트 출석. 대시보드 2.0.36에서 스태프는 모두가 이벤트 음성 채널에 있는 동안 `/server event-attendance`를 실행할 수 있습니다(또는 채널과 선택적으로 이벤트 ID를 고름). 봇은 채널에 있는 사람을 대시보드로 보내고, 대시보드는 그 스태프가 대시보드 스태프인지 다시 확인한 뒤 등록한 멤버를 모두 출석으로 표시하므로, 관리자가 **Admin → Events**에서 이벤트 출석 보상을 각자의 플레이어 은행으로 지급할 수 있습니다. 답은 비공개이며 숫자만 보여 줍니다. 보상을 받은 멤버는 그에 관한 DM을 자기 언어로 받습니다.
- 업적이 Solaris를 지급합니다. 멤버가 King of Spam, Voice of the Sietch, Path of the Kwisatz 업적을 해제하면 봇이 이제 대시보드(2.0.36 이상)에 알리고, 대시보드가 보상을 멤버의 플레이어 은행에 한 번 지급하며, 업적 공지에 금액이 표시됩니다. 브론즈, 실버, 골드는 대시보드의 보상 등급 1~3을 지급합니다(기본값 10,000, 50,000, 250,000 Solaris, 대시보드의 **Achievement Rewards**에서 설정). 은행이 닫혀 있으면 보상은 대시보드의 새 Achievements 페이지에서 기다립니다. 이 업데이트 전에 해제한 업적은 멤버가 다음에 다른 업적을 해제할 때 보고되고 지급됩니다. 이전 대시보드는 조용히 건너뜁니다.

### 변경

- 중계된 게임 채팅의 플레이어 아이콘이 재사용됩니다. 예전에는 아이콘 120개가 각각 한 플레이어에게 영구히 속해서, 120명이 말한 뒤에는 새 플레이어가 모두 밋밋한 기본 아바타를 받았습니다. 봇은 이제 각 플레이어가 게임 채팅에서 마지막으로 말한 때를 기억합니다. 빈 아이콘이 여전히 먼저 나눠지고, 모두 쓰이면 새 플레이어는 가장 오래 조용했던 플레이어의 아이콘을 받습니다. 단 그 플레이어가 30일 동안 말하지 않았을 때만입니다. 그 플레이어가 돌아오면 같은 방식으로 새 아이콘을 받습니다. 두 플레이어가 아이콘을 함께 쓰는 일은 여전히 없고, 활동 중인 플레이어는 자기 아이콘을 유지합니다. 기존 아이콘 주인은 업데이트 시점에 본 것으로 치므로 처음 30일 동안은 아무도 아이콘을 잃지 않습니다. 새 열은 번호 붙은 마이그레이션 없이 시작할 때 추가되므로 2.0.27로 되돌리는 것도 여전히 됩니다.
- 공유 봇 API 예제를 대시보드 사본과 대조합니다. Updater Sync 워크플로가 이제 공유 업데이터와 함께 `tests/fixtures/bot-api/`도 대시보드의 `tests/fixtures/bot-api/`와 파일 단위로 비교합니다. 매일, 두 폴더 중 하나를 바꾸는 `main` 푸시와 그것을 건드리는 풀 리퀘스트에서 실행되고, 사본이 다르면 실패합니다. 예전에는 `ARRAKIS_DASHBOARD_DIR`를 설정하고 계약 테스트를 직접 실행할 때만 두 사본을 비교했습니다. 열린 대시보드 풀 리퀘스트에 같은 사본이 있으면 풀 리퀘스트는 통과합니다. `npm run updater:sync:check`로 같은 검사를 로컬에서 실행합니다(체크아웃과 비교하려면 `-- <dashboard-checkout>` 추가).

### 수정

- 콜론이 있는 Discord 이름이 게임 채팅에 한 덩어리로 중계됩니다. 표시 이름에 `: `가 있는 멤버(예: `Shai: Hulud`)의 Discord 메시지가 `[Discord] Shai: Hulud: message`로 쓰여서, 플레이어와 대시보드의 실시간 채팅은 이름을 `Shai`로, 나머지를 메시지 일부로 읽었습니다. 이제 콜론은 뒤의 공백 없이 쓰이고(`[Discord] Shai:Hulud: message`), 이름 속 줄 바꿈이나 기타 제어 문자는 공백이 됩니다. 콜론이 없는 이름과 메시지 본문은 바뀌지 않습니다.

## [2.0.27] - 2026-12-12

### 추가

- 공유 업데이터를 대시보드 사본과 대조합니다. 새 Updater Sync 워크플로가 `scripts/updater/`를 대시보드의 `scripts/deployment/updater/`와 파일 단위로 비교합니다. 매일, 그것을 바꾸는 `main` 푸시와 그것을 건드리는 풀 리퀘스트에서 실행되고, 다르면 실패합니다. 열린 대시보드 풀 리퀘스트에 같은 사본이 있으면 풀 리퀘스트는 통과하므로 두 저장소에서 함께 변경할 수 있습니다. 로컬에서는 `npm run updater:sync:check`(체크아웃과 비교하려면 `npm run updater:sync:check -- <dashboard-worktree>`)로 실행합니다.

### 변경

- 대시보드 가이드 링크가 대시보드 홈 주소에서 포털을 엽니다. 사용법 포럼의 *Your profile and character*와 _Dashboard tour_ 가이드가 이제 `/portal` 대신 대시보드 루트로 포털을 링크합니다. 대시보드 2.0.33은 `/portal`을 루트로 리디렉션만 하기 때문입니다. 가이드 게시물은 다음 시작 때 그 자리에서 수정됩니다. 이전 대시보드도 루트 주소에 응답합니다.

## [2.0.26] - 2026-12-11

### 추가

- 대시보드와 스태프 역할 대조. `DASHBOARD_URL`과 `DASHBOARD_API_TOKEN`이 설정되어 있으면 봇이 시작할 때 대시보드의 스태프 등급을 한 번 읽고, 대시보드 접근을 주지 않는 스태프 역할마다 추가할 대시보드 설정(`OWNER_DISCORD_ROLE_IDS`, `ADMINISTRATOR_DISCORD_ROLE_IDS`, `MODERATOR_DISCORD_ROLE_IDS`)을 알려 주는 경고를 남깁니다. 시작을 막거나 역할을 바꾸지 않습니다. 수습 스태프는 확인하지 않습니다. 대시보드 2.0.29가 필요하며, 이전 대시보드는 조용히 확인을 건너뜁니다.
- 스태프 역할 가이드. `guides/staff-roles.md`가 봇의 스태프 역할 여섯 개가 대시보드의 세 등급에 어떻게 대응하는지를 두 `.env` 파일 예시와 함께 보여 줍니다.

### 변경

- Dune 패치 노트가 이제 지난 모든 업데이트를 올립니다. 시작할 때마다 1분 뒤 봇이 Funcom의 패치 노트 전체 기록을 읽고, 채널에 아직 없는 모든 업데이트를 오래된 것부터 5초마다 스레드 하나씩 올립니다. 2.0.25의 첫 시작이 읽음으로 표시한 오래된 업데이트도 포함됩니다. 봇이 예전에 올린 더 새 스레드는, 멤버가 글을 쓰거나 반응하지 않았다면 채널이 오래된 순으로 읽히도록 오래된 것들 뒤에 다시 올라갑니다(예전 것은 삭제). 아무것도 두 번 올라가지 않고, 모더레이터가 지운 스레드는 다시 올라가지 않습니다. `PATCH_NOTES_BACKFILL=off`로 예전 동작(첫 시작에는 최신만, 이후 새 업데이트)을 유지합니다.
- 더 분명해진 실시간 플레이어 목록. 요약이 이제 온라인 플레이어, 오프라인 플레이어, 서버의 플레이어 슬롯을 따로따로 보여 주므로 "47 offline" 옆의 "3 of 60 online"이 잘못된 합계처럼 보이지 않습니다. Offline 아래에서는 가장 최근에 로그아웃한 캐릭터 10명이 실시간 "마지막 접속" 시간과 함께 먼저 나오고, 그다음 나머지 모두가 이름순으로 나옵니다. 시간은 Console이 로그아웃 시간을 알려 주면 거기서, 아니면 봇이 캐릭터가 나가는 것을 본 때에서 가져옵니다(메모리에 두므로 재시작 뒤에는 비어 있는 상태로 시작). 기존 게시물은 업데이트 뒤 한 번 다시 그려집니다.
- 활동 로그가 사람들이 한 일을 보여 줍니다. 이 봇(패널 갱신, 폭풍 카운트다운 이름 변경, 연 스레드)이나 다른 봇 계정이 만든 Discord 감사 로그 항목은 더 이상 활동 로그 채널로 전달되지 않습니다. 예전에는 봇의 폭풍 카운트다운 이름 변경만 건너뛰었습니다. 봇과 webhook 메시지의 수정과 삭제는 여전히 보관되지만 더 이상 게시되지 않고, 일괄 삭제 로그에는 멤버 메시지만 나옵니다.
- 더 나아진 egg 변수. 봇이 참이나 거짓으로 읽는 스위치가 이제 패널에서 true/false 스위치이고(Pelican은 토글을 보여 줌), 정수 설정은 봇이 받아들이는 범위의 정수만 받으며, "see .env.example"라고만 쓰여 있던 대부분의 설정에 이제 그곳에서 옆에 적혀 있던 설명이 붙습니다. 봇이 이미 받아들이는 소문자 값(봇이 읽는 곳의 on, off, yes, no, 1, 0 등)은 모두 그대로 유효하므로 기존 값은 계속 작동합니다. TRUE 같은 대문자 값은 이제 소문자로 써야 합니다.

### 수정

- egg 업데이트가 더 이상 실패하지 않습니다. `AUTO_UPDATE_WINDOW_UTC` 규칙의 정규식 안에 `|`가 있었는데, 패널이 이를 나눠 깨진 규칙으로 만들어 egg 가져오기(와 서버 시작 변수 저장)에서 오류가 났습니다. 이제 규칙은 `|` 없이 같은 HH:MM-HH:MM 시간대를 받아들입니다.
- 실시간 플레이어 목록에 봇 자신의 캐릭터가 더 이상 플레이어로 나오지 않습니다. `PLAYER_LIST_HIDDEN_PLAYERS`(선택, 쉼표로 구분한 캐릭터 이름이나 ID)로 테스트 계정 같은 다른 캐릭터를 목록과 수에서 숨깁니다.
- 인증 코드에 대한 Console의 응답이 불분명할 때(예: 비어 있거나 JSON이 아닌 응답) 플레이어 연결이 더 이상 "Your Dune character has been linked."라고 하지 않습니다. 이제 Console의 분명한 성공만 캐릭터를 연결하고, `LINKED_PLAYER_ROLE_ID` 역할을 주며, 감사 항목을 씁니다. 그 밖의 경우는 멤버에게 코드가 받아들여지지 않았다고 알립니다. Discord의 32자 닉네임 제한보다 긴 캐릭터 이름 때문에 닉네임 변경이 실패하지 않으며, `LINKED_PLAYER_ROLE_ID`도 이제 다른 역할 설정처럼 확인됩니다.

## [2.0.25] - 2026-12-11

### 추가

- 실시간 플레이어 목록. `PLAYER_LIST_CHANNEL_ID`를 설정하면 봇이 그곳에 서버 슬롯 중 몇 명이 온라인인지, 지금 누가 온라인이고 누가 오프라인인지 캐릭터 이름으로 보여 주는 게시물 하나를 유지합니다. 게임 서버를 2분마다(`PLAYER_LIST_REFRESH_MINUTES`) 확인하고, 누군가 로그인하거나 로그아웃할 때만 게시물을 수정하며, 게시물에는 그 일이 마지막으로 일어난 때가 적힙니다. 온라인과 오프라인은 Console의 플레이어 명부에서 오므로 "오프라인"은 서버가 아는 나머지 모든 캐릭터를 뜻합니다. 게시물에는 Translate 버튼이 있고, 다른 실시간 게시물처럼 `DATABASE_URL`이 필요합니다.
- 채널 이름에 온라인 수. `PLAYER_COUNT_CHANNEL_ID`(잠긴 음성 채널이 잘 맞습니다)를 설정하면 봇이 그 채널 이름을 서버 언어로, 서버 슬롯 중 온라인 플레이어 수로 바꿉니다. 예: "🟢 Players online: 12/60". `SERVER_MAX_PLAYERS`로 슬롯 수(기본값 60)를, `PLAYER_COUNT_CHANNEL_NAME`으로 `{online}`과 `{max}`를 쓴 나만의 이름을 정합니다. Discord는 봇이 10분에 두 번만 채널 이름을 바꾸게 하므로, 이름은 수가 바뀌었을 때만, 최대 5분에 한 번 바뀝니다. **그 채널에서 봇에게 채널 관리 권한을 주세요.**
- 통계 카운터 채널. `STAT_COUNTERS`(예: `time,status,players,members,goal,online,messages`)를 설정하면 봇이 서버 맨 위에 "📊 Server stats" 카테고리를 만들고 카운터마다 잠긴 음성 채널 하나를 둡니다. 이름에는 실시간 숫자가 나옵니다. UTC(또는 `STAT_COUNTERS_TIME_ZONE`) 시간, 게임 서버 온라인 여부, 서버 슬롯 중 온라인 플레이어, Discord 멤버 수, 목표까지 남은 멤버 수(`STAT_COUNTERS_MEMBER_GOAL` 또는 다음 딱 떨어지는 수), 온라인 Discord 멤버, 지난 7일 동안 멤버 메시지 수, 서버 부스트입니다. 멤버는 볼 수 있지만 들어갈 수는 없습니다. 이름은 서버 언어를 따르고 5분마다(`STAT_COUNTERS_REFRESH_MINUTES`) 확인되며, 각 채널은 숫자가 바뀌었을 때만, 최대 5분에 한 번, 10분에 두 번이라는 Discord의 이름 변경 제한 안에서 바뀝니다. 내 카테고리에 두려면 `STAT_COUNTERS_CATEGORY_ID`를 쓰세요. `DATABASE_URL`이 필요합니다. **봇에게 채널 관리 권한을 주세요.**
- Discord에서 Dune 패치 노트. `DUNE_UPDATES_CHANNEL_ID`를 설정하면 봇이 공식 Dune: Awakening 사이트에서 Funcom의 패치 노트를 읽고, 새 업데이트마다 전체 노트를 업데이트 이름을 붙인 자체 스레드에 올립니다. 포럼 채널에서는 포럼 게시물(가이드 포럼처럼 **Patch notes** 또는 **Test client** 태그), 텍스트나 공지 채널에서는 아래에 스레드가 달린 메시지입니다. 30분마다(`PATCH_NOTES_CHECK_MINUTES`) 확인하고, 재시작을 거쳐도 업데이트마다 한 번만 올리며, 채널이 넘치지 않도록 처음에는 최신 노트만으로 시작하고, Funcom이 노트에 핫픽스를 더하면 무엇이 추가되었는지 알려 주는 짧은 줄과 함께 스레드를 그 자리에서 수정합니다. Public Test Client 노트도 `PATCH_NOTES_TEST_CLIENT=off`가 아니면 포함됩니다. `DATABASE_URL`이 필요합니다.

### 수정

- Pterodactyl 2.0에서 egg 업데이트. 업데이터가 더 이상 Pterodactyl 2.0 패널에서 Pelican의 egg 가져오기를 시도하지 않습니다. 패널은 `405`로 답했고 시작할 때마다 "Panel: the egg update failed"를 기록했습니다. 이제 `PTERODACTYL_CLIENT_KEY`가 루트 관리자의 것이면(또는 `PTERODACTYL_ADMIN_USER`와 `PTERODACTYL_ADMIN_PASSWORD`로) Pterodactyl 2.0의 Admin API로 egg를 업데이트하고, 그렇지 않으면 릴리스마다 한 번 egg를 직접 가져오는 방법을 알려 줍니다.

## [2.0.24] - 2026-12-08

### 추가

- 유지 관리 부족 DM. 이제 대시보드가 약 30분마다 모든 멤버의 기지를 스스로 확인하고, 기지의 물이나 발전기 남은 가동 시간이 멤버의 알림 기준(대시보드의 Upkeep 페이지에서 바꾸지 않았다면 물 10%와 발전기 24시간)까지 떨어지면, 봇이 어느 기지에 물이나 연료가 필요한지, 발전기라면 언제 멈출 것으로 예상되는지 DM 한 통으로 알려 줍니다. 위급해지면(물이 바닥나거나 발전기가 약 2시간 남음) 한 통이 더 옵니다. 기지를 다시 채울 때까지는 반복되지 않습니다. 멤버는 Upkeep 페이지에서 이 DM을 끌 수 있습니다. DM은 멤버의 언어로 작성되며, 다른 대시보드 알림처럼 `DASHBOARD_URL`과 `DASHBOARD_API_TOKEN`이 필요합니다.
- 서버 정보 패널이 서버의 실제 설정을 따릅니다. `DASHBOARD_URL`과 `DASHBOARD_API_TOKEN`을 설정하면 봇은 시작할 때와 5분마다 대시보드에서 서버의 실시간 설정을 읽습니다(대시보드의 Server config 페이지와 같은, RedBlink Console에서 가져온 값). 서버가 보고하는 모든 클라이언트 설정(토지 점유 구역, 내구도, 물 사용량, 인벤토리 크기, `Vehicle.MaxVehiclesPerPlayer` 등)은 패널의 `Game.ini`와 `Engine.ini` 단계 및 `crimson-skies-config.ps1`의 해당 줄을 대체하고, 서버가 보고하지 않는 설정(란즈라드 표, Base Backup Tool 지도 목록, 선택 사항인 빠른 건설)은 그대로 둡니다. "Server settings at a glance"는 이제 손으로 쓰지 않고 이 설정과 서버의 PvP 모드로 작성되며, 게임 기본값과 다른 서버 설정(모래벌레, 채집, 제작 등)을 최대 15개 더 보여 주고 나머지는 대시보드의 Server config 페이지를 안내하는 줄이 붙습니다. 패널은 표시 내용이 바뀔 때만 수정되며(마지막 업데이트 시각을 표시), 플레이어 설정이 바뀌면 여전히 "Player settings updated" 공지를 올립니다. 대시보드에 연결할 수 없으면 패널은 그대로이고, 대시보드 설정이 없으면 이전처럼 봇에 적힌 설정을 보여 줍니다.
- 스태프 대시보드에 봇 수치. `DASHBOARD_URL`과 `DASHBOARD_API_TOKEN`을 설정하면 봇은 5분마다 몇 가지 수치를 대시보드로 보냅니다. Discord 멤버 수(와 온라인 수), 열린 티켓과 담당자 없는 티켓, 하루별·카테고리별 열린 티켓 수, 티켓을 닫기까지 걸린 시간의 중앙값, 제안, 진행 중인 경품 행사와 참여 수, 허니팟 적발 수, 대기 중인 스태프 지원서, 대기 중인 알림, 레벨이 있는 멤버, 하루별 보관·삭제된 메시지, 개인 음성 채널입니다. 숫자만 보내며 이름, ID, 채널, 메시지 내용은 절대 보내지 않습니다. 모더레이터는 모더레이터 대시보드에서 티켓과 안전 수치를, 관리자는 관리자 대시보드에서 커뮤니티 수치를 봅니다. 2.0.24보다 오래된 대시보드는 로그 한 줄을 남긴 뒤 더 이상 보내지 않습니다.
- `/base`로 기지를 한눈에 봅니다. 각 기지의 물 수위, 물이 바닥날 예상 시각(대시보드가 물 사용량을 충분히 본 뒤), 발전기 연료가 떨어지는 시각을 보여 주며, 관리가 필요한 기지를 먼저 ⚠️ 표시와 함께 보여 줍니다. 연결한 캐릭터에 대해 대시보드의 Upkeep 페이지와 같은 값을 사용하고, `public`을 지정하지 않으면 비공개로 답합니다. `DASHBOARD_URL`과 `DASHBOARD_API_TOKEN`이 필요합니다.
- 마켓 가격 알림 DM. 대시보드 Market planner의 관심 목록에 있는 가격 알림이 이제 Discord DM으로 옵니다. 대시보드는 약 10분마다 관심 아이템마다 최저 판매가를 확인하고, 가격이 하한 알림까지 내려가거나 상한 알림까지 오르면 봇이 아이템, 가격, 알림 기준을 DM으로 보냅니다. 기준을 넘을 때마다 DM 한 통이며(다음 알림 전에 가격이 범위 안으로 돌아와야 함) 관심 항목의 재사용 대기시간도 그대로 적용됩니다. Market planner에서 끌 수 있습니다. DM은 멤버의 언어로 작성되며, 다른 대시보드 알림처럼 `DASHBOARD_URL`과 `DASHBOARD_API_TOKEN`이 필요합니다.
- Discord에서 커뮤니티 이벤트 신청. 대시보드 커뮤니티 이벤트의 게시물에 이제 **Join**, **Leave**, **My status** 버튼이 있고, 봇은 누를 때마다 멤버의 Discord 언어로 비공개 답변을 보냅니다. 참가 중인지 대기 명단에 있는지(몇 번째인지), 언제 시작하는지, 몇 명이 참가하는지, 그리고 캘린더에 추가하는 **Google Calendar**와 **Apple / Outlook (.ics)** 버튼입니다. Join을 누르면 대시보드에서 신청한 것과 같은 자리를 차지하고, 게시물의 참가 인원은 1분 안에 갱신됩니다. 시작 전 알림 DM에는 이제 대기 명단의 다음 멤버에게 자리를 넘기는 **I can't make it** 버튼이 있습니다. 대시보드 2.0.24와 `DASHBOARD_URL` + `DASHBOARD_API_TOKEN`이 필요합니다.
- 멤버마다 자기 언어로 DM. 알림, 유지 관리 부족과 마켓 알림 DM, 티켓 종료 메모, 스태프 지원 답변, 허니팟 안내, 음악 DM이 이제 멤버의 언어로 작성됩니다. 대시보드에서 고른 언어, 없으면 봇과 마지막으로 쓴 Discord 언어, 그것도 없으면 서버 언어입니다. 봇은 시작할 때 자동으로 만들어지는 새 테이블 `bot_member_locales`에 멤버별 언어를 기억합니다. `BOT_TRANSLATIONS=false`이면 여전히 모두 영어로 둡니다. 공개 패널은 Translate 버튼과 함께 영어로 유지됩니다.
- 대시보드 멤버 기록에 Discord 관리 조치. 봇은 이제 Discord 감사 로그의 모든 차단, 차단 해제, 추방, 타임아웃, 타임아웃 해제, AutoMod 차단을 누가 했든(봇 명령, Discord 자체 메뉴, AutoMod) 대시보드로 보내므로, 스태프는 대시보드의 Members 페이지에서 멤버 기록으로 볼 수 있습니다. 조치, 멤버, 수행자, 사유, 시각만 보냅니다. `DASHBOARD_URL`과 `DASHBOARD_API_TOKEN`이 필요하며, 2.0.24보다 오래된 대시보드는 로그 한 줄을 남긴 뒤 더 이상 보내지 않습니다. **봇에 View Audit Log 권한을 주세요**(없으면 시작할 때 경고를 기록합니다). 봇은 이제 Guild Moderation 게이트웨이 인텐트도 요청하며, Developer Portal에서 따로 켤 필요는 없습니다.

### 수정

- 경품 행사에서 **Enter**를 누르면 "This control is no longer available" 답변도 함께 나올 수 있었습니다. 이제 경품 행사 버튼은 현재 유효한 컨트롤로 인식됩니다.

## [2.0.23] - 2026-12-08

### 추가

- 선택 사항인 빠른 건설. 서버 정보 패널에 건설과 채우기를 훨씬 빠르게 해 주는 세 줄(`m_DefaultBuildAndFillTimeInSeconds`, `m_BuildAndFillStartThresholdTimerInSeconds`, `m_BuildableBuildAndFillHoldTimes`)이 담긴 새 "Optional • Fast build" 블록이 생겼습니다. 원클릭 스크립트 `crimson-skies-config.ps1`은 이제 "Do you want fast build? (y/n)"라고 묻고, 예라고 답할 때만 이 줄들을 추가합니다.
- 플레이어가 새 설정을 알게 됩니다. 서버 정보 패널의 플레이어 설정이 바뀔 때마다 봇이 서버 정보 채널에 "Player settings updated" 알림을 올려, 정확히 무엇이 바뀌었는지(새로 생기거나 바뀌거나 삭제된 줄, 예: `Vehicle.MaxVehiclesPerPlayer`: `50` → `100`)와 업데이트 방법(패널에서 `Game.ini`/`Engine.ini`를 편집하거나 `crimson-skies-config.ps1`을 다시 실행)을 알려 줍니다. 가장 최근 알림만 남고, 새 알림이 올라오면 이전 알림은 삭제됩니다. 2.0.23을 처음 시작하면 이번 릴리스의 변경 사항에 대한 알림이 하나 올라옵니다.
- 서비스 상태 체크인. `DASHBOARD_URL`과 `DASHBOARD_API_TOKEN`이 설정되어 있으면 봇이 1분마다 대시보드에 체크인하므로, 대시보드의 새 Service status 페이지에서 봇이 Discord에 연결되어 있는지(그리고 핑), 데이터베이스가 응답하는지, Discord 채팅 브리지가 게임의 RabbitMQ에 연결되어 있는지, 음악 플레이어에 음악 서버가 있는지 보여 줄 수 있습니다. 상태 플래그와 숫자만 전송됩니다. 체크인에 실패하면 다시 성공할 때까지 한 번만 기록됩니다.
- 코리올리 폭풍 단계. 폭풍 패널과 `/storm`이 이제 게임이 실제로 진행하는 방식대로 폭풍을 보여 줍니다: 6시간 Communinet 경보, 약 9시간의 형성, 약 1시간의 절정, 그다음 심부 사막 와이프와 초기화가 이어지며, 각 단계마다 시각이 있고 현재 단계가 표시됩니다. 패널은 폭풍이 지우는 것(심부 사막의 건축물, 탈것, 컨테이너, 전리품. 스파이스 필드, 자원 노드, 관심 지점은 위치가 바뀜)과 안전하게 남는 것(캐릭터, 스킬, 하가 분지 기지, 심부 사막 밖에 보관한 모든 것)도 알려 주며, 와이프 후 몇 시간 동안 "Deep Desert reset: new layout"을 표시합니다.
- 콘솔 없이도 폭풍 시각 표시. 콘솔이 코리올리 주기를 보고하지 않거나 연결할 수 없으면, 폭풍 패널, `/storm`, 알림, 카운트다운 채널, AI 답변이 대신 주간 초기화 일정을 사용합니다(새 `STORM_FALLBACK_SCHEDULE`, 기본값은 공식 북미 서버용 `tue 10:00` UTC, 유럽은 `tue 05:00`, 끄려면 `off`).

### 변경

- 폭풍은 심부 사막 와이프를 기준으로 계산됩니다. 콘솔의 코리올리 시각은 심부 사막이 초기화되는 시각입니다. 이제 폭풍은 24시간 구간으로 표시되는 대신 그보다 약 10시간 전부터 형성되기 시작합니다. 폭풍 알림은 형성 전에 핑을 보내고 심부 사막이 언제 와이프되는지도 알려 주며, 카운트다운 채널은 폭풍 중에 "Storm now, wipe in 5h"를 표시하고, AI의 폭풍 답변과 코리올리 정보(`/dune`)는 단계, 공식 초기화 시각, 와이프되는 것을 다룹니다.
- AI가 플레이어를 위키로 보내는 대신 게임 질문에 직접 답합니다. 게임 채팅에서 "when was Chapter 2 for Dune: Awakening released?"라고 물으면 이제 2025년 9월 11일(업데이트 1.2와 함께)이라고 답합니다. 예전에는 게임 위키 검색이 질문 전체("Chapter 2 Dune Awakening released")를 보내 위키에서 아무것도 찾지 못했지만, 이제는 게임 이름과 "released"를 뺀 검색과 번호가 붙은 이름("Chapter 2")으로 다시 시도하며, AI에게는 절대 위키로 안내하거나 검색을 부탁하지 말라고 지시했습니다.
- 답할 거리가 훨씬 많아졌습니다. 이제 봇에는 Dune: Awakening 위키 전체의 스냅샷(awakening.wiki의 모든 문서 도입부, 1,500페이지를 훌쩍 넘는 분량: 장소, 아이템, 무기, 탈것, NPC, 계약, 여정, 업데이트)이 들어 있어 실시간 위키가 느리거나 다운되어도 동작하고, 패치와 업데이트에 관한 질문에는 게임의 공식 Steam 뉴스(패치 노트, 핫픽스, 업데이트 공지)를 읽으며, 내장된 게임 정보는 이제 게임과 각 업데이트의 출시일을 알고 있습니다: 출시(Head Start 2025년 6월 5일, 정식 출시 2025년 6월 10일), 챕터 1~3, 업데이트 1.4(자체 호스팅 서버), 업데이트 1.5(콘솔 출시와 싱글 플레이), 업데이트 1.6 Blood and Ice(Polar Sink, 2026년 12월 1일), 캐릭터 이전, 그리고 모든 DLC 팩. 스냅샷 페이지는 누군가 봇에게 물을 때만 쓰이며, 묻지 않았는데 답하는 일은 없습니다.
- 서버 정보 패널의 새 클라이언트 설정. `Game.ini`에는 이제 토지 권리, 인벤토리, 란츠라드 설정 옆에 Base Backup Tool 맵 제한(Polar Sink, `PolarCap_1` 포함)과 DuneGameMode 섹션(내구도 손실 절반, 물 사용량 절반, 폭풍 중 물 사용량 두 배)도 들어 있습니다.
- `Engine.ini` 단계가 돌아왔습니다: `[ConsoleVariables]`와 `Vehicle.MaxVehiclesPerPlayer=100`으로 플레이어가 최대 100대의 탈것을 소유할 수 있습니다. 원클릭 스크립트는 이 설정을 지우는 대신 설정하며(이전 값은 교체), "Server settings at a glance"에는 탈것 한도, 생존 설정, 선택 사항인 빠른 건설이 나옵니다.

## [2.0.22] - 2026-12-07

### 추가

- `/profile`이 게임 서버에서 캐릭터 정보를 더 보여 줍니다. 각 전문화 트리의 레벨과 보유한 키스톤 수, 다른 생체 수치 옆의 동상 중첩, 그리고 새 **Collection** 섹션에서 연구 진행도, 해금한 커스터마이징 수, 차량 백업이나 회수 대기 보관 중인 차량 수를 볼 수 있습니다. 2026년 12월 이후의 RedBlink 콘솔(v1.4.75 이상)이 필요하며, 이전 콘솔이 보고하지 않는 항목은 빠집니다.

### 수정

- 번역된 답장에서 줄의 뒷부분이 영어로 남지 않습니다. `/profile`의 활동 줄처럼 " · "로 여러 부분을 잇는 줄은 이제 부분별로 번역됩니다.

## [2.0.21] - 2026-12-07

### 변경

- 가이드 스카우트가 올리는 모든 가이드가 이제 봇 자체 가이드처럼 완전히 작성된 가이드입니다. 페이지 제목 목록과 "전체 가이드 읽기" 링크 대신 `##` 섹션, 번호가 매겨진 단계, 글머리 기호, **굵은** 이름과 숫자로 작성됩니다. AI 모델(`CHATBOT_AI`)이 각 가이드를 몇 섹션씩 작성하므로 긴 페이지도 끝까지 다루며, 모든 부분이 제대로 작성되었을 때만 가이드가 게시됩니다(세 번 실패한 페이지는 제외). AI 모델이 없거나 `GUIDE_SCOUT_AI=off`이면 스카우트는 더 이상 링크만 있는 요약을 올리지 않으며, 새 가이드는 AI가 작성할 수 있을 때까지 기다립니다. CPU 사용량은 2.0.20과 같습니다. 확인마다 한 편 작성, 첫 확인은 시작 20분 후입니다.
- 스카우트가 찾은 모든 Method 가이드를 다루는 17개의 새 가이드가 추가되어 게임 가이드는 총 74개입니다. Testing Stations 136(화염), 195(독), 24(어둠), 89(방사능), 152(전기)와 The Old Quarry 최고 빌드, 다섯 클래스 모두에 대한 클래스 가이드, 메인 스토리 2막(A Sign From Above, Water Fat, The Jackal, Searching for Answers)과 퍼즐 정답을 스포일러로 처리한 The Great Convention 3, 4, 5막, Lost Harvest DLC의 모든 퀘스트, Arrakeen과 Harko Village 소셜 허브 계약, Landsraad 처치 과제별 파밍 장소, Gun Parts, Blade Parts, Sinkcharts 납품 과제, The Old Quarry 무기와 방어구 순위, 최고의 고유 차량 부품입니다. 캐릭터 생성, 빠른 이동(이제 월드 맵 포함), Trials of Aql 가이드도 보강했습니다.
- 스카우트가 2.0.19와 2.0.20에서 올린 링크만 있는 게시물은 다음 시작 시 교체됩니다. 작성된 가이드가 해당 페이지를 다루는 게시물은 그 자리에서 그 가이드로 바뀌거나(같은 스레드, 같은 포럼), 가이드가 다른 포럼에 있으면 삭제됩니다. 끝난 이벤트(Scourge 이벤트, CHOAM 인양권)의 게시물은 삭제되고, 그 밖의 링크만 있는 게시물은 대기열에 들어가 AI가 그 자리에서 다시 작성합니다. 삭제하려면 가이드 포럼에서 스레드 관리 권한이 필요하며, 권한이 없으면 봇이 로그에 남기고 다음 시작 때 다시 시도합니다.

## [2.0.20] - 2026-12-06

### 추가

- 멤버를 위한 사용 가이드. `HOW_TO_CHANNEL_ID`를 포럼 채널로 설정하면 봇이 봇과 대시보드 사용법에 관한 가이드 19개를 **How-to** 태그와 함께 올리고, 게임 가이드처럼 최신 상태로 유지합니다: 시작하기(봇에 스레드 관리 권한이 있으면 맨 위에 고정), Link Account 버튼으로 게임 캐릭터 연결, 대시보드 로그인, 프로필, 순위표와 주간 상품, Solaris 이동과 카지노, 실시간 지도, 실시간 채팅과 게임 내 AI, 봇과 대화하기, 알림과 폭풍 경보, 경품 행사, 어드벤트 캘린더와 시즌, 포커, 레벨, 음성 방과 음악, 티켓, 제안과 로드맵, 언어와 번역, 대시보드 둘러보기, 그리고 모든 멤버 명령어 요약입니다. 대시보드 페이지 링크는 `DASHBOARD_URL`을 사용하고, 연결·티켓·역할 채널 같은 채널은 이미 있는 채널 설정으로 멘션되므로 가이드가 여러분의 서버를 가리킵니다. 설정되지 않은 항목은 일반 텍스트로 표시됩니다. 가이드 스카우트는 이 포럼에 절대 글을 올리지 않습니다.
- 업데이트할 때마다 봇의 Pterodactyl egg가 최신 상태로 유지됩니다. `PTERODACTYL_URL`과 애플리케이션 API 키(`PTERODACTYL_APPLICATION_KEY`)가 있으면, 새 릴리스마다 서버의 시작 명령과 Docker 이미지뿐 아니라 egg 자체도 업데이트됩니다. 새 설정은 기본값과 함께 Startup 탭에 나타나고, 바뀐 설명·기본값·규칙은 새로 고쳐지며, 사라진 설정은 제거되고, 설치 스크립트와 이미지도 릴리스를 따라갑니다. egg 설명에는 해당 릴리스가 표시되며, 이미 설정한 값은 절대 바뀌지 않습니다. Pelican 패널에서는 API가 직접 처리합니다(키에 Eggs 읽기와 쓰기 권한을 주세요). Pterodactyl의 API는 egg를 수정할 수 없으므로, 그곳에서는 `PTERODACTYL_ADMIN_USER`와 `PTERODACTYL_ADMIN_PASSWORD`(계정이 2단계 인증을 쓰면 인증 앱 비밀 키 `PTERODACTYL_ADMIN_TOTP_SECRET`도)로 패널 관리 영역에 로그인해 Nests에서 새 egg를 가져오고, 결과를 확인한 뒤 로그아웃합니다. 이를 위해 패널의 reCAPTCHA를 꺼야 합니다. 관리자 로그인이 없으면 새 egg는 `.arrakis/pterodactyl-egg.json`으로 저장되고, 콘솔이 릴리스마다 한 번 무엇이 다른지 알려 줍니다. 봇 자신의 egg만 바뀌며, 실패한 로그인은 빨라도 6시간 뒤에 다시 시도하고, `PTERODACTYL_EGG_SYNC=false`면 egg를 건드리지 않습니다. Pterodactyl에서는 새 관리자 설정이 생기도록 2.0.20 egg를 한 번만 직접 가져오세요. 그 뒤로는 업데이트마다 자동으로 처리됩니다(다음 서버 재시작부터).
- 가공된 얼음 순위표. `/leaderboard ice`는 소지한 양과 소유한 기지에 보관된 양을 합친 가공된 얼음으로 플레이어 순위를 매기고, 각 줄에 내역을 보여 줍니다. `LEADERBOARD_ICE_CHANNEL_ID`를 설정하면 봇이 해당 채널에 실시간 게시물도 유지합니다. 가공된 얼음이 없는 게임 버전의 서버에는 빈 순위표 대신 짧은 안내가 표시됩니다.
- 최고의 기지 건축가 순위표. `/leaderboard builders`는 소유한 기지의 건축 부품 수, 그다음 설치물(기계, 보관함, 가구) 수로 플레이어 순위를 매기고, 각자 소유한 기지 수도 보여 줍니다. 기지는 소유자에게만 집계되며 공동 소유자에게는 집계되지 않습니다. 실시간 게시물은 `LEADERBOARD_BUILDERS_CHANNEL_ID`를 설정하세요.
- `/factions`가 Atreides, Harkonnen, 중립 플레이어 수를 하나의 막대로 보여줘요. 왼쪽은 초록색 Atreides, 가운데는 흰색 중립, 오른쪽은 빨간색 Harkonnen이며 각각의 인원과 비율도 함께 나와요. 숫자는 대시보드에서 가져오며(`DASHBOARD_URL`와 `DASHBOARD_API_TOKEN` 필요), 각 캐릭터는 진영 평판이 더 높은 가문으로 집계돼요. 평판이 없거나 양쪽이 같으면 중립이에요. `private:true`로 나에게만 보여줄 수 있어요.

### 변경

- 게임 채팅 채널을 정리합니다. 브리지 채널마다 한 번씩, 봇이 2.0.19 이전의 예전 형식 중계 줄(`**[Hagga Basin] Keane:** text`)을 지워 채널에는 플레이어 이름과 아이콘이 있는 새 모습만 남습니다. 멤버의 메시지, 새 웹후크 줄, 봇의 다른 게시물은 그대로 둡니다. 채널 정리가 끝났음을 기억하려면 PostgreSQL이 필요하며, 시작 후 백그라운드에서 실행되고 지운 줄 수를 로그에 남깁니다. 그 채널에서 봇에 메시지 관리 권한을 주면 훨씬 빨라집니다. `CHAT_BRIDGE_CLEANUP=off`로 건너뛸 수 있습니다.
- 허니팟이 이제 유명한 허니팟 봇처럼 작동해요. 기본적으로 함정 채널에 글을 올린 사람을 **추방**해요(소프트밴: 차단 후 바로 해제). 그래서 Discord가 그 사람이 지난 1시간 동안 모든 채널에 올린 글도 지우고, 계정을 지킨 뒤에는 다시 들어올 수 있어요. `HONEYPOT_ACTION`은 이제 `softban`(기본값, `kick`도 가능), `ban`, `timeout`, `log`이고, `HONEYPOT_DELETE_MINUTES`로 메시지를 얼마나 거슬러 지울지 정해요(기본 60, 최대 7일, 0이면 남김). 조치 전에 봇이 잡혔다는 사실과 해킹된 계정을 지키는 방법을 DM으로 보내요(`HONEYPOT_DM`, 기본 켜짐. `HONEYPOT_REINVITE_URL`은 추방 DM에 재참여 링크를 추가). `HONEYPOT_TIMEOUT_FIRST=true`는 먼저 1시간 타임아웃을 주고 다시 들어와도 유지되며, `HONEYPOT_FORWARD_MESSAGE=true`는 올린 글을 로그 채널로 전달해요. 함정에서 다른 봇의 슬래시 명령어를 쓴 멤버도 잡혀요.
- 허니팟 경고가 짧아졌어요. 글을 올리면 어떻게 되는지 알려주는 한 줄과, 잡을 때마다 갱신되고 여전히 전체 상태를 여는 카운터 버튼(**Kicks: 12**, **Bans: 3**…)이에요. 로그에는 멤버 이름(멘션 없음), 계정 생성 시점과 참여 시점, 실패한 항목이 나와요. 차단에는 하루 동안 멤버 차단하기 권한이 있는 운영진용 **Unban** 버튼이 붙어요. 함정에 글을 올린 운영진과 서버 주인은 무시되지 않고 로그에 남으며, 멤버용 DM을 미리 보기로 받아요.
- 이제 egg의 모든 설정을 서버의 Startup 탭에서 보고 수정할 수 있습니다. 예전에는 패널 관리자만 볼 수 있던 토큰, 비밀번호, 키도 포함되어 봇 설정 전체를 패널에서 관리할 수 있습니다. 서버의 Startup에 접근할 수 있는 사람은 누구나 이를 읽을 수 있으니, 봇 자격 증명을 맡길 수 있는 사람에게만 그 권한을 주세요.
- 모든 Discord 순위표에 모든 사람이 표시됩니다. 실시간 순위표 게시물은 10명을 넘으면 이전, 다음, 마지막 버튼이 생기며, 누르면 해당 페이지의 전체 순위표를 나만 보는 사본으로 열어 공유 게시물이 다른 사람에게 움직이지 않습니다. `/leaderboard` 응답에서도 이제 누구나 페이지 버튼을 누를 수 있습니다. 명령을 실행한 멤버는 그 자리에서 넘기고, 다른 사람은 응답의 조작 시간이 지난 뒤에도 비공개 사본을 받습니다.

### 수정

- 중계된 게임 채팅의 플레이어 아이콘이 더 이상 조용히 실패하지 않습니다. 시작할 때 봇이 대시보드가 아이콘을 제공하는지(`<DASHBOARD_URL>/api/assets/chat-avatars/001.png`) 확인하고, "Player icons are on" 또는 불러오지 못하는 정확한 이유를 로그에 남깁니다: 404(2.0.19보다 오래된 대시보드 또는 잘못된 `DASHBOARD_URL`), 리디렉션, Cloudflare처럼 대시보드 앞단의 차단, 또는 연결 없음. `DASHBOARD_URL`, PostgreSQL 또는 웹후크가 없어 아이콘이 꺼져 있을 때도 알려 주고, PostgreSQL이 플레이어 아이콘을 저장하지 못하면 경고합니다.
- 봇이 더 이상 CPU 한도에 붙어 있지 않습니다. 2.0.19의 가이드 스카우트는 시작 직후와 매 확인마다 AI 모델(`CHATBOT_AI`)에게 긴 가이드를 최대 3개씩 쓰게 했고, 하나당 최대 10분 동안 CPU를 최대로 사용했습니다. 게다가 모델은 2코어로 제한된 서버(Pterodactyl의 "CPU 한도 200%")에서도 CPU 스레드 8개를 사용해, 남는 스레드가 서로를 기다리기만 하며 CPU를 한도에 묶어 두었습니다. 이제 모델의 스레드 수는 서버의 CPU 한도를 따릅니다(`CHATBOT_AI_THREADS=auto`, 새 기본값: 서버가 쓸 수 있는 코어보다 하나 적게, 최대 8개. 더 큰 숫자는 한도까지 낮춰집니다). AI는 확인마다 가이드를 하나만 더 짧은 작업(최대 5분)으로 쓰고, 첫 확인은 시작 20분 후에 하며, 작성했지만 게시하지 못한 가이드는 다시 쓰지 않고 다음 번에 게시합니다. `GUIDE_SCOUT_AI=off`는 스카우트는 유지하되 AI 글 대신 링크가 있는 요약을 게시합니다.

## [2.0.19] - 2026-12-06

### 추가

- Dune: Awakening 가이드로 가득한 가이드 포럼. `GUIDES_CHANNEL_ID`, `GAME_TIPS_CHANNEL_ID`, `BUILDS_CHANNEL_ID`, `CRAFTING_CHANNEL_ID`, `RESOURCES_CHANNEL_ID`를 포럼 채널로 설정하면 봇이 게임 버전 1.6.0 기준의 완전한 가이드 57개를 하나씩 포럼 게시물로 올립니다. guides에는 아클의 시련, Polar Sink 이야기, 시험 기지, 모든 클래스 트레이너 퀘스트 라인, 깊은 사막 생존과 경로, 란즈라드, Lasgun이, game-tips에는 생존, 웜, 폭풍, 세력, 세금, PvP, 추위가, builds에는 캐릭터 빌드, 전문화, 기지 건설이, crafting에는 증강, 최고의 무기·방어구·도구와 모든 탈것이, resources에는 물, 스파이스, 모든 광석, Polar Sink 재료, 모든 제작 부품을 어디서 모으는지가 있습니다. 게시물에는 단계, 위치, 수치가 담겨 있고 태그가 붙으며, 가이드가 업데이트되면 그 자리에서 수정됩니다. 삭제된 게시물은 다시 올라오지 않습니다.
- 봇이 새 가이드를 계속 찾아냅니다. 6시간마다(`GUIDE_SCOUT_HOURS`) 아직 올리지 않은 Dune: Awakening 가이드를 웹에서 찾아 최대 3개(`GUIDE_SCOUT_POSTS_PER_RUN`)를 **New** 태그를 붙여 알맞은 포럼에 올립니다. 봇의 AI(`CHATBOT_AI`)가 켜져 있으면 각각 봇이 직접 쓴 완전한 가이드가 되고, 꺼져 있으면 가이드 내용 요약과 링크가 됩니다. `GUIDE_SCOUT=off`로 끌 수 있습니다. 가이드 게시물은 바탕이 된 사이트를 끝에 작은 줄로 표시하며, `GUIDE_SOURCES=off`로 숨길 수 있습니다.
- 어떤 메시지든 번역하세요. 메시지를 우클릭(또는 길게 누름) → **앱** → **Translate**를 누르면 내 Discord 언어로 된 비공개 사본이 보입니다. 항목 이름도 내 언어로 표시됩니다(Übersetzen, Traduire, Traducir…). 봇 자신의 게시물은 카탈로그에서 바로 번역되고, 멤버의 메시지는 봇의 AI 모델(`CHATBOT_AI`)을 사용합니다. AI가 꺼져 있거나 바쁘면 대신 짧은 안내와 **Open in Google Translate** 링크를 받습니다. 번역은 아무도 멘션하지 않습니다.
- Discord AutoMod 규칙. `AUTOMOD_RULES=on`으로 설정하면 봇이 서버에 AutoMod 규칙을 만들고 최신으로 유지합니다. Discord의 비속어·성적 콘텐츠 목록, 스팸 감지, 레이드 방지가 포함된 멘션 스팸(`AUTOMOD_MENTION_LIMIT`, 기본값 6), 다른 서버 초대 링크(`AUTOMOD_BLOCK_INVITES`, 내 서버 초대는 계속 허용되며 `AUTOMOD_INVITE_ALLOW`로 더 추가 가능), 그리고 직접 정한 `AUTOMOD_BLOCKED_WORDS`입니다. `AUTOMOD_ALERT_CHANNEL_ID`는 Discord의 알림을 스태프 채널로 보내고, 스태프 역할(또는 `AUTOMOD_EXEMPT_ROLE_IDS`)은 예외입니다. 스태프가 직접 만든 규칙은 절대 바뀌지 않으며, `AUTOMOD_RULES=remove`는 봇의 규칙을 삭제합니다. 서버 관리하기 권한이 필요합니다.
- 서버 설정을 클릭 한 번으로. 서버 정보 패널에 `crimson-skies-config.ps1` 파일이 있습니다. 게임을 닫고 파일을 우클릭한 뒤 **PowerShell에서 실행**을 고르세요. `Game.ini`와 `Engine.ini`를 백업하고(옆에 `.bak` 파일로), 서버 섹션을 `Game.ini`에 넣고(이전 사본은 교체), 이전 버전 패널이 요구하던 줄을 지우고, `Engine.ini`에서 `Vehicle.MaxVehiclesPerPlayer`를 제거합니다. 패널에 표시되는 것과 같은 설정으로 만들어지므로 둘은 항상 일치합니다.

### 변경

- 게임 내 채팅이 Discord에서 진짜 대화처럼 보입니다. 이제 각 줄은 봇이 줄마다 붙이던 굵은 `[Hagga Basin] Keane:` 접두어 대신, **Keane · Hagga Basin**이나 **Keane · Proximity**처럼 플레이어 본인의 이름과 말한 장소, 그리고 플레이어 고유의 Dune 아이콘과 함께 표시됩니다. 한 플레이어의 연속된 줄은 일반 Discord 메시지처럼 묶입니다. 봇은 브리지 채널마다 웹후크 하나를 사용하므로 그 채널에서 **웹후크 관리하기** 권한을 주세요. 권한이 없거나 `CHAT_BRIDGE_WEBHOOKS=off`이면 봇이 ``**Keane** `Hagga Basin` text`` 형태로 올립니다. 모든 플레이어는 게임 채팅에서 처음 말할 때 무작위로 고른 120개의 오리지널 Dune 아이콘(모래벌레, 크리스나이프, 오니솝터, 쌍둥이 달, 썸퍼, 스파이스 분출 등, 6가지 색상) 중 하나를 받습니다. 봇이 기억하므로 바뀌지 않고, 두 플레이어가 같은 아이콘을 쓰는 일도 없습니다. 아이콘은 대시보드(`DASHBOARD_URL`)가 제공하고 PostgreSQL에 기억됩니다. 둘 중 하나라도 없으면 기본 아바타가 쓰입니다.
- Polar Sink 맵(`PolarCap_1.0`)의 채팅은 원래 맵 이름 대신 **Polar Cap**으로 표시됩니다.
- 이제 Crimson Skies의 깊은 사막에서 PvP가 가능합니다. FAQ 패널에 이 내용이 적혀 있고("PvE + Deep Desert PvP"), "Crimson Skies는 PvP인가요 PvE인가요?"에 대한 답변은 깊은 사막에서 다른 플레이어가 공격할 수 있다고 설명하며, 챗봇은 "이 서버는 PvP인가요?"에 이를 바탕으로 답합니다.
- 서버 정보 패널에 새 플레이어 설정이 표시됩니다. `Game.ini`에는 이제 BuildingSettings(영토 점유 9구역, Base Backup Tool 30분 제한, 건설 제한 한도 꺼짐), InventorySystemSettings(80칸, 부피 500), LandsraadSettings 섹션만 들어갑니다. `Engine.ini` 단계는 사라졌고 예전의 탈것 50대 줄도 함께 없어져서 게임 기본 탈것 한도가 적용됩니다. 새 "서버 설정 한눈에 보기" 섹션은 란즈라드(7일 주기, 칙령 3개, 플레이어 투표와 영토 지배 켜짐, 주기당 거점 2곳, 상위 5개 길드, 최대 3개 동시 계약과 일일 보너스 70, 작업 목표 56,000)를 포함해 설정을 쉬운 말로 정리합니다.

### 수정

- 폭풍 카운트다운 채널이 더 이상 활동 로그를 도배하지 않습니다. 봇이 `STORM_COUNTDOWN_CHANNEL_ID` 채널 이름을 바꿀 때마다 Discord 감사 로그의 "ChannelUpdate" 항목이 활동 로그 채널로 전달되었습니다. 이제 봇은 이 채널에 대한 자신의 이름 변경을 건너뜁니다. 다른 사람이 이 채널에 한 변경과 그 밖의 모든 채널 업데이트는 계속 기록됩니다.

## [2.0.18] - 2026-12-05

### 추가

- PvP 리더보드를 추가했습니다. `/leaderboard pvp`는 게임 콘솔이 기록한 전투 기록(`/profile`과 같은 수치)을 바탕으로 플레이어를 PvP 처치 수 순으로, 사망 수와 K/D 비율과 함께 보여 줍니다. 플레이어 간 전투만 집계되며, 폭풍, 모래벌레, 본인 실수로 인한 사망은 포함되지 않고 PvP 전투를 한 적 없는 플레이어는 표시되지 않습니다. `LEADERBOARD_PVP_CHANNEL_ID`를 설정하면 봇이 다른 실시간 리더보드처럼 순위가 바뀔 때마다 그 자리에서 수정되는 실시간 PvP 게시물도 해당 채널에 유지합니다. 봇의 나머지 부분처럼 번역됩니다.
- 봇이 처음부터 Dune: Awakening을 알고 있습니다. 내장 답변은 탈것(Sandbike, Treadwheel, Buggy, Sandcrawler와 Scout·Assault·Carrier 오니솝터), 지역(Hagga Basin, 딥 데저트, Polar Sink, Arrakeen, Harko Village), 코리올리 폭풍, 모래벌레, 스파이스, 물과 스틸슈트, 열기, 방어막, Solari, 세력, 란츠라트와 다섯 가지 분야를 Discord와 게임 채팅에서 모두 다룹니다.
- 웹 검색은 Dune 세계관 위키와 Wikipedia보다 먼저 Dune: Awakening 위키(awakening.wiki)를 찾아보므로, 게임 관련 질문에는 게임의 답이 돌아옵니다. `CHATBOT_GAME_WIKI_URL`로 바꿀 수 있고, `none`이면 꺼집니다.
- `/dune`은 Dune: Awakening 빠른 참고 명령어입니다. 주제(탈것, 지역, 코리올리 폭풍, 모래벌레, 스파이스, 물, 보호막, 세력, 직업 등)를 입력하기 시작하면 봇의 AI가 쓰는 것과 같은 내장 정보로 답합니다. `private`을 붙이면 나만 볼 수 있습니다.
- 경품 추첨. 스태프가 `/giveaway start`로 상품, 기간(최대 60일), 당첨자 수를 정해 시작합니다. 멤버는 **참여**를 눌러 참여하고, 다시 누르면 취소됩니다. 시간이 끝나면 봇이 무작위로 당첨자를 뽑고 게시물을 종료로 표시한 뒤 당첨자를 멘션합니다. `/giveaway end`는 일찍 끝내고, `/giveaway reroll`은 당첨자를 한 명 더 뽑으며, `/giveaway list`는 진행 중인 추첨을 보여 줍니다.
- 채널 목록에 폭풍 카운트다운. `STORM_COUNTDOWN_CHANNEL_ID`를 설정하면 봇이 10분마다 그 채널 이름을 다음 코리올리 폭풍까지 남은 시간(예: "🌪️ 폭풍까지 2d 4h")으로 서버 언어에 맞춰 바꿉니다. 봇에게 그 채널의 채널 관리 권한이 필요합니다.
- 주간 레이스 결과. `WEEKLY_RECAP_CHANNEL_ID`를 설정하면 솔라리스 레이스나 던전 공략 레이스의 한 주가 마감될 때 봇이 그 주의 우승자와 상품을 한 번 게시합니다. `WEEKLY_RECAP_ROLE_ID`로 게시할 때마다 역할을 멘션할 수 있습니다.
- 순위표에서 나를 찾으세요. `/leaderboard solaris`, `playtime`, `pvp`에 `player` 이름을 넣으면 그 캐릭터가 있는 페이지가 열리고 순위를 알려 주는 줄이 표시됩니다. 이름 일부만 입력해도 됩니다.
- `/leaderboard halloffame`은 주간 최다 우승 캐릭터와 최근 4주 우승자를 대시보드의 새 명예의 전당에서 가져와 보여 줍니다.

### 수정

- AI가 더 이상 다른 게임이나 영화에서 답을 지어내지 않습니다. 게임 채팅에서 "스카우트 오니솝터가 뭐야?"라는 질문에 스타워즈의 스피더 바이크라고 답한 적이 있었습니다. 챗봇, 게임 내 **Arrakis** AI, 티켓 도우미는 이제 명백히 다른 주제가 아닌 한 모든 질문을 Dune: Awakening에 관한 질문으로 다루며, 근거가 없을 때는 추측하지 않고 모른다고 답합니다.
- 2.0.17에서 슬래시 명령어가 더 이상 업데이트되지 않았습니다. 번역된 설명을 포함한 `/player`가 Discord의 명령어당 8,000자 제한을 넘어서, Discord가 전체 명령어 목록을 "Command exceeds maximum size (8000)" 오류로 거부했기 때문입니다. 반복되는 몇몇 옵션 설명을 짧게 줄여("Dune player ID.", "Confirm this action.", "Console confirmation phrase.") 다시 제한 아래로 맞췄고, 이제 테스트가 모든 언어에서 모든 명령어의 크기를 확인하므로 같은 문제가 다시 배포되지 않습니다.

## [2.0.17] - 2026-12-04

### 추가

- Discord에 실시간 리더보드 게시물을 추가했으며, 각각 자기 채널에 둘 수 있습니다. `LEADERBOARD_SOLARIS_CHANNEL_ID`, `LEADERBOARD_DUNGEONS_CHANNEL_ID`, `LEADERBOARD_PLAYTIME_CHANNEL_ID`를 설정하면 봇이 각 리더보드를 해당 채널에 올리고 같은 게시물을 수정해 최신 상태로 유지하므로, 멤버는 명령어 없이도 누가 1위인지 볼 수 있습니다. Solari 게시물은 이번 주 레이스(상품과 지난주 우승자)와 은행, 소지, 기지 보관 내역이 포함된 역대 상위 10명을 보여 주고, 던전 게시물은 주간 던전 레이스와 가장 빠른 기록을, 플레이 시간 게시물은 플레이 시간이 가장 긴 캐릭터 10명을 보여 줍니다. 봇은 2분마다 확인하며(`LEADERBOARD_REFRESH_MINUTES`, 1~60) 순위가 바뀌었을 때만 게시물을 수정합니다. 채널이 설정되지 않은 리더보드는 꺼져 있습니다. 게시물에는 Translate 버튼이 있고, 삭제된 게시물은 다음 확인 때 다시 올라옵니다.
- `/leaderboard playtime`은 모든 캐릭터를 총 플레이 시간순으로 한 페이지에 10명씩 보여 주며, 봇의 나머지 부분처럼 번역됩니다.

### 변경

- AI 답변에 더 이상 출처가 표시되지 않습니다. 챗봇, 게임 내 **Arrakis** AI, 티켓 도우미는 최신 답변을 위해 여전히 온라인에서 검색하지만, 답변 끝에 "출처" 줄이나 원본 사이트 링크가 붙지 않습니다. 날씨, 사전, Steam, 환율 답변에서도 출처 줄이 빠지며, 봇이 채팅에서 배운 답변도 더 이상 원래 메시지에 링크하지 않습니다. 뉴스 헤드라인은 계속 기사로 연결됩니다.
- 게임 채팅은 아무도 멘션할 수 없으므로, 게임 내 AI 답변은 더 이상 플레이어 이름 앞에 **@**를 붙이지 않습니다. 이제 답변은 게임 안과 지도의 Discord 브리지 채널 모두에서 "[Arrakis AI] 플레이어이름 …" 형태로 표시됩니다.

### 수정

- 봇이 게임에 연결할 수 없을 때 게임 캐릭터 연결이 멈춰 있지 않습니다. **연결**, **확인**, **연결 해제**는 이제 어댑터 토큰이 틀렸든, 어댑터가 꺼져 있든, 서버가 다운됐든 일반적인 "상호작용에 실패했습니다" 오류 대신 게임 서버의 연결 서비스를 지금 사용할 수 없다는 짧은 메시지로 답합니다. `ADAPTER_TOKEN`도 보내기 전에 정리되며(공백, 불필요한 따옴표, 붙여 넣은 `Bearer ` 접두사 제거), 시작할 때 봇이 토큰을 한 번 확인하고 Console이 거부하면 `DUNE_DISCORD_ADAPTER_TOKEN`을 명시한 명확한 경고를 한 번 기록합니다. 새 메시지도 봇의 나머지 부분처럼 번역됩니다.

## [2.0.16] - 2026-12-04

### 추가

- `/profile`에서 캐릭터 정보를 더 많이 보여 줍니다. 새 **전투 및 활동** 섹션에는 Console이 기록한 전투 기록을 바탕으로 한 PvP 처치, PvP 사망, K/D 비율과 함께 던전 완료 횟수와 총 플레이 시간이 표시됩니다. **화폐**에는 지니고 있는 가공된 얼음(게임 업데이트 1.6.0)이, **생체 신호**에는 **일사병** 태그가 붙은 열 탈진과, 게임이 저장하기 시작하면 추위 게이지와 동상 단계가 추가됩니다. 새 줄도 봇의 나머지 부분처럼 번역됩니다.
- `/leaderboard solaris`의 주간 Solaris 레이스가 이제 은행, 소지, 기지 보관 Solaris가 모두 집계되며 게임 중인 플레이어는 30초마다 확인된다고 알려 줍니다. 대시보드는 이제 온라인인 모든 사람을 30초마다 다시 읽으므로, 주간 순위가 전체 업데이트 사이에 플레이어가 번 금액도 따라잡습니다.

### 수정

- 업데이트 감독 프로세스가 더 이상 몇 분마다 "Up to date"로 콘솔을 채우지 않습니다. "Up to date"는 봇이 시작될 때 한 번, 그리고 버전이 바뀔 때만 다시 표시되며, 새로운 것이 없는 확인은 조용히 지나갑니다. 찾은 업데이트, 설치, 실패한 확인은 예전처럼 계속 기록됩니다.

## [2.0.15] - 2026-12-04

### 추가

- 게임 안에서 AI에게 물어보세요. 지도 채팅 메시지를 **Arrakis**와 질문으로 시작하면(예: "Arrakis 다음 폭풍은 언제야?") 봇의 챗봇이 잠시 후 같은 지도 채팅에 **[Arrakis AI]** 태그를 달아 당신에게 답합니다. Discord 챗봇이 아는 모든 것을 압니다. FAQ, 스태프가 가르친 답변과 학습한 답변, 명령 목록, 폭풍, 서버 상태, Solari 순위표, 웹 검색, 그리고 `CHATBOT_AI`가 켜져 있으면 봇 자체의 AI 모델입니다. 질문과 답변은 해당 지도의 Discord 브리지 채널에도 표시됩니다. `CHAT_BRIDGE_ROUTES`의 지도에서 작동하며 채팅 브리지와 챗봇이 켜져 있으면 항상 켜집니다. 끄려면 `GAME_CHAT_AI=off`로 설정하세요. 각 플레이어는 15초에 한 번 질문할 수 있고(`GAME_CHAT_AI_COOLDOWN_SECONDS`), 각 지도는 분당 최대 6개의 답변을 받습니다(`GAME_CHAT_AI_PER_MAP_PER_MINUTE`). `GAME_CHAT_AI_TRIGGER`, `GAME_CHAT_AI_TAG`, `GAME_CHAT_AI_MAX_LENGTH`(400자)로 호출어, 태그, 답변 길이를 바꿀 수 있습니다. `GAME_CHAT_AI_GUILD_CHAT=on`이면 길드 채팅에서도 답합니다(게임에서 길드 채팅과 파티 채팅은 같습니다). 그 길드의 채팅에서만 답하며, 길드 채팅을 Discord에 올리지 않습니다. `chat.guild.*` 쓰기 권한과 `chat.intercept` 읽기 권한이 필요합니다. 근거리 채팅과 귓속말에는 절대 답하지 않습니다.
- 모든 변경 기록 게시물에 **Translate · Übersetzen · Traduire** 버튼이 생겼습니다. 변경 기록 포럼의 릴리스 게시물, 그 노트의 각 부분, `/changelog`에 이제 이 버튼이 있으며, 누르면 릴리스 전체를 Discord 언어로 된 비공개 사본으로 보여 줍니다. 노트는 대시보드의 번역된 릴리스 노트에서 가져옵니다. 대시보드가 아직 번역하지 않은 릴리스는 `CHATBOT_AI`가 켜져 있으면 봇 자체의 AI 모델이 번역하고(릴리스별 첫 클릭은 CPU에서 몇 분 걸릴 수 있으며, 이후에는 즉시 표시됩니다), 그렇지 않으면 그 사실을 알리는 한 줄과 함께 영어로 표시됩니다. 기존 릴리스 게시물은 봇이 다음에 시작할 때 제자리에서 수정되어 버튼을 받으므로, 아무것도 다시 게시되지 않습니다.
- 봇의 README에 커뮤니티 Discord 링크를 추가했습니다: [discord.gg/crimsonskies](https://discord.gg/crimsonskies).

### 수정

- 자동 게시물의 **번역** 버튼이 이제 비공개 사본 끝에 사용자 자신의 언어로 된 안내를 붙입니다. 이전에는 스페인어, 일본어 등 새로 추가된 언어를 쓰는 멤버에게 이 안내가 프랑스어로 보였습니다.

## [2.0.14] - 2026-12-03

### 추가

- `/advent`가 대시보드의 크리스마스 어드벤트 캘린더를 Discord에 보여 줍니다. 오늘의 문과 게임 내 무료 선물, 다음 문이 열리는 시간(12월 1일부터 25일까지 매일 미국 동부 시간 자정), 아직 열려 있는 이전 문의 선물, 그리고 대시보드에서 받을 수 있는 버튼이 표시됩니다. 선물은 로그아웃 후 1~2분 안에 게임에 도착합니다. `/roadmap`처럼 `DASHBOARD_URL`이 필요합니다.
- 봇이 10개 언어를 더 지원합니다. 영어, 독일어, 프랑스어 외에 이제 중국어(간체·번체), 이탈리아어, 일본어, 한국어, 폴란드어, 포르투갈어(브라질), 러시아어, 스페인어(스페인·중남미), 튀르키예어로 답합니다. Discord의 다른 언어는 이후 릴리스에서 추가됩니다. 각 멤버는 Discord 설정 언어로 명령 응답, 버튼, 메뉴, 양식, 자동 완성 제안을 받고, 슬래시 명령 설명도 Discord 명령 선택기에 그 언어로 표시됩니다. 자동 게시물의 **번역** 버튼도 이 모든 언어에서 작동합니다. Discord 언어가 목록에 없는 멤버는 서버 언어, 그다음 영어를 받습니다. `BOT_TRANSLATIONS=false`로 설정하면 여전히 모든 응답이 영어로 유지됩니다.
- 더 빠른 자동 업데이트. 업데이트 감독자가 이제 2분마다 GitHub를 확인합니다(`AUTO_UPDATE_INTERVAL_MINUTES`가 `AUTO_UPDATE_INTERVAL_HOURS`를 대체하며, 새 설정이 없으면 이전 설정이 계속 작동합니다). `AUTO_UPDATE_GITHUB_TOKEN`이 없으면 GitHub가 서버당 시간당 익명 요청 60개만 허용하므로 최대 5분마다 확인합니다. 토큰이 있으면 변경 없는 응답은 비용이 들지 않습니다. GitHub 속도 제한에 도달하면 다시 묻지 않고 GitHub의 초기화 시간까지 기다립니다. 대시보드의 릴리스 신호는 30초 대신 10초마다 읽습니다.
- 봇이 GitHub 릴리스 웹훅을 직접 받을 수 있습니다. 패널에서 봇 서버에 두 번째 포트를 주고, `AUTO_UPDATE_WEBHOOK_PORT`와 `UPDATE_WEBHOOK_SECRET`을 설정한 뒤, 봇 저장소의 릴리스 웹훅을 그쪽으로 지정하세요. 봇은 대시보드를 거치지 않고 릴리스 몇 초 만에 업데이트됩니다. 봇 자신의 저장소에서 온 서명된 릴리스 전송만 확인을 시작하며, 릴리스는 언제나처럼 검증됩니다.
- 업데이트용 Pterodactyl 패널 지원. `PTERODACTYL_URL`과 애플리케이션 API 키(`PTERODACTYL_APPLICATION_KEY`, Servers 읽기 및 쓰기)가 있으면 감독자는 설치하는 각 릴리스의 egg에 맞춰 서버의 시작 명령과 Docker 이미지를 유지하고, 다른 설정은 건드리지 않습니다. 클라이언트 API 키(`PTERODACTYL_CLIENT_KEY`)가 있으면 변경이 적용되도록 서버를 한 번 재시작합니다. Pterodactyl은 API로 egg를 수정할 수 없으므로, 새 egg가 추가하는 변수는 콘솔에 이름이 표시됩니다. 봇 자체는 이 키들을 절대 보지 않습니다.

### 수정

- 티켓 평가 양식이 멤버 자신의 언어로 된 "예"와 "아니요"를 받습니다("Ja", "Nein", "Oui", "Sí", "はい" 등). 이전에는 영어 단어만 받았고, 독일어 "Nein"은 입력란에 들어가지 않았습니다.

### 업그레이드

- 2분 간격 업데이트 확인을 위해 새 봇 egg를 가져오고(`AUTO_UPDATE_INTERVAL_HOURS`를 `AUTO_UPDATE_INTERVAL_MINUTES`로 대체합니다) `AUTO_UPDATE_GITHUB_TOKEN`을 설정하세요. 새 감독자는 이 업데이트 이후 다음 재시작부터 동작합니다.

## [2.0.13] - 2026-12-02

### 추가

- 봇이 독일어와 프랑스어를 지원합니다. 각 멤버에게 Discord 설정 언어로 답하며, 명령 응답, 버튼, 메뉴, 양식, 자동 완성 제안이 영어, 독일어 또는 프랑스어로 나옵니다. 다른 Discord 언어를 쓰는 멤버는 서버 언어가 독일어나 프랑스어면 그 언어를, 아니면 영어를 받습니다. 슬래시 명령 설명도 Discord 명령 선택기에 독일어와 프랑스어로 표시되며, 명령 이름은 모두에게 같습니다. 봇이 스스로 올리는 게시물은 영어로 남고(아래 번역 버튼 참고), 릴리스 게시물과 이미지 카드도 마찬가지입니다. 모든 응답을 영어로 유지하려면 `BOT_TRANSLATIONS=false`로 설정하세요.
- 봇의 자동 게시물에 **번역** 버튼이 생겼습니다. 패널(규칙, FAQ, 역할, 티켓, 음악, 음성 등), 폭풍 경보, 환영 메시지에 이제 **Translate · Übersetzen · Traduire** 버튼이 있어, 게시물을 사용자의 Discord 언어로 된 비공개 사본으로 보여 줍니다. 기존 패널은 봇이 다음에 시작할 때 버튼을 받습니다.
- `/leaderboard dungeons`와 `/leaderboard solaris` 맨 위에 이번 주 레이스가 표시됩니다. 이번 주 던전 클리어 횟수(또는 번 Solaris)가 가장 많은 캐릭터 3명, 순위별 상금, 그리고 지난주 우승자와 그들이 받은 Solaris 및 지급 여부입니다. Discord 알림처럼 `DASHBOARD_URL`과 `DASHBOARD_API_TOKEN`이 필요합니다.
- AI **티켓 도우미**가 지원 티켓에서 멤버에게 먼저 답합니다. 티켓 양식을 읽고 FAQ, 스태프가 가르친 답변, 명령 목록, 웹 검색을 바탕으로 바로 답하며, `CHATBOT_AI`가 켜져 있으면 챗봇의 AI 모델을 사용합니다. 각 답변에는 **스태프와 대화** 버튼과 **해결됨, 티켓 닫기** 버튼이 있습니다. 도울 수 없을 때, 멤버가 사람을 요청할 때(영어, 독일어, 프랑스어), 마지막 답변 후(`TICKET_ASSISTANT_MAX_REPLIES`, 기본값 4), 또는 스태프가 답하거나 티켓을 맡는 즉시 티켓을 스태프에게 넘깁니다. 스태프 역할을 한 번 멘션하고, 티켓 카드를 **스태프 대기 중**으로 표시하며, 재시작 후에도 그 티켓에는 다시 답하지 않습니다. 플레이어 신고는 바로 스태프에게 갑니다(`TICKET_ASSISTANT_SKIP_CATEGORIES`). 기본값은 꺼짐이며 `TICKET_ASSISTANT=true`로 켭니다. 도우미가 켜져 있는 동안 챗봇은 티켓 채널의 멘션에 더 이상 답하지 않습니다.

### 변경

- `/leaderboard solaris`가 플레이어가 소유한 기지에 보관된 Solaris 코인을 세어, 은행과 소지 중인 Solaris 옆에 "기지 내"로 표시합니다. 공동 소유 기지는 소유자에게만 계산되므로 중복으로 세지 않습니다.
