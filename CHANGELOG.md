# Changelog

## Patch Notes v3.0.6

### Improvements

- **Custom emoji on Discord posts**: event announcements, reports and alerts sent by the dashboard use the bot's desert emoji (needs Bot 3.0.6 for the new ones).

## Patch Notes v3.0.5

### Improvements

- **Christmas trees**: redrawn as fuller fir trees that sit on the snow.
- **Game database log**: the dashboard now says in its log when it connects to the Dune game database.

### Fixes

- **Tree position**: the Christmas trees are back in the bottom right corner.

## Patch Notes v3.0.4

### Fixes

- **German release notes**: the 3.0.3 notes are now written in German. They showed the English text.
- **Economy overview**: space between the figures and the two tables below them.
- **Santa's sleigh**: redrawn with Santa, a sack of presents and three galloping reindeer.
- **Graphs**: hover, tap or use the arrow keys to pick a point and read its value.
- **Falling snow**: the flakes now look like real six-armed snowflakes.
- **Streaming pages**: every Dune: Awakening stream can be browsed, 12 to a page.
- **Community streams**: a listed channel is shown only while it plays Dune: Awakening.
- **Guild logos**: a logo that fails to load now gives way to the guild’s initials in Safari too.
- **Christmas trees**: they now stand in the top right corner instead of covering messages at the bottom.
- **Pop-up notifications**: new inbox alerts slide in from the side, with a link to the inbox.
- **Guild territory warnings**: the console now says why territory is not ready, at most every ten minutes, and stays quiet while the first reading is still being built.
- **Terms and Privacy Policy**: updated for chatbot answer ratings, game chat questions, Twitch streams, announcement files and pop-up notifications.
- **Snow drift**: the snow along the bottom now looks like real drifts, with uneven crests, shade and glints.

## Patch Notes v3.0.3

### New Features

- **Bounties on Discord**: the bot can keep a live board of active bounties, naming the target, the reward and who posted each one. The website still names posters only to themselves and staff.

### Improvements

- **Quieter logs**: successful calls from the Discord bot and routine chat message counts are no longer printed at the default log level. Warnings, errors and chat outages still are.
- **Live map sidebar**: it scrolls now, so the layer toggles stay reachable.
- **Status history**: the daily server restart no longer colours a day as degraded or down, including days already recorded.
- **Graphs**: the staff dashboards and the bot's last 24 hours use the same smooth chart as the portal.
- **Casino**: the tables use the same cards and rounded corners as the rest of the site.
- **Spacing and figures**: the season showcase no longer touches the cards below it, and service uptime on the admin dashboard reads 100% instead of 1.00%.

### Fixes

- **Status page**: outages of five minutes or less are no longer counted against uptime or listed, since they are often one slow check. This covers days already recorded too.
- **Layout**: space between the Plan and Compare buttons on the market, a footer that no longer presses against its edge on desktop, and an audit log that no longer scrolls sideways on phones.
- **Pterodactyl egg**: updates now refresh the panel's egg when its description has no release number or an older one.
- **Streaming now**: stream cards with a preview picture, title, channel description, viewers and time live, plus other Dune: Awakening streamers.
- **Countdown**: the Christmas countdown is now a flip clock.
- **Announcements**: attach up to 4 pictures, GIFs or videos (50 MB each), posted with the announcement. Needs bot 3.0.3.
- **Announcements form**: the Channel and Ping a role boxes no longer overlap.
- **Base backup converter**: what it learns from your bases is now kept. It was reading its saved library wrongly, so it stayed at the 61 placeables and 57 building pieces it shipped with. It relearns every base after the update.
- The Discord invite link was replaced with the current one.
- The translated release notes now include bot 3.0.2.

## Patch Notes v3.0.2

### New Features

- **A clearer roadmap**: progress by status at a glance, grouping by quarter, status or app, simpler filters and a detail panel for every item with its description and linked items.
- **Every roadmap item explained**: all items now have a description and a stable eight-character ID. Votes and follows carry over, and work shipped in 3.0.1 shows as Released.
- **Christmas countdown**: from December 1 a banner counts down to midnight Eastern Time on December 25. It can be made smaller and links to the advent calendar.
- **A Christmas Day surprise**: on December 25 the banner offers a gift to unwrap, with a thank-you message and a keepsake card. It gives no in-game reward.
- **Santa takes new routes**: the sleigh now appears on phones too, comes in from different places on different paths, flies above everything without blocking clicks, and sometimes has an elf peeking out.
- **Lights that flicker one by one**: every light on the corner pines now flickers on its own.
- **Guild checklists**: the guild leader makes shared lists, and any member can tick items off.
- **Tickets on the dashboard**: staff read and answer support tickets under Moderation → Tickets, claim, release, close and reopen them, and see new messages without refreshing. Closed transcripts now look like a Discord conversation.
- **Failing-request alerts**: the owner gets a direct message and the status board shows a warning when the share of failing requests rises.
- **Snooze a kind of DM**: hold one kind of bot DM back for a week from `/notify`.
- **Group alerts**: the inbox can group related alerts by category.
- **Guild export**: download your guild's roster and records as a JSON file from My Guild.
- **Jobs board**: post contracts and crafting orders, or take one on, from the new Jobs page or `/job` in Discord.
- **Weekly owner report**: owners get a Monday message about the dashboard's health and resource use.
- **Records and anniversaries**: the hall of fame shows weekly records, and each anniversary is marked.
- **Announcements and community awards**: a news board, and member voting for end-of-year awards.
- **Spotlight, rivalries and practice cases**: highlight members, score friendly rivalries, and train new moderators on made-up reports.
- **Case evidence**: moderators can add evidence to an open case.
- **Guild dues and activity**: record who paid this month, and see operation sign-ups per member.
- **Builds, loans, tournaments and clips**: four new community pages, shared with Discord.
- **Game achievements**: the bot can show a member their dungeon runs and specialization levels.
- **Your week**: one page with what you finished and what is coming up.
- **Guild roster posts**: the bot can keep each guild’s member list posted in a Discord channel.
- **Resource report**: the bot can record its memory, processor and disk use to plan hosting.
- **Season recap**: your level, points and rewards once a season ends.
- **`/unwrapped`**: the bot can show a member their own year.
- **Streaming now**: see which community members are live on Twitch.
- **Base ratings**: members rate shared bases from one to five stars.
- **Event gallery**: approved event pictures in one place.
- **Base upkeep**: guild officers see which member bases are running low on power.
- **Task reminders**: opt in on the Tasks page to get due tasks and your goal progress as Discord messages.
- **Season ranking on the races**: each month's weekly top tens add up to a season table.
- **Translation coverage**: `npm run translations:coverage` lists page text that no language can translate yet.
- **Your money records**: Personal data can now download your bank and casino records.
- **Unread badge**: the installed app's icon shows that you have unread notifications.
- **New Year countdown**: from December 26 a countdown to midnight New York time sits under the top bar.
- **Savings goal**: set your own Solari goal on the Bank page and follow the progress.
- **What changed**: the Changelog page names the releases that came out since your last visit.
- **Players in town**: the Service status page shows how many players are in Arrakeen and Harko Village.
- **Journey progress**: the Journey tab shows how much of the story, contracts, codex and tutorials you have done.
- **PvP hot spots and explorers**: see where players fight most and who has discovered the most, when a read-only game database login is set.
- **Spice spawn estimate**: the spice panel shows about how often new Deep Desert fields have appeared, marked as an estimate.
- **Demo Mode**: `npm run demo` opens the dashboard with sample data, cut off from every real service.
- **Suggested goals**: the Achievements page shows the milestones you are closest to.
- **Your race records**: the Achievements page shows your best score, best place and weeks placed.
- **Casino statistics**: rounds, wins, amount staked and biggest win, per game, on the casino history page.
- **Solari price index**: the Market page charts how prices move as a whole.
- **Most wanted items**: the Market page shows which items the most members are watching.
- **Achievement badges** can be added to your player card.
- **Weekly guild wars report** in Discord on Mondays. Needs bot 3.0.2.
- **Export and import the bot's settings** on the Bot page.
- **Quicker on phones**: Market and Bank shortcuts for the installed app and larger map controls on touch screens.
- **New guides**: setting up a new community, an owner guide and a generated list of API routes.

## Patch Notes v3.0.1

### New Features

- **Unwrapped as a video**: your year plays as a video in your own browser, with your time played, vehicles, bank months, records and player type.
- **Unwrapped sound and sharing**: a soundtrack you can switch off, and a share link you can stop at any time.
- **Christmas scenery**: the lit trees stand in front of the page with the snow in front of them, and the Santa hat sits on the logo.
- Easier to read cards: Portal and base cards no longer cut text off, the journey card shows progress bars and the season showcase is compact.
- Fixed season rewards failing with "Discord adapter request failed": the claim now sends your Discord roles to the game server.
- Unwrapped is a story now: unwrap a sealed card, then cards play on their own with a pause button and tap to move, with new playtime, standing and summary cards.
- Processed Ice, builder and playtime leaderboards show the top ten as bars, and the bank page charts Solaris moved in the last 14 days.
- The floating Ko-fi button is gone (the top bar button replaces it), Plan and Compare are no longer cut off on the phone market, and the calendar works in New York days.
- The roadmap is now kept in a data file in the dashboard instead of GitHub issues.
- The desktop top bar is now a solid bar across the page that stays at the top while you scroll.
- Christmas: the snow that builds up along the bottom of the screen now lies in front of the cards.
- All times on the site are now New York time (ET), including daily economy, price and uptime totals, audit date filters and repeating events.
- **Bank history in Discord**: `/bank history` lists your past deposits and withdrawals, ten to a page. Needs bot 3.0.1.
- **Your bounties in Discord**: `/bounty mine` shows the bounties you posted and how each finished one ended. Needs bot 3.0.1.
- **Duels in Discord**: `/duel` settles a coin flip or a dice throw between two members for equal stakes from their player banks, with no house cut. Needs bot 3.0.1, the bank and Solaris play.
- **Daily market report**: the bot can post the market's biggest price rises and falls once a day. Needs bot 3.0.1.
- **More Christmas on the site**: lit pines in the corner, Santa's sleigh now and then, a hat on the sidebar name and a countdown on the Portal.

### Fixes

- **Pterodactyl egg updates**: the panel egg now updates to the installed release after an automatic update, like the bot's. Restart the server once after updating to 3.0.1.
- **Translated 3.0.0 notes name the right bot version**: they asked for a bot release that was never published; they now say bot 3.0.0.
- **Claim Reward explains a silent game server**: it no longer fails with "Internal server error". It waits longer and says nothing was sent.
- **Season page accuracy**: the claimed count now matches what is ready to claim, the claiming text is right, dates are readable, and History leaves out unstarted seasons.
- **Resets follow New York time**: daily and weekly limits, races, streaks and deadlines now turn over at 12:00 AM New York time instead of 00:00 UTC.
- **Times show in your own zone**: pages that showed UTC now use your local time, or New York time where the server writes it.
- **Support Project button**: a purple button in the top bar opens the Ko-fi page.

## Patch Notes v3.0.0

### New Features

- **Pay members from Discord**: `/bank pay` sends Solaris from your bank to another linked member, with an optional note; large payments ask you to confirm. Needs bot 3.0.0.
- **Coriolis storm overlay**: while a storm is building or at its peak, the Deep Desert live map shows its stage and a countdown to the wipe.
- **XP boosts and level roles**: administrators schedule double XP and choose roles for community levels on the Discord bot page. Needs bot 3.0.0.

## Patch Notes v2.1.1

### New Features

- **Guild permissions and bank controls**: guild leaders can delegate bank, projects, recruits and events to Officers or Members, set daily withdrawal limits with peer approval for exceptions, and set a shared Solaris savings goal.
- **Live map tools**: find and follow online players, optionally share your position with guildmates, navigate the map with a keyboard, measure routes and distances, and share route links.
- **More live map layers**: staff can add named places; resource heatmaps show where materials have been seen; the Spice by sector card can show fields from the current wipe cycle and the previous eight.
- **Accessibility and mobile navigation**: a high-contrast theme, screen-reader-friendly leaderboard sorting, a phone tab bar and a translated 15-step first-visit tour make the dashboard easier to use.
- **Casino controls and community jackpot**: daily wager limits, delayed limit increases and breaks help members manage play; an optional weekly jackpot is funded by a configurable share of rounds.
- **Expanded community events**: guild operations can appear on the community calendar; members can check in from Discord; community polls, event results, calendar links and repeating weekly or monthly events are supported.
- **More bank, market and bounty history**: download bank and guild-bank activity as CSV, review 30 days of market prices and a seven-day average, compare crafting costs, and see ended bounties and refunds.
- **Stronger account protection**: members receive an inbox alert for a sign-in from a new browser, and staff can use passkeys for step-up verification when two-step verification is enabled.
- **Notification controls**: quiet hours hold non-urgent device notifications and optional Discord DMs until the member's local quiet period ends. iPhone Home Screen guidance and app icons improve push setup.
- **Better moderation visibility**: member history includes Discord warnings and removals; moderators can chart report trends; administrators can review grouped browser Content Security Policy reports on Health.
- **More dashboard features in Discord**: bot commands can use dashboard-backed trades, bounty payouts, login streaks, guild summaries, market watches, personal location, account language and season-pass progress. Closed ticket transcripts can be read securely on the dashboard.
- **More languages and member input**: staff pages follow the selected dashboard language, and members can suggest translated wording for administrators to review.
- **Bank item auctions**: list a bank item for a timed auction, bid against other members, and let the highest bid settle automatically when it ends.
- **Guild leaderboards**: guilds are now ranked by their members' combined Solaris, playtime, PvP kills and dungeon runs, with weekly and all-time boards on a new guild leaderboard tab.
- **Personal calendar feed**: subscribe to a private link of just your own joined and waiting events from any calendar app.
- **Service status incidents**: staff can post and update active service incidents, shown above the status cards until resolved.
- **Saved live map layer sets**: save a combination of map layers under a name and restore it with one click.
- **Audit log filters and CSV export**: administrators can filter the audit log by date, actor and outcome, and download the filtered results as CSV.
- **Scheduled Discord announcements**: staff can schedule a bot announcement to post automatically at a future time instead of sending it immediately.
- **Economy overview**: administrators can see 30 days of Solaris added, removed and net in circulation, broken down by source.
- **Bot settings history with undo**: changes to bot module pauses and channel/role settings are now logged with their old value and can be undone from the Settings tab.

### Improvements

- **Faster first load**: the Portal defers code that is not needed immediately, reducing its initial JavaScript by about 44%.
- **Lighter maps and gentler data collection**: supported browsers receive smaller AVIF/WebP map images, while leaderboard crawls spread Console requests over time.
- **Discord bot health metrics**: administrators can review command usage over 30 days, command response-time statistics for the last hour, and a new bot metrics card with commands, errors, guilds, members and gateway latency.
- **Redis memory alerts**: the Service status page now warns when any Redis node passes 80% of its memory limit, and the database viewer shows which key groups are growing fastest.
- **Broader browser testing**: the main Playwright suite runs on Chromium, Firefox and WebKit, and browser installation has a strict timeout to prevent stuck CI shards.
- **More reliable Console and bot API tests**: each Console route has a recorded example response with coverage checks, and bot API contract tests can validate the matching bot pull request without checking out its code.
- **Live chat says why Discord messages are missing**: when the Discord bot and the dashboard share one chat persona and `CHAT_DISCORD_BOT_FUNCOM_ID` is not set (or names another ID), messages from Discord reached the game but never appeared in Live Chat, and the Chat Bridge log counted them as "echoes", the same as the dashboard's own messages. They are now counted as **unverified Discord relays**, and the Chat Bridge warns once with the setting that shows them. Only relays from the configured bot identity are shown, as before.
- **Live chat troubleshooting**: the Live Chat guide now explains that **Sent** means RabbitMQ accepted the message, even when no player received it, and points to the bot guide's steps for restoring the chat persona after a game server wipe.

### Fixes

- **Base storage readings are covered by Console fixtures**: recorded Console examples exposed and helped fix a storage meter that incorrectly displayed 0 of 0.
- **Discord event calendar links stay within button limits**: long event descriptions no longer make an add-to-calendar link exceed Discord's 512-character button URL limit and prevent the event post from being sent.

### Upgrade Notes

- The dashboard now declares Node.js 22 or newer in `package.json`, matching the Pterodactyl egg and CI. The automatic updater does not install a release on an older Node.js; the egg's standard Node.js 22 image is unaffected.
- Some Discord-backed features require Arrakis Control Bot 2.1.1 or later; older bots continue to work but do not expose those commands or reports.
- The weekly casino jackpot is off by default. Casino, bank, bounty and poker feature switches remain administrator-controlled and do not interrupt background settlement of work already in progress.

## Patch Notes v2.1.0

### Improvements

- **Live chat says why Discord messages are missing**: when the Discord bot and the dashboard share one chat persona and `CHAT_DISCORD_BOT_FUNCOM_ID` is not set (or names another ID), messages from Discord reached the game but never appeared in Live Chat, and the Chat Bridge log counted them as "echoes", the same as the dashboard's own messages. They are now counted as **unverified Discord relays**, and the Chat Bridge warns once with the setting that shows them. Only relays from the configured bot identity are shown, as before.
- **Live chat troubleshooting**: the Live Chat guide now explains that **Sent** means RabbitMQ accepted the message, even when no player received it, and points to the bot guide's steps for restoring the chat persona after a game server wipe.

### Upgrade Notes

- The dashboard now declares Node.js 22 or newer in `package.json`, matching the Pterodactyl egg and CI. The automatic updater does not install a release on an older Node.js; the egg's standard Node.js 22 image is unaffected.

## Patch Notes v2.0.46

### Improvements

- **Season pass redesigned as a battle pass**: the **Season pass** page now reads like a real reward track. A level badge, a thicker XP bar and a preview of your next reward sit next to the season banner. The reward track has a progress rail with a numbered node for every level, filled up to where you are, and opens at the first reward waiting for you (or your current level), with a **Jump to your level** button to get back there. Reward cards are larger, with clear claimed (green tick), ready to claim (glowing gold) and locked (lock, faded art) states, and every tenth level is a wider **Milestone reward** card. The level chapters (Levels 1–10 and so on) show how far you are through each one. **Claim All Available** now sits on the reward track itself instead of a full-width bar further down, the automatic progress note is a slim strip, and a season with a single objective category shows it as one wide card instead of a lone tile in an empty row. Season pages keep their dark look in every theme.

### Fixes

- **Claim All no longer keeps saying rewards are ready**: after **Claim All Available** delivered everything, the season pass could still say "1 reward ready to claim". The page opens on the season list, which left out each reward's delivery state, so every unlocked reward with in-game items counted as unclaimed forever. The list now includes it, so the count drops as soon as rewards are delivered, and a reward card only shows **Claimed** once its in-game delivery is confirmed. When Claim All stops early (for example because you are still logged in to the game, or the game server did not answer), it now shows that reason instead of "Claim All finished".

## Patch Notes v2.0.45

### Fixes

- **Season progress sync no longer pauses on a proxy page**: behind Cloudflare or Nginx, the automatic season progress sync could stop with "The dashboard answered with a web page instead of season data (HTTP 502)". The dashboard closed idle connections after 5 seconds while Cloudflare keeps reusing them for up to 15 minutes, so a sync request could land on a connection that was just closing, and Cloudflare does not retry that kind of request. The dashboard now keeps idle connections open longer than Cloudflare and Nginx reuse them, and the season page retries a failed sync once after 3 seconds before it shows a pause message.
- **Season progress sync works for veteran characters**: the sync stored every journey node a character had ever seen, so a character with thousands of finished codex, contract or story entries pushed the season tracking record past its size limit, and every sync failed. Only nodes that can still count are stored now (newly completed ones and ones not finished yet). A journey group the game does not report, or a node the dashboard cannot read, is skipped instead of failing the whole sync.
- **Season errors show their real reason**: game data problems were answered with HTTP 502, which Cloudflare replaces with its own error page, so the season page could only say it got "a web page instead of season data". They now use statuses Cloudflare passes through (422 and 424), so the actual reason shows, and the page keeps retrying on its normal schedule.
- **Clear reason when the egg update can't sign in to Pterodactyl**: the automatic egg update through the panel's admin area used to log "the panel refused the admin sign-in (500); check the admin user and password" whatever went wrong. A 500 is the panel failing, not a wrong password: Pterodactyl 1.x answers that way when its reCAPTCHA is on, which it is by default. The updater now reads the sign-in page and, when reCAPTCHA is on, stops before sending the password and says to turn it off under **Admin → Settings → Advanced**. Other failures are named for what they are: a wrong user or password, a refused session, rate limiting, or a server error of the panel (with the panel's error type), which says nothing about the password.

## Patch Notes v2.0.44

### Improvements

- **Rounded progress bars**: every progress bar on the dashboard now has fully rounded ends, on both the bar and its filling. That covers the Survival bars on the Character page (Health, Hydration, Spice addiction, Heat exhaustion and Cold), achievement progress, the Coriolis storm stages, the season level and objective bars, the building pieces on a base page and the story bar in Unwrapped. A bar whose reading is over its maximum, such as Health 260 / 205, still stops at full, and the numbers are shown as the game reports them.
- **Rounded live map controls**: the live map's buttons, zoom controls, side panel, legend, search box, marker details and overlays now have the same soft corners as the rest of the dashboard. Full-screen map view stays edge to edge.
- **Loading shapes instead of loading text**: the guild tabs (noticeboard, fleet, projects, polls, applications, availability, operations, templates, resource requests, onboarding, base directory and Landsraad campaign), the guild bank, player card settings and the admin and owner pages now show placeholder cards while they load, instead of a single "Loading…" line, so the page keeps its shape. Screen readers still hear the same loading message. The live chat, bases and market loading screens use the same shimmer.
- **No empty gap in stat grids**: when the Character page or a base page has an odd number of stats, the last one now spans the full row instead of leaving an empty grey cell.
- **Small corner fixes**: the accent line on player cards now sits inside the card's rounded corners, and the activity heatmap's cells and legend use softer corners.
- **Softer depth on cards, buttons and menus**: cards and panels get a layered shadow with a faint lit top edge, buttons and tabs sit slightly raised, menus and pop-up forms float a step higher, and progress bars and text fields look gently pressed in. Shadows take their tint from your theme, so light themes get warm, soft shadows instead of grey ones. The site footer now follows your theme too, so its logo and links stay readable in light themes.
- **Up-to-date documentation**: every screenshot in the documentation gallery and the README was recaptured from this release, with new pictures of the bank and achievements pages, and the hall of fame, public player cards and server config pages now have their own documentation pages.
- **Finished roadmap items show as released**: an item closed as done on GitHub now always shows as **Released** on the roadmap page, even if its old **Planned** or **Testing** label was left on it.
- **Player bank go-live record**: the bank go-live checklist now records when the bank opened on the live server, and stays as the checklist for any new server.

## Patch Notes v2.0.43

### New Features

- **Edit the community rules on the dashboard**: administrators get a new **Rule book** page under Admin. It holds the introduction, every numbered section and rule, the enforcement steps, the offences that go straight to a permanent ban and the closing words, and starts from the rules the Discord bot posts today. Saving shows what changes in rule-number terms (such as **Changed rule 3.2** or **Added rule 8.6**), asks for confirmation before any rule would get a new number, needs the admin step-up and is written to the audit log. The Discord bot rebuilds its rules post from every saved version, usually within 15 seconds. Needs Discord bot 2.0.32.
- **Rule book history**: every save keeps a version with who saved it, when and which rules changed. The newest 30 are listed on the page, and any of them can be loaded back into the editor.
- **Rule change notices**: tick **Post a change notice in the Discord rules channel** and write what members should know. The bot posts the notice once under the rules, with the changed rule numbers, and removes the previous notice.
- **Link buttons on bot announcements**: the **Announcements** tab of the **Discord bot** page has a new **Link buttons** section. Add up to five buttons, each with its own text and an `https://` link, and the bot posts them as clickable buttons in one row under the announcement, so a post no longer needs a raw link pasted into its text. Announcements without buttons look as before. Needs Discord bot 2.0.32; an older bot posts the announcement without the buttons.
- **Translate button on bot announcements**: announcements sent from the **Announcements** tab now end with a **Translate** button. Any member who presses it gets a private copy of the announcement in their own Discord language, translated by the Discord bot's AI model, and each language is translated once however many members press it. Untick **Add a Translate button** on the form to leave it off. Its label takes 33 of the message's 3,500 characters while it is on. Needs Discord bot 2.0.32.
- **Last advent door reminder**: on December 24 the Discord bot sends everyone who opened at least one advent door a short DM that the last door opens at midnight Eastern time. Don't want it? Untick **Send me a Discord DM on December 24 before the last door opens** under the calendar. Needs Discord bot 2.0.32.
- **Set weekly race prizes on the admin page**: **Admin > Prizes** now has a **Prize amounts** section for the Solaris, dungeon runs, PvP kills and playtime races. Enter up to ten whole amounts per race, first place first; a race you leave unticked keeps its server setting. Changes apply from each race's next week, so the week in progress always pays what its page showed, and every save is kept in the audit log.
- **Holiday bonus week**: prizes are doubled for the race week between Christmas and New Year (December 28 to January 3 this year). Every race page shows a **Holiday bonus week** note, and the doubled prizes are paid the same way as any other week. Administrators can turn it off on **Admin > Prizes**.

- **Paused bot features on the Service status page**: when staff pause a Discord bot module, **Service status** lists it under **Paused bot features** with the time it was paused, so members know why the chatbot or the music request channel is quiet. It disappears as soon as the module is resumed.
- **Pause history on the Discord bot page**: the **Overview** tab of **Admin > Discord bot** has a new **Pause history** list with the last 50 pauses and resumes, who made each one and when, read from the audit log.

### Improvements

- **Bank and bounties in the weekly recap**: the dashboard now counts each week's completed bank deposits and withdrawals and paid bounties, and the Discord bot's weekly results post shows last week's totals and largest amounts, rounded and without names (bot 2.0.32). Only while the bank is switched on; counting starts with this version.
- **Ko-fi supporter badge on player cards**: members who supported the server on Ko-fi can tick **Ko-fi supporter badge** in their player card settings, and their public card shows a small **Ko-fi supporter** badge under the character name. It is off until they tick it, never shows an amount, and only counts public Ko-fi payments that named their Discord account in the last 400 days.
- **New Year's Eve fireworks**: at midnight on New Year's Eve, in your own time zone, short fireworks burst over the Portal banner for half a minute. Leave the Portal open before midnight or open it in the first ten minutes of the new year to see them. They never show when your device asks for less motion, and they are off when the holiday look is turned off.
- **Download database rows as CSV**: on **Owner > Database**, a **Download CSV** button saves the open Redis value or the page of PostgreSQL rows on screen as a CSV file. It asks for the same confirmation as viewing, hidden values stay hidden in the file, and each download is written to the audit log.
- **Terms and Privacy links on the sign-in page**: the sign-in page now shows short **Terms of Service** and **Privacy Policy** links right under the Discord button, in your language. They open in the same tab.
- **The bot API contract is checked on every pull request**: a new Bot API Contract workflow runs the dashboard's bot API contract test and the Discord bot's own contract test against the shared examples in `tests/fixtures/bot-api/` on every pull request and on pushes to `main`. The bot is tested at its `main` branch, or at the head of an open bot pull request that carries the same examples, so a change to a bot route's request or answer that the bot cannot handle now fails in the dashboard as well as in the bot. Both tests finish in about a minute, and the check stays outside the required merge gate so a change waiting in the bot repository never blocks unrelated pull requests.

- **Player bank go-live checklist**: a new go-live checklist (`docs/deployment/bank-go-live.md`) lists the test-server checks for the bank, trades, guild bank, Discord `/bank`, bounties and rewards, the steps to switch the bank on, how to close it again, and a ready-to-send opening announcement. The bank stays closed until the owner sets `BANK_ENABLED=true`.
- **December layout check-up**: a new browser check opens every member page at phone (390px), laptop (1280px) and ultrawide (3440px) widths and fails when any of them scrolls sideways. All 50 pages fit at every width in this release.

- **Merged release branches clean themselves up**: a new Branch Cleanup workflow deletes a `release/<version>` or `sync/bot-changelog-<version>` branch right after its pull request is merged into `main`, and sweeps any left behind once a week. It only removes branches whose pull request was merged and that gained no commits since, and never a branch an open pull request still uses.

### Upgrade Notes

- Nothing changes in Discord until an administrator saves the rule book for the first time; until then the bot keeps posting its built-in rules. An older bot keeps its built-in rules too. No new settings on either side.

## Patch Notes v2.0.42

### New Features

- **Roadmap plans by month**: roadmap items can now carry a planned month, shown on each card (such as **Jan 2027**). A new **Target month** filter shows one month or a whole quarter, and planned items are listed in month order, so the Q1 2027 plan reads January first. A planned month is a plan, not a promise.
- **Roadmap page redesign**: the roadmap is built for a year of plans now. Tiles at the top show each quarter (and work released before quarter planning) with its item count and a progress bar; click one to open that quarter, grouped by month. Every quarter is a collapsible section that shows its first items with **Show more**, so the page no longer turns into one long wall of cards. A compact **List** view is the default, with a **Cards** view one click away. New filters for app, area and type join status (now quick buttons with counts), priority and target month, sorting by plan order, most votes or recently updated, and a **Clear filters** button. The filters are kept in the page link, so **Copy link to this view** shares exactly what you see. Larger, higher-contrast text and a phone layout that no longer squeezes three columns. Follow and vote work as before.
- **Bigger roadmaps**: the roadmap now reads up to 500 items per repository instead of the 100 most recently updated, so older items no longer drop off a long plan.

## Patch Notes v2.0.40

### New Features

- **Run the Discord bot from the portal**: administrators get a new **Discord bot** page under Admin. It shows whether the bot is online, its version, its Discord connection, database, game chat bridge, music player and memory, and has a switch for each module (chatbot, ticket helper, community XP, suggestion assistant, music request channel and honeypot). Pausing a module stops it within 15 seconds without a restart, keeps its settings and data, and is kept by the bot even if the dashboard goes down. Every change needs the admin step-up and is written to the audit log.
- **Panels, announcements and channel settings for the Discord bot**: the **Discord bot** page now has **Panels**, **Announcements** and **Settings** tabs. Refresh any of the bot's panels (or all of them) when one is out of date or was deleted, write an announcement and pick the channel and an optional role to ping, and pick where the bot posts and which roles it uses from lists of your server's channels and roles instead of copying ids. The bot picks up each job within 15 seconds, runs it once, and the **Recent jobs** list shows how it went. Channel and role picks apply the next time the bot starts; the page says when a restart is needed, and owners get a **Restart the bot** button. **Default** goes back to the value in the bot's own settings. Staff roles stay in the bot's settings only, and a role setting can never point at a role with moderation or admin permissions. Needs Discord bot 2.0.31.
- **Dashboard events show up in Discord's Events tab**: publishing a community event that has a start time now also adds it to the Discord server's **Events** tab, with its summary, prizes and a link to sign up on the dashboard, so members can press **Interested** and get Discord's own reminder. Editing the event updates it there, and unpublishing, cancelling, completing or deleting it takes it off. Discord starts and ends it at the scheduled times.
- **Thank Ko-fi supporters in Discord**: the dashboard now receives Ko-fi's payment webhook. Every tip, membership, commission or shop order on Ko-fi is passed to the Discord bot, which thanks the supporter in a channel within about a minute, with their name and message when they made the payment public. Private payments are thanked anonymously, and the supporter's email and address are never stored.
- **Terms of Service and Privacy Policy**: two new public pages, **Terms of Service** at `/terms` and **Privacy Policy** at `/privacy-policy`, cover both the dashboard and the Discord bot. They explain the rules for using Arrakis Control, what the dashboard and bot store and why, who else receives data, how long it is kept, and the controls you have (Personal data export and erase, the Privacy center, Sign out everywhere and the bot's `/chat optout`). Questions go to support@crimson-skies.org or a Discord support ticket, and the terms are governed by West Virginia law. Both open without signing in, so the bot's Discord app listing can link them, and every page footer now links to them.
- **Browse the databases from the Owner tab**: owners get a new **Database** page under Owner with two read-only tabs. **Redis** lists the dashboard's keys by pattern and shows each key's type, expiry and value. **PostgreSQL** lists the Discord bot's tables and pages through their rows, sorted by any column and filtered by text; the bot reads its own database and sends the answer back within a few seconds, so the dashboard never connects to PostgreSQL. Passwords, tokens, sessions and other secrets stay hidden, opening a value or a page of rows asks you to confirm it is you, and every look is written to the audit log.

### Improvements

- **Live chat's connection badge matches the rest of the dashboard**: the badge beside the channel name on **Live Chat** is now the same rounded pill the Portal uses for live readings, green with a glowing round dot while connected and yellow while connecting, reconnecting or offline. While connected it also shows how long ago the channel's last message arrived, such as **Live · 3 minutes ago**.

### Fixes

- **The Ko-fi button no longer hides the bottom of the sidebar**: the floating **Support me** button sat on top of the last sidebar links, such as **Owner** for staff. The sidebar now keeps the bottom corner free, so you can always scroll its last link above the button, and on pages without the sidebar the footer leaves the same room.

### Upgrade Notes

- The Events tab needs the Discord bot to have the **Create Events** (or **Manage Events**) server permission. Without it events are still announced as before, and the dashboard logs a warning and retries every five minutes. It uses the existing `DISCORD_BOT_TOKEN` and `DISCORD_GUILD_ID`; no new setting.
- The PostgreSQL tab of the database viewer needs bot 2.0.31 or newer with PostgreSQL, `DASHBOARD_URL` and `DASHBOARD_API_TOKEN`; no new setting on either side. The Redis tab works on its own.
- The module switches need bot 2.0.31 or newer. An older bot keeps running every module and the page says it does not read the switches yet.
- New setting `KOFI_VERIFICATION_TOKEN` (empty turns the webhook off). On Ko-fi open **More > API > Webhooks**, set the Webhook URL to `https://<your dashboard>/api/v2/support/kofi`, and copy the verification token into this setting. The bot posts the thank-yous from bot 2.0.31 on (`DONATION_ANNOUNCE_CHANNEL_ID`). Re-import the 2.0.40 egg on Pterodactyl to see the setting in the Startup tab. See `docs/features/kofi-donations.md`.
- To show the links on the bot's Discord app listing, open the Discord Developer Portal, pick the bot's application, and under **General Information** set **Terms of Service URL** to `<APP_URL>/terms` and **Privacy Policy URL** to `<APP_URL>/privacy-policy`.

## Patch Notes v2.0.39

### New Features

- **Support the community on Ko-fi**: a floating **Support me** button now sits in the bottom corner of every page. It opens a small Ko-fi panel where you can leave a tip without leaving the dashboard. It never appears inside the poker Activity in Discord.
- **Import a base from Discord**: the bot's new **Import Base** panel sends a base download or base backup straight to your linked character, the same way the **Base Backups** page does. The dashboard converts it with the same learned pieces and rules, storage comes back empty, and the website and Discord share your three imports per day.

### Upgrade Notes

- New setting `KOFI_WIDGET` (default `realxkenny`): the Ko-fi page the button opens, or `off` to remove it. While it is on, the site's security policy also allows Ko-fi's script, images and donation panel (`storage.ko-fi.com`, `ko-fi.com`); with `off` they are not allowed at all. Re-import the 2.0.39 egg on Pterodactyl to see the setting in the Startup tab; without it the default applies.

## Patch Notes v2.0.38

### Improvements

- **The base backup converter downloads every base**: automatic learning used to export only three bases every 30 minutes, so on a busy server most bases were never read. It now downloads every base on the server and learns its pieces, carrying on every couple of minutes until none are left, and downloads every base again 6 hours after it last read it, so changed bases and game updates are picked up. A base you just placed is noticed within a few minutes instead of waiting for the next run. Each base is learned as soon as its download arrives, so a long run never loses what it already learned.

### Fixes

- **Converting a base no longer says to "try again later" for pieces it already learned**: when a base download had pieces the converter had not loaded yet, it went to read your base from the server, but only tried the conversion again if that read taught it something new. If your base had been read moments earlier, by an earlier try or by the schedule, it skipped the read and refused the conversion even though it already knew every piece. It now always tries again with the latest learned pieces. When pieces really are missing, the message says whether it read your base and the pieces are not in it (the download is from another base, or the base changed since) or could not read your base right now.

## Patch Notes v2.0.37

### Improvements

- **Snow piles up at the bottom of the screen**: the Christmas snow now falls more lightly and slowly builds a soft snowbank along the bottom edge of the page, from a dusting to a full bank over about two and a half minutes. The bank stays as you move between pages, never takes a click, and is left out with reduced motion and in print, like the snow itself.
- **A real bank icon**: **Bank** in the menu, the command palette and the page title bar now shows a bank building with columns instead of the house icon it shared with Bases.
- **Character avatar marked "Coming soon"**: the silhouette on the **Character** page now carries a **Coming soon** tag, since the 3D model of your character is still on its way.
- **Bot release notes appear without a dashboard update**: when a new bot version is released, its notes now show on the **Changelog** page, and the bot announces them in Discord, within about five minutes of being added to the dashboard repository, instead of waiting for the next dashboard release. From bot 2.0.29 the notes are added automatically once the dashboard's checks pass. The dashboard reads only the bot notes file from GitHub, never shows an older copy than the one it shipped with, and falls back to its own copy when GitHub is slow or unreachable.

### Upgrade Notes

- New setting `BOT_CHANGELOG_LIVE` (default `true`). Set it to `false` to show only the bot notes bundled with each dashboard release. The dashboard reads the public file `docs/changelog/bot.md` from this repository's `main` on api.github.com at most every five minutes, using `ROADMAP_GITHUB_TOKEN` when it is set. Re-import the 2.0.37 egg on Pterodactyl to see the setting in the Startup tab; without it the default applies.

## Patch Notes v2.0.36

### New Features

- **Falling snow for Christmas**: gentle snow now falls across every page of the dashboard while the Christmas lights are up (December 1 to 30, Eastern Time), in two layers that drift slightly as they fall. It never gets in the way: you can click through it, it sits under menus and pop-ups, and it stops with the lights on December 31 when the New Year look takes over. There is no snow if your device is set to reduce motion, and none when you print a page.
- **Sandworm trails on the live map**: each sandworm now leaves a trail of where it has been over the last five minutes, fading with age, so you can see which way it is heading. A worm that dives keeps a dashed trail until it fades. Click a worm to see its current speed and how far it has been tracked. The trail builds from the moment you open the map, and stays if you leave the map and come back in the same tab.
- **Sandworms glide instead of teleporting**: worms now move smoothly across the map between updates instead of jumping every two seconds. With reduced motion turned on, they still move in steps.
- **Spice by sector on the Deep Desert map**: the Deep Desert live map has a new **Spice by sector** list next to the layers. It shows every sector with active spice fields right now and how many Large, Medium and Small fields each has, richest sector first, and updates with the map. Field positions come from the Console's decoded field ids and are not always exact, so the list goes by sector. The bot can ping a role when a new Large field blooms (bot 2.0.28, `SPICE_ALERT_ROLE_ID`); it reads the new `GET /api/v1/bot/spice` feed (active field ids, sectors and sizes only, from the same 30-second world reading as the portal).
- **Pages update on their own**: the PvP, Playtime, Processed Ice, Top base builders and Hall of fame leaderboards, Bases, Vehicles, Character, Storage, Landsraad history and Expeditions now re-read their data every minute while you have them open, and the Community calendar and Community events every two minutes, the way the Portal already did. New numbers appear without reloading the page, and what you were typing or had open stays as it was. A tab in the background makes no requests and catches up as soon as you come back to it.
- **Player bank**: a new **Bank** page under **Assets** where you can store Solaris and items from your character and take them back whenever you like. Deposit Solaris or items from your backpack (part of a stack or a whole stack), and withdraw them later; gear keeps its grade, wear and augments. Your character must be logged out while you use it, because the game would otherwise overwrite the change, and withdrawn items appear the next time you join. Every move is checked against the game server, never sent twice, and anything the game does not confirm waits for an administrator on **Solaris transfers** instead of being guessed. The bank is off until an administrator turns it on.
- **Upkeep DMs for Discord-only players**: players no longer need to open the dashboard to get a DM when a base's water or generator fuel runs low. The bot's `/base alerts:Turn on` signs them up (after checking their character is linked), and every upkeep DM has a **Turn off upkeep DMs** button. Players who turn them on in Discord stay signed up without visiting the dashboard; turning DMs off on the Upkeep page or in Discord stops them everywhere, and unlinking the character ends the sign-up. Shields are not covered, because the game server reports no shield readings. Needs bot 2.0.28.
- **Bank in Discord**: the bot's `/bank balance` shows your stored Solaris, items and recent transfers, and `/bank withdraw` moves Solaris or an item to your character while you are logged out, with the same checks as the Bank page. Needs bot 2.0.28.
- **Player reports from Discord**: members can report cheaters and griefers to staff in Discord (bot 2.0.28), from the ticket panel or by right-clicking a member. Staff review the report there with the reported character's recorded PvP, and the verdict they record (action taken, warning, no rule broken, not enough evidence or duplicate) lands in the audit log as **Player report**. When the report named a Discord member, it also shows on that member's history on the Members page with the outcome, the staff note and who reviewed it. Recording a verdict never punishes anyone; bans and timeouts are still their own actions.
- **Trade with other players**: the **Bank** page has a new **Trade with another player** panel. Pick Solaris and items from your bank and create a trade, then share its one-time code with the other player. They enter the code, see exactly what you offer and choose what they give back, and the trade completes only when you accept their side. Everything offered is held in each bank until the trade completes, is cancelled or expires after 24 hours, so it can't be withdrawn or offered twice, and either of you can back out until you accept. Trades move things between the two banks without touching the game, so nobody has to log out, and nothing can be sent twice or lost halfway. Trades follow the bank's switch.
- **Weekly PvP and playtime races**: the PvP and Playtime leaderboards have a new **This week** tab, so everyone has a fresh shot every Monday (00:00 UTC). The PvP race counts the players you kill this week and the playtime race counts the time you play this week, from the same numbers as the all-time boards. Most kills or most time wins, and on equal scores whoever got there first ranks higher. Last week's winners are shown with their prize. Prizes are Solaris paid into the winner's **player bank**: press **Collect prize** on the tab, even while you're in the game, and withdraw them from the Bank page whenever you like. The Discord bot shows both races too (with bot 2.0.28 or later).
- **Guild bank**: a new **Bank** tab under **My Guild** gives every guild a shared vault for Solaris and items. Any member can move Solaris or items from their own bank into it, and the guild's Leader and Officers can take from it into their own bank. Members ask for what they need with a request, and a Leader or Officer approves it (it lands in the member's bank right away) or denies it with a reason. Every deposit, withdrawal and approved request is kept in a log that names who moved what, when, and why, so the whole guild can see where the vault went. Gear keeps its grade, wear and augments in the guild bank too. A guild can't be disbanded while its bank still holds anything. It opens and closes with the player bank.
- **Daily login streaks**: the Playtime leaderboard has a new **Daily streak** tab. Log in on several days in a row (a day runs from the 4:00 AM Eastern reboot to the next) and each day of your streak pays Solaris into your player bank: 5,000 on day 1, rising to 30,000 on day 6, then 50,000 every day from day 7 while the streak lasts. A few minutes in the game is enough; miss a whole day and the streak starts over. Press **Collect rewards** to move everything waiting into your bank, even while you are in the game. The tab also lists the longest streaks running.
- **Event attendance rewards**: community events can now pay everyone who shows up. Administrators set a **Solaris per attendee** amount on an event, tick who attended on the new **Admin → Events** page (or run the bot's `/server event-attendance` while everyone is in the event voice channel, which ticks every signed-up member in the channel), and press **Pay attendees** once the event has started. Each attendee's reward goes straight into their player bank, never twice, and they get a Discord DM saying so. Only members who signed up can be marked, the amount is locked at the first payout so every attendee of an event gets the same, and the event page and its Discord post show the reward. Needs the player bank switched on; the voice roll call needs bot 2.0.28.
- **Create and edit events from the dashboard**: the new **Admin → Events** page lets administrators create, edit, publish, unpublish and delete community events again (title, descriptions, prizes, schedule, status and visibility), with the usual two-step check before each change. Publishing updates the event's Discord post as before. An event whose attendance rewards were paid cannot be deleted, so the record stays.
- **Bounty board**: the PvP leaderboard has a new **Bounties** tab. Put Solaris on another player's head: the Solaris are held in your player bank until somebody kills them in PvP, and the killer collects the bounty into their own bank with **Collect bounty** (or `/bounty collect` in Discord). Bounties nobody collects within 7 days go back to your bank, and you can take one down until a kill is recorded. To stop farming, you can't collect your own bounty, nobody in the target's guild can collect one on them, and each hunter collects one kill of the same player per day. Posters get a Discord DM when their bounty is collected or runs out. Needs the player bank switched on; the Discord commands need bot 2.0.28.
- **Achievements with bank rewards**: a new **Achievements** page under **Personal** shows your milestones and pays Solaris into your player bank for each one, once. Game milestones are your first PvP kill and 10, 100 and 1,000 kills, and 10, 100, 500 and 1,000 hours played, counted from the same numbers as the PvP and Playtime leaderboards; press **Collect reward**, even while you're in the game. The Discord bot's community achievements (King of Spam, Voice of the Sietch, Path of the Kwisatz) now pay into the same bank the moment the bot unlocks them, and the bot's announcement says so (bot 2.0.28). Rewards are set per tier with the new **Achievement Rewards** setting (`ACHIEVEMENT_TIER_REWARDS`, default 10,000 / 50,000 / 250,000 / 1,000,000 Solaris) and need the player bank switched on; until then, rewards wait on the page.
- **Market price history in Discord**: the bot's new `/market history` shows how an item's lowest asking price has moved over the last five days: the current price, the low, high and change, and a small hourly chart, with a link to plan it on the dashboard. Add a grade to look at one grade only. Needs bot 2.0.28.
- **Guild wars scoreboard**: the PvP leaderboard has a new **Guild wars** tab with weekly guild-vs-guild standings. Every PvP kill and death a member gets this week counts for their guild: guilds are ranked by kills (fewer deaths break ties), with K/D, how many members fought and each guild's top fighter. A **Rivalries** list shows which guilds have been fighting each other and the score each way. A new week starts every Monday 00:00 UTC and last week's top three guilds stay on the tab. The bot shows the standings under `/leaderboard pvp` and posts the weekly results (bot 2.0.28).

### Improvements

- **Price charts fill in by themselves**: the dashboard now reads the whole market every 10 minutes in the background and records each item's lowest asking price, so price charts and trends on the Market and Market planner cover every listed item, not just the ones someone happened to open. It only reads prices and never buys or lists anything.
- **Tuesday reboot wipe countdown**: the Deep Desert wipes twice a week, so the Portal's **Field conditions** card now also counts down to the Tuesday 4:00 AM Eastern server reboot, which wipes it a second time, beside the weekly Deep Desert wipe.
- **Reboot countdown on the map**: the live map's stat row now shows a ticking countdown to the next daily 4:00 AM Eastern server reboot, on both Hagga Basin and the Deep Desert. On the Tuesday reboot it says the reboot also wipes the Deep Desert. The bot can ping a role before each reboot too (bot 2.0.28).
- **Sound settings**: the sound panel is wider and easier to read. Switches show clearly when they're on or off, sliders fill as you turn them up, the volume mixer and dealer settings sit in two columns, and the dealer voice picker matches the rest of the dashboard.
- **Who's winning the Landsraad**: the Landsraad card shows a banner naming the house that has won the most houses this term, and by how many. It changes hands by itself when the other house takes the lead, and says when the houses are tied.
- **Save current settings as activity** now sits in the **Your portal** row with the other layout buttons, instead of on its own above it.
- **Vehicles**: vehicle pictures are larger on a lit stage, cards fill the whole row with no empty slot after an odd number of vehicles, fuel shows as a percentage with the tank amount beside it, a vehicle on its default name no longer repeats it underneath, and the owner sits beside **Plan a task**. The page header sums up the fleet: vehicles, average condition and how many are low on fuel.
- **Command palette**: the Ctrl+K palette opens near the top of the screen with one large search field, and groups destinations under their menu section (Assets, World, Community and so on) with an icon, a one-line description and the sub-menu they live in. Navigation and Asset lookup sit in a small switch beside the title, and the keys to move, open and close are shown at the bottom instead of a paragraph of help.
- **Notifications and account menus**: every row now starts with the same icon tile and lines up the same way, **Character profile** gains a description like the other rows, the account menu shows who is signed in at the top, and **Sign out** matches the rows above it.
- **Appearance studio**: themes show as cards with a full colour strip, five to a row on wide screens, the library and custom colours switch is a segmented control, the applied theme is marked with a tick, and panels have the softer rounded corners used across the dashboard.
- **Server config**: each settings group is its own card, and the cards fill the page in two columns (three on ultrawide screens). Each setting's value sits right beside its name, changed settings are highlighted with their default shown underneath, and the search bar shows how many settings are listed and how many differ from the default.
- **New sign-in scene**: the sign-in page has a new backdrop, an original desert dusk with two moons, rock spires against the setting sun and an ornithopter in the glow, drawn for Arrakis Control. It fills ultrawide screens and keeps the moons in view on phones.
- **Shared bot API examples are checked every day**: the Updater Sync workflow now also compares the bot API contract examples in `tests/fixtures/bot-api/` file by file with the bot repository's copy, alongside the shared updater. It runs daily, on pushes to `main` that change either folder and on pull requests that touch them, and fails when the copies differ, so the dashboard and the bot can no longer each pass their contract tests against a different contract. A pull request passes while an open bot pull request carries the identical copy. `npm run updater:sync:check` runs the same check locally (add `-- <bot-checkout>` to compare with a checkout).
- **Out-of-date data flashes yellow**: when a leaderboard is showing an older reading while a newer one is fetched, its status pill now turns yellow and flashes (**Refreshing**, **Refresh delayed** or **Cached**) instead of sitting quietly in grey, so old numbers can't pass for current ones. It goes back to a steady green **Current** as soon as the new reading arrives. With reduced motion turned on the pill stays yellow but doesn't flash. The PvP, Playtime, Processed Ice and Top base builders boards now show **Refreshing** too, instead of **Current**, while their reading is out of date.
- **Ages in hours and days**: "Updated 768 minutes ago" now reads "Updated 12 hours 48 minutes ago".
- **Dungeon records check back sooner**: while a newer dungeon reading is on its way, the page checks every minute instead of every five, so new records appear soon after they land.

### Fixes

- **Show all stays at the bottom**: on the Character page, opening **Show all** under Customizations now shows the whole list as one, with **Show less** underneath, instead of putting the button between the first dozen and the rest.
- **No sector note on Hagga Basin**: the Portal's **Field conditions** card no longer says "Sector coordinates were not reported" for Hagga Basin, which has no sectors. The note still shows for the Deep Desert when its sectors are missing.
- **Discord names with a colon**: in live chat, a message relayed from Discord by someone whose display name contains a colon and a space (such as `Shai: Hulud`) showed only the part before the colon as the name and the rest at the start of the message. With bot 2.0.28 or later the whole name shows (`Shai:Hulud`), and the message is shown as written. Messages relayed by older bots still split at the first colon, because the line itself can't tell a name from a message.
- **Solaris leaderboard stuck on "A refresh is on the way"**: a full Solaris crawl reads three or more Console routes for every character, so on a busy server it could run far longer than its three-minute slot and the board could sit for hours saying a refresh was on the way. A crawl now stops after two minutes and saves what it has read; characters it did not reach keep their last balance until a later crawl reaches them (the order is shuffled each time, so everyone is reached within a few crawls). Characters who are in the game are still re-read every 30 seconds. A refresh that has been pending much longer than usual now says **Refresh delayed** instead of promising one is on the way.
- **A refresh that never finishes is given up**: any shared reading (leaderboards, roadmap, Landsraad history and others) whose background refresh is still running after four times its time limit is abandoned, so the next request starts a fresh one instead of waiting on it forever.

### Upgrade Notes

- `LOGIN_STREAK_REWARDS` is new (Pterodactyl: **Login Streak Rewards**), default `5000,10000,15000,20000,25000,30000,50000`. Rewards need `BANK_ENABLED=true` to be collected; empty turns them off.
- **Weekly PvP and playtime prizes are off by default**: set `PVP_WEEKLY_PRIZES` and `PLAYTIME_WEEKLY_PRIZES` (Pterodactyl: **Weekly PvP Prizes**, **Weekly Playtime Prizes**), for example `500000,250000,100000`, to pay prizes. They are credited to the player bank, so winners can only collect them while `BANK_ENABLED=true`. The first reading after the update only sets each character's starting point, so nothing from before the update counts. See `docs/features/weekly-races.md`.
- **Player bank is off by default**: set `BANK_ENABLED=true` (Pterodactyl: **Player Bank Enabled**) to open it, after trying it on a test server. Read `docs/features/bank.md` first. Gear whose inventory row does not report its augments cannot be deposited.

## Patch Notes v2.0.35

### Improvements

- **The address bar shows only the site name**: every dashboard page now shows just the site's address (`/`) in your browser's address bar, instead of the page's own address such as `/vehicles` or `/guild?tab=operations`. Refreshing reopens the page you were on, and the browser's Back and Forward buttons still step through the pages you visited. Old links and bookmarks to a page still open that page. Because the page's own address is no longer shown, you can't copy it from the address bar to share; share buttons on the page (such as player cards and rescue cards) still give a full link.
- **A tidier Character page**: the panels now share out evenly across two columns (three on ultrawide screens), so one column no longer runs far below the other. Customizations show the first dozen with **Show all** for the rest, and Journey labels are capitalised (**Story**, **Codex**).
- **Avatar stage**: the Character page has a portrait stage for your character, ready for a 3D model of your in-game character wearing your equipped clothing in a later update. Until then it shows a silhouette with your name, level and guild.
- **Cleaner stat grids**: stat blocks such as **Vitals & progression**, **Survival** and **Combat & activity** now sit in rounded trays edged like their card, without the lighter strip that looked like a stray shadow along their right side.
- **Progression, Personal tasks and Activity views**: the Progression briefing's three cards share a row on wide screens, the task filters sit together in one tray, and the activity view editor puts the widget list beside the inbox and task filters. Menu choices such as **All**, **Open** and **Task** are capitalised.
- **Landsraad history**: each term's summary fills its row with no grey filler blocks, shows a progress bar for houses decided, and lists houses behind a clear **Houses** toggle. The decree pool shows full decree names with coloured status badges, gives decrees without a picture a scroll mark instead of an empty box, and stays in view while you scroll the terms.
- **Player assistance**: the volunteer and request cards line up, help requests use the full width, categories are capitalised (**Getting started**), and request states use the coloured badges (amber while open, green while in progress or resolved, red when cancelled).
- **Language picker**: the footer's language picker has a little more room and a plainer label.

### Fixes

- **Publishing a help request**: after publishing, the **Request help** form now clears, instead of keeping your text and showing an error message above the cards.
- **Navigation sounds**: since 2.0.34 the sound settings' click listener could stop on dashboard navigation links, so the navigation sound did not play.

### Upgrade Notes

- Hopefully the last push for tonight ❤️

## Patch Notes v2.0.34

### Improvements

- **Navigation stays in the dashboard**: the sidebar, top bar, menus, section tabs (such as the guild and Portal tabs) and command palette results no longer offer the browser's **Open link in new tab** option, and middle-clicking or dragging them does nothing. Click or press Enter to move between pages as before. Links inside pages, such as the Discord invite or the roadmap's GitHub links, are still ordinary links.
- **Bot 2.0.27 on the Bot releases page**: the dashboard's copy of the bot's release notes now includes bot 2.0.27, so its notes show on **Bot releases** and in the bot's release announcement.

## Patch Notes v2.0.33

### Improvements

- **Live and online dots flash green**: the dot on the Portal's **Live** marker, the **Online** badge on your character card, the live map's **Online** player pill and every other green status badge (such as **Paid**, **Ready** or **All clear**) now pulse softly so you can tell at a glance they are current. Red and amber badges stay still, and nothing moves if your device asks for reduced motion.
- **Clearer empty and unavailable states**: when a leaderboard or list has nothing to show yet, or the game console cannot be reached, the message now sits centred in its card under a small marker (red when something is unavailable), instead of a single line of text in an otherwise empty box. This covers the Solaris, PvP, Playtime, Processed Ice, Base builders and Hall of fame boards and other lists that use the same message.
- **The Portal is the home address**: the Portal now opens at the site's root (`/`) instead of `/portal`. Old `/portal` links, bookmarks and Discord posts still work and land on the root. Signed-out visitors are asked to sign in and come back to the Portal, and signing in without a page to return to now opens the Portal directly instead of passing through the old address.
- **Links stay in the same tab**: links in the dashboard, including the Discord invite, calendar links, player card links and the roadmap's GitHub links, now open in the same tab instead of a new one.
- **A tidier Service status page**: each service sits in its own card, and days with no checks are short, faint stubs, so the days that were actually recorded stand out. Empty game history and calendar views use the same centred empty state as the leaderboards.
- **More pages fill in as they load**: **My guild**, **Community events**, **Progression** and the **Solaris Exchange** show their title straight away with outlines where the content will go, then fill in as each reading arrives. On the Solaris Exchange the tables appear at once and your wallet and recent rounds load on their own.

### Fixes

- **A slow Console API no longer shows as Degraded**: some Console API queries normally take 5 to 6 seconds, which the **Service status** page counted as degraded and coloured amber. A successful answer now shows as **Operational** with its time beside it, and the check waits up to 20 seconds before calling the Console unreachable. Earlier days keep the colours they were recorded with.
- **The Live marker's dot is green again**: since 2.0.32 the dot on the Portal's **Live** marker showed grey instead of green.

## Patch Notes v2.0.32

### Improvements

- **Online and offline at a glance**: the Portal's character card shows your status as a badge, green when you are online and red when you are offline. The **Character** tile under **At a glance** colours its status the same way.

## Patch Notes v2.0.31

### Improvements

- **A simpler Field conditions panel**: the Portal's **Field conditions** panel no longer shows a separate **Last reading** time, since the **Live** marker already says how fresh the reading is. The **Deep Desert wipe in** countdown and its date now sit centred in their own box with a larger countdown.

## Patch Notes v2.0.30

### Improvements

- **Pages use the whole screen on wide and ultrawide monitors**: the top bar, section tabs and page content now span the full space beside the sidebar at every width, with the same side margins, instead of stopping short and leaving an empty band on the right.
- **The live map fills its frame on big screens**: the map frame takes the full width of the page and the map covers it edge to edge. On ultrawide screens the frame is capped to the height of the window so it no longer runs off the bottom; drag to see the rest. Full screen still shows the whole map.
- **A new Portal banner**: the band behind **Your world at a glance** is now a wide dusk desert scene drawn for it, so it stays sharp on 2560 and 3440 pixel screens instead of stretching the sign-in picture.
- **A tidier base upload form**: the labels and the file button on the base upload form use the same styles as the rest of the dashboard.
- **Bot 2.0.26 on the Bot releases page**: the dashboard's copy of the bot's release notes now includes bot 2.0.26, so its notes show on **Bot releases** and in the bot's release announcement.

## Patch Notes v2.0.29

### New Features

- **The bot can check its staff roles against the dashboard**: a new bot-only feed, `GET /api/v1/bot/staff-roles`, shares the Discord role IDs behind the owner, administrator and moderator tiers (never owner user IDs or dashboard grants). Bot 2.0.26 reads it at start and warns when one of its staff roles gives no dashboard access.

### Improvements

- **The Portal stays up to date while it is open**: once a minute, while the tab is visible, the Portal re-reads its panels (field conditions, character, Solari, exchange, holdings, fleet, server rhythm, the activity grid and the Landsraad) without a reload. A hidden tab makes no requests and catches up as soon as you come back. The readings come from the dashboard's existing 30-second caches, so an open Portal never asks the Console more often than before.
- **A clearer Field conditions panel**: a **Live** marker says how old the reading is (and turns to **stale** past three minutes), the Deep Desert wipe counts down by the second with its local date underneath, and the Coriolis storm is a four-step track that fills as the storm runs, with a ticking countdown to the next step. What each step means and what the storm wipes sit under **Stage details**. "Sector coordinates were not reported" is now a small note with a link to the map instead of a headline.
- **A fuller character card**: the Portal's character card shows your online state, level, time played, faction, guild rank, K/D ratio and dungeon runs, and points you to **Progression** when you have unspent skill points.
- **A new Arrakis look**: the sign-in page is now a full-screen Hagga Basin scene with the dashboard's name set large, a short line on what you can check, and the sign-in panel beside it (stacked on phones). Across the dashboard, panels are softly rounded and layered over a dusk desert canvas with a faint sand grain; buttons are sandstone with dark text and glow softly when you point at them, and form fields have a visible outline. The sidebar and top bar are calmer: plain rows, a sandstone pill on the page you are on, and section tabs in one segmented track. The Portal opens on a Hagga Basin band with the **At a glance** tiles resting on it. Small labels such as **Level**, **Faction** or **Peak** are now easier-to-read sentence case instead of tracked capitals, and the Portal's **Live** marker is green. While a page loads you now see outlines shaped like its cards instead of a blank space, and the Portal fills in card by card as each reading arrives instead of waiting for all of them. The **Character** page spreads its panels across both columns, and the live map fills its frame edge to edge on every map and screen size. Themes picked in the appearance studio still recolour everything.
- **One guide for staff roles across the bot and the dashboard**: **Administration › Staff roles** shows how the bot's six staff roles map to the dashboard's three tiers, with an example `.env` for both.
- **Tidier egg variables**: `PTERODACTYL_URL` must now start with `http://` or `https://` (the updater already refused anything else), `SERVER_HOSTNAME` is capped at 253 characters, and the **Discord Bot Token** description no longer suggests the panel hides it: anyone with Startup access to the server can read every variable.

### Fixes

- **Readable pages in light themes**: the season pages, the live map's sidebar, stats and status bar, and the Spice Wheel's red and zero numbers kept dark-theme colours, so some text was hard or impossible to read with a light theme. They now follow the theme or keep their own dark backdrop.
- **Secondary buttons look like buttons again**: buttons such as **Save availability** showed as plain text on some pages; they now share the framed secondary style.
- **Updating the egg no longer fails**: the rule for `AUTO_UPDATE_WINDOW_UTC` had a `|` inside its regular expression, which the panel splits into a broken rule, so importing the egg (and saving the server's startup variables) errored. The rule now accepts the same HH:MM-HH:MM windows without a `|`.

### Upgrade Notes

- To map your staff, add the bot's `OWNER_ROLE_ID` to `OWNER_DISCORD_ROLE_IDS`, its head administrator and administrator roles to `ADMINISTRATOR_DISCORD_ROLE_IDS`, and its senior moderator and moderator roles to `MODERATOR_DISCORD_ROLE_IDS`. Trial staff stay off the dashboard unless you add them. See `docs/administration/staff-roles.md`.

## Patch Notes v2.0.28

### New Features

- **Check the Console API key from the admin page**: **Administration › Base backup converter** has a new **Console API key** panel that lists the three permissions base backups need and a **Check the key** button. It asks the Console about each permission without exporting or importing anything, and shows which are granted, which are missing, and whether the Console is too old to have the route.

### Improvements

- **A tidier Portal home page**: the **Hagga Basin** / **Deep Desert** switch is a clear two-button control, and the **At a glance** cards sit in one even row on wide screens. The **Landsraad** bar shows one slot per house, so a term with no houses decided reads as empty slots, and **Quick actions** now has space above it with its three columns lined up.
- **A clearer Base upkeep page**: **Base Info › Base upkeep** has a fresh look. Each base's water chart now starts with its current level, usage trend and estimated alert time, has a time axis and a labelled alert line, and shows the time and level of a reading when you hover, tap or use the arrow keys. Unknown readings are a quiet band instead of rows of question marks, gaps are hatched, and a base with no usable reading says so instead of drawing an empty chart. The care inbox counts warnings by priority, and **Refresh readings** sits next to the Discord DM setting.

### Fixes

- **Refusals name the exact permission that is missing**: when the Console refuses a base list, a base export or an import with HTTP 403, the admin page and the log now name the missing permission (for example `HTTP 403 (missing bases:export-backup)`) and say how to set up the key. Members still only see that imports are not allowed yet.
- **An older Console is no longer reported as a missing permission**: a Console that does not know the base backup export route also answers 403. That answer now reads as “update the Console” instead of telling you to change the key.
- **Egg updates on Pterodactyl 2.0**: the updater no longer tries Pelican's egg import on a Pterodactyl 2.0 panel, which answered `405`. It now updates the egg through Pterodactyl 2.0's Admin API when `PTERODACTYL_CLIENT_KEY` belongs to a root administrator (or with `PTERODACTYL_ADMIN_USER` and `PTERODACTYL_ADMIN_PASSWORD`), and otherwise says once per release how to import the egg by hand.

### Upgrade Notes

- The key needs `bases:read` as well as `bases:export-backup` and `bases:import-backup`. A **Custom** list on **Bases** does not add `bases:read` by itself, so make sure it is still ticked (switching from Read+write keeps it ticked). **Read+write** alone is never enough. Then press **Check the key** on **Administration › Base backup converter** to confirm.

## Patch Notes v2.0.27

### Fixes

- **The base backup converter tells you why a base could not be learned**: automatic learning counted every base it tried as learned, even when the Console refused to export it, so **Administration › Base backup converter** could show “3 of 37 bases learned” with nothing new learned. Only bases that really reached the converter count now, and each base that could not be exported is listed by reason (the Console API key lacks permission, the base has no owner, the export took too long or was too big, the Console could not be reached). A failed base is tried again after 6 hours (a day if it has no owner) instead of blocking the others, and **Learn from live base** names the reason too.
- **Big bases can be learned from**: exports of big bases with full storage were cut off at 16 MiB and given only 1 minute. They may now be up to 256 MiB and take up to 5 minutes.
- **The admin page shows what the Console answered**: the reason list on **Administration › Base backup converter** now has **What the Console answered**, with the Console's own HTTP status, code and message for the newest failed exports (also written to the log), so a refusal can be traced even when the key already has the right permissions.

### Upgrade Notes

- The Console never lets a Read or Write level on **Bases** export or import base backups. In the Console under **Settings › API keys**, edit the dashboard's key, set **Bases** to **Custom** (it keeps what the key already has) and tick `bases:export-backup` and `bases:import-backup`. Learning starts over with the new count on the next run.

## Patch Notes v2.0.26

### Fixes

- **Resource nodes show on the Deep Desert map again**: on the Deep Desert live map, resource nodes and other markers were drawn behind the terrain, so they could not be seen or clicked. Markers now always sit above the terrain, the sector grid, PvP zones, hazard areas and region outlines on every live map, and an open marker popup stays above the markers around it.

## Patch Notes v2.0.25

### New Features

- **The base backup converter learns on its own**: nobody has to teach the converter new building pieces by hand any more. Every 30 minutes the dashboard exports a few bases from the Console, bases it has never learned from first and then the ones it learned from longest ago, and learns any new piece and placeable types and the current game version. When you convert a base with pieces it does not know yet, it learns them from your own base right away and tries again, and when the game was updated and the server refuses an import for the old version, it learns the new version from a live base and sends the import once more. **Administration › Base backup converter** shows how many bases it has learned from and the newest types it picked up; learning from one base by hand still works there.
- **Upload a real base backup and keep your storage boxes**: **Base backups** now also takes a base backup file (`…_base-backup_….json`), not only a base download. The base is rebuilt from the backup's pieces and positions, with storage boxes, cisterns and every other container placed again but empty, so no items are ever copied. Because a backup records them, the totem faces the right way and the land claim keeps its original centre. Only the layout is sent to the dashboard, so even a backup full of items uploads quickly.
- **Bigger bases**: base downloads and backups up to 64 MiB are accepted (was 8 MiB), and a base may have up to 50,000 building pieces and 10,000 placeables. A rebuilt backup bigger than the server's 32 MiB import limit can still be downloaded.

### Upgrade Notes

- `BASE_BACKUP_AUTO_LEARN_MINUTES` (default `30`, `0` turns the schedule off) sets how often the converter learns. Learning needs `bases:export-backup` on the Console API key, as learning by hand already did.

## Patch Notes v2.0.24

### New Features

- **Arrakeen and Harko Village look like the other live maps**: the Social Hub maps now use the same layout as Hagga Basin, the Deep Desert and Polar Sink. They open with the **Live map** title row, the **Auto-refresh** switch and **Refresh**, the **Map view** buttons for every map, and an **Overview** row with how many markers are visible, how many points of interest the hub has, the zoom and whether your character is in the hub. Beside the map, **Search map** finds vendors, trainers, places and contracts by name, and **Layers** lists your character and the hub's **Locations**, **Services and trainers** and **Contracts**, each with a count, its icon and a tick box (your choices are kept per map). Contracts start hidden so the hub stays readable; tick them in **Layers** to show them. Above the map there are **Zoom in**, **Zoom out** and **Fit map** buttons and the zoom slider, and you drag to pan and use the mouse wheel to zoom. Vendors, the Guild Bank, the CHOAM Exchange, the Imperial Consulate, Duncan's Dojo, the taxi and house representatives now use the RedBlink Console's own map icons, your character uses the same player icon as on the other maps, and hovering or clicking a marker opens the same popup as the live maps.
- **Lighter item pictures from the latest RedBlink Console**: every item picture (2,504 of them) was refreshed from RedBlink Console v1.4.76, which ships them as 256-colour pictures. They look the same, but the item pictures are now about 32 MB instead of 112 MB, so storage, market and character pages load their pictures faster and the dashboard download is about 80 MB smaller.
- **Moderator, administrator and owner backends**: staff now have three tiers, owner, administrator and moderator, and a higher tier has every tool of the ones below it. Staff see a new **Staff** section at the bottom of the sidebar (and in the phone menu) with **Moderation**, **Administration** and **Owner**, each with its pages as tabs. Access is still checked with Discord on every page and action, and anything that changes someone's access asks you to confirm it is you first (a recent sign-in or a code from your authenticator app). Every staff action is written to the audit log.
- **Moderation backend**: moderators get a dashboard with the members who are timed out or banned, recent staff activity and the two-step setup, next to Moderator cases and Marketplace moderation. The new **Members** page looks a member up by Discord user ID and shows their name in the server, staff tier, whether they have a dashboard account and their access. Moderators can keep private staff notes on a member, **time them out** of the dashboard for 1 hour up to 7 days with a reason, lift it again, or **sign them out everywhere**. A timeout signs the member out at once and keeps them from signing in until it ends; it never touches Discord or the game. Staff can only act on members below their own tier.
- **A fuller administration backend**: administrators get everything moderators have, plus **Site controls**: an announcement banner at the top of every page (information or warning, shown until removed or for 1 hour to 1 week) and **maintenance mode**, which shows members your message instead of the signed-in pages while staff keep working. A searchable **Audit log** page filters sign-ins, refusals and staff actions by event, member and outcome, and administrators can **ban** a member from the dashboard with no end date. Health, Solaris transfers, weekly prizes, the base backup converter and Redis backups are now tabs in the same section.
- **Owner backend**: owners get everything administrators have, plus a dashboard of who is staff and a security score, a **Staff** page to give or take dashboard moderator and administrator access for a member without a Discord role, and a **Security** page to require an authenticator app for every staff action, put the staff tools into an **emergency lockdown** (only owners keep access until it is unlocked), sign out all dashboard-granted staff, and download the audit log.
- **Staff dashboards**: the Moderation, Administration and Owner pages open on a full dashboard in the Console look. The **Moderator dashboard** shows open, unassigned and oldest cases, new cases this week, restricted members, hidden listings, the case queue oldest first, open cases by type, a 14-day chart of new cases and staff activity, and recent staff actions. The **Admin dashboard** adds players online now with today's and this week's peaks and a 24-hour chart, every service status check with its 30-day uptime, recent status changes, whether the bot is checking in, sign-ins and refusals per hour, the mix of audit events, dashboard memory, event-loop delay, upstream errors and background workers, Solaris in circulation with the richest characters, and how many transfers and weekly prizes are waiting for an administrator. The **Owner dashboard** adds a security score out of 100 with a checklist of what to fix, the staff roster (and whether each person is still in the Discord server), staff roles per tier, staff activity per day and per person, refused staff actions, and which optional features are switched on (never their values). Each dashboard ends with a launcher for every tool of your tier, and its sidebar tab is now called **Dashboard**. A source that is slow or unavailable shows a note instead of holding up the page.
- **Bot numbers on the staff dashboards**: with bot 2.0.24, the **Moderator dashboard** shows open and unclaimed Discord tickets, tickets per day and by category, the median time to close one, honeypot catches and staff applications waiting. The **Admin dashboard** shows Discord members and how many are online, archived messages per day, open tickets, suggestions, running giveaways, members with levels, pending reminders and private voice rooms. The bot sends only numbers, every 5 minutes, to the new bot API route `POST /api/v1/bot/stats` (the same `BOT_API_TOKEN` as its check-in). A panel says when the bot has not sent them yet or stopped.
- **Base care checks itself**: you no longer have to open **Base upkeep** to keep it current. The dashboard checks the water and generator runtime of every signed-in member's bases on its own about every 30 minutes, so the care inbox is ready the moment you open it (press **Refresh readings** for a reading right now), and the water history chart fills in between visits too. If a base's water or generator runtime drops to your alert level (10% water and 24 hours of generator time, or your own levels from **Base plans**), the Discord bot sends you one DM saying which base needs water or fuel and when the generator is expected to run out, plus one more if it becomes critical. Nothing repeats until the base has been refilled. Untick **Send me a Discord DM when water or generator runtime gets low** on the care inbox to turn the DMs off.
- **Market price alerts by Discord DM**: price alerts on the **Market planner** watchlist no longer wait for you to check listings. The dashboard checks the lowest asking price of every watched item about every 10 minutes, and when it drops to your low alert or rises to your high alert, the Discord bot sends you one DM with the item, the price and your alert. Each crossing sends one DM (the price has to come back inside your range before the next one) and the watch's cooldown still applies. Untick **Send me a Discord DM when a watched price crosses my alert** on the watchlist to turn them off.
- **Your bases in Discord with `/base`**: the bot's new `/base` command shows each of your bases' water, when the water is expected to run dry and when the generator fuel runs out, from the same readings as **Base upkeep**.
- **A tidier top bar**: on desktop, the bar above each page is now a Console panel of its own, with the same border, corners and fill as the page panel under it and a short amber accent on its top edge. It shows the page's sidebar icon in a tile, names the sidebar section and the page you are on (for example **World / Base Marketplace**) with that page's own one-line description, instead of the same line on every page, and the page panel below no longer repeats the section name. The holiday lights hang from the bar's bottom edge. The sound, colours, ⌘K, notifications and account buttons are now one row of matching buttons with the sidebar's border and violet hover glow. On the Portal, the Quick actions links are plain Console buttons instead of underlined links, the small labels use the same heading style as the rest of the page, and **Save current settings as activity** has room to breathe above the layout bar. The sidebar's background and border also run down the whole page on long pages.
- **New Year look**: after the Christmas lights come down, the dashboard puts up a New Year look by itself from December 31 to January 2 (Eastern Time): a gold garland with gold and champagne baubles along the top bar, silver, gold and violet confetti sparkles under it, a warm gold glow in the bar and a gold version tag in the sidebar. Like the lights, it is pure CSS and only twinkles when your device allows motion.
- **Server settings for the Discord bot**: the Discord bot's server info panel can now follow the server's real settings. A new bot feed, `GET /api/v1/bot/server-config` (bot token, 30 per minute), hands the bot the same reading as the **Server config** page: the server's settings and the `Game.ini` / `Engine.ini` lines players need, with passwords, tokens, addresses and ports removed. Nothing changes on the dashboard itself.
- **Community events in Discord and your calendar**: a published event's Discord post now has **Join**, **Leave** and **My status** buttons, so members can sign up right in Discord. A Join press takes the same seat as **Register for event** on the dashboard (the same 100 seats and waiting list), and the post shows how many are going and waiting, updating within a minute. The buttons go away once the event starts. The post and every event on **Community events** also have **Google Calendar** and **Apple / Outlook (.ics)** links, and **Community events** and **Community calendar** have a **Subscribe** row: add the calendar feed once in Google Calendar, Apple Calendar or Outlook and every published event shows up there and stays up to date. The feed lists only published events with a date, never who signed up. Members who signed up still get the bot's DM reminders before the start (`EVENT_REMINDER_MINUTES`), and the bot can now also ping them in a channel.
- **Find a member by name or character, with one history**: the **Members** page under Moderation now searches by Discord name, in-game character name or Discord user ID, and lists every match with their character and when the dashboard last saw them. Opening a member shows one history, newest first, that puts together Discord moderation (bans, unbans, kicks, timeouts and AutoMod blocks, sent by bot 2.0.24 whoever did them), dashboard staff actions on them, staff notes and when their account was made, with a filter per source. Moderators see the same entries they can already read in the audit log. Discord moderation reaches the dashboard through the new bot API route `POST /api/v1/bot/moderation-events` (the same `BOT_API_TOKEN` as the other bot routes) and is kept for a year, up to 100 entries per member.
- **Public player cards**: on **Privacy**, you can now turn on a public card for your linked character with your Solaris, PvP, playtime, Processed Ice and base builder ranks and your Hall of fame wins and podium places. You choose which parts it shows (Processed Ice and base builder start hidden), and you get a link that is hard to guess, which you can copy, swap for a new one (the old link stops working) or turn off at any time. Pasted in Discord or elsewhere, the link shows a preview picture of the card. The card never shows your Discord name, your bases or where you are, is hidden from search engines, and only shows figures the leaderboards have already read, so opening it never slows the game server down.
- **Bot DMs in your language**: the bot's reminder, upkeep and market alert DMs now use the language you picked on the dashboard, so they arrive in your language even though Discord doesn't tell the bot your language in a DM.
- **Last data instead of empty boxes**: when the game server is slow or does not answer, the Portal, Character, Storage, Base Info, Progression, Guild, Market and Fleet pages now keep showing the last data the dashboard saw, with **Showing the last data we saw · as of** and the time, instead of an empty "unavailable" box. Every page that still cannot load shows what went wrong with a **Retry** button that reloads just that page.
- **Easier on phones**: tab rows (Base Info, Leaderboards, Map view and the rest) now sit on one line you swipe sideways, with the open tab scrolled into view and a soft fade where more tabs are hidden. The phone menu now lists the pages first, with **Search** and **Themes** below them.
- **Market as a table with price trends**: the Market is now a proper table with each item's picture, name and grade, the lowest asking price, a 7-day price trend line with the change in percent, units and orders, and a **Plan** button. The dashboard records prices every 10 minutes, so trends fill in over the first days; until then a row says **Not enough readings yet**.
- **Portal opens with what matters**: the Portal now starts with an **At a glance** row: your character and level, your Solari, the base whose water or generator runs out first, a countdown to the next Coriolis storm and how many players are online now. Pinned goals, your widgets and Quick actions follow below.
- **Top-bar titles everywhere**: the **Actionable inbox**, **Landsraad history**, the casino games and every Moderation, Administration and Owner page now show their section, page name and one-line description in the top bar (for example **Moderation / Cases**) like the rest of the dashboard.
- **Shorter tool pages with pop-up forms**: on **Expeditions** (bookmarks, routes, journal and rescue cards) and the **Market planner** (watch an item, basket, projects and saved filters), the add forms now open in a pop-up from one button and close when you save, so the lists come first. **Storage**, **Privacy** and **Personal data** have shorter intros, and the Personal data explanation folds away. A **Plan** link from the Market still opens the watch form straight away.
- **Clear Deep Desert terrain notice**: while the Deep Desert's shaded terrain loads, the map now says **Loading Deep Desert terrain…**, and if your browser cannot draw it (no WebGL2) it says **Showing the flat map: terrain unavailable**, instead of silently showing the flat sand picture.

### Upgrade Notes

- To use the owner backend, set `OWNER_DISCORD_USER_IDS` to your Discord user ID (comma-separate several owners) and/or `OWNER_DISCORD_ROLE_IDS` to an owner role. `MODERATOR_DISCORD_ROLE_IDS` and `ADMINISTRATOR_DISCORD_ROLE_IDS` keep working as before; administrators now also have the moderator tools. Re-import the 2.0.24 egg on Pterodactyl to see the two new owner variables. Everything is off until you set at least one of these.
- `HOLIDAY_THEME` now picks between two looks: `auto` (the default) shows the Christmas lights from December 1 to December 30 and the New Year look from December 31 to January 2, Eastern Time. `christmas` or `new-year` force one look all year, `on` shows whichever is due (Christmas outside the season), and `off` turns both off. Re-import the 2.0.24 egg on Pterodactyl to pick the new values from the list.
- Event sign-ups in Discord need bot 2.0.24, `DISCORD_BOT_TOKEN` and `COMMUNITY_EVENTS_CHANNEL_ID` on the dashboard (the post is sent with the bot's token, so the bot answers its buttons) and `BOT_API_TOKEN` on the dashboard with the matching `DASHBOARD_API_TOKEN` on the bot. To also ping signed-up members in a channel before an event, set `EVENT_REMINDER_CHANNEL_ID` to that channel (re-import the 2.0.24 egg on Pterodactyl to see it). The calendar feed is at `https://<your dashboard>/api/v2/events/calendar.ics` and needs no sign-in.
- For Discord moderation in member histories, run bot 2.0.24 and give the bot the **View Audit Log** permission. Without it, member histories show dashboard actions and notes only.

## Patch Notes v2.0.23

### New Features

- **A new look that matches the RedBlink Console**: every page now uses the same calm, flat style as RedBlink's server Console. Cards and panels are flat with thin borders and small corners, page titles and section headings are cleaner, buttons are solid spice orange with light text, and the background has one soft warm glow in the top corner. Your chosen colours, custom colour themes and the holiday lights still apply.
- **Navigation in a sidebar**: on desktop screens (1280 pixels wide and up) the dashboard is laid out like the Console. A full-height sidebar on the left has the Arrakis Control name and version at the top, then every page as a bordered button under an uppercase heading for its category (Assets, World, Community, Leaderboards, Casino and Personal), with the page you are on highlighted. The bar above the page names the page you are on and keeps notifications and your account menu, and each page sits in one large panel. Phones and smaller screens keep the menu drawer.
- **Live map laid out like the Console's**: the Hagga Basin, Deep Desert and Polar Sink maps now open with the Console's **Live map** title row and an **Auto-refresh** switch (on by default; turn it off to keep the map still until you press **Refresh**). A **Map view** box has buttons to switch between the three maps, a **Partition** picker when realtime data has more than one instance, and an **Overview** row showing how many markers are visible, how many are inside the map, the zoom, whether realtime is on, the Deep Desert layout and the Coriolis countdown. Beside the map, a **Search map** box finds players, bases and vehicles by name or owner, and the **Layers** list groups layers into **Spice & Resources** and **World**, each with a count, its map icon, a tick box and a **+** to show its sub-types. Ticking a group's box shows or hides the whole group at once. Above the map there are **Zoom in**, **Zoom out** and **Fit map** buttons, a zoom slider, and a reminder that you drag to pan and use the mouse wheel to zoom. Your layer choices are kept per map.
- **Map markers and popups like the Console's**: every marker on the live maps now uses the Console's own icons and blips: the same spice field badges, resource and point-of-interest icons, vendor and house representative icons, player dots and LIVE tags for realtime markers. Hover a marker to preview its popup, or click it to keep the popup open. The popup shows the name and kind, a **Found here** list with each item's picture for places such as caves, shipwrecks and trading posts, the owner of bases and vehicles, the map and instance, the sector and the position, with a link to Holdings or Vehicles for your own bases and vehicles. Click the map or the **×** to close it.
- **Regions and hazard areas on Hagga Basin**: the **Regions** overlay now draws Hagga Basin's named regions (as it already did on Polar Sink) with the Console's dashed borders and labels, and the game's hazard areas (low and high radiation, drumsand and quicksand) are drawn as shaded areas you can switch on and off in **Layers**, in place of single hazard pins.
- **New Hagga Basin map picture**: Hagga Basin uses the newer, sharper map image that the RedBlink Console uses, with full detail when you zoom in.
- **One Live map entry and no Home page**: the sidebar has one **Live map** entry instead of five map links; use the **Map view** buttons on the map to switch between Hagga Basin, the Deep Desert, Polar Sink, Arrakeen and Harko Village. **Base Marketplace** and **Share a base** are also one sidebar entry now, with **Browse bases** and **Share a base** tabs at the top of the page. The Home page is gone: opening the dashboard asks you to sign in if you aren't already, then takes you straight to the Portal. The Arrakis Control name in the sidebar and top bar also leads to the Portal.
- **Our own Service status page**: the HetrixTools hosting report is gone. **Service status** now shows a live board that the dashboard checks itself once a minute: the game server, every map server, the game database, RabbitMQ, the game chat router, the Director, the server gateway, the Funcom server list, the Console API and the live map feed, plus the dashboard, Redis, the Discord bot, the bot's database, the Discord chat bridge and the music player. Each row says whether it is operational, degraded, down or not set up, with a short reason, and has a bar for each of the last 90 days (30 on a phone) and its uptime. A banner at the top sums it up, and a **Recent status changes** list shows when something went down or came back. The page refreshes itself every minute while it is open.
- **Dune Docker updates install themselves**: point the RedBlink Console's **Generic JSON** webhook (Updates: Game update available and Console update available) at the dashboard, and when the Console finds a new game build or a new Dune Docker release, the dashboard tells the Console to install it right away instead of waiting for someone to press Update. Every message must carry the Console's signature, old or repeated messages are ignored, and each version is installed once. A game update follows the Console's restart queue, so online players get its countdown when the queue is on.
- **Server config page**: a new **Server** section in the sidebar has a **Server config** page that shows how the server is set up, read live from the server every couple of minutes: server settings such as sandworms, storms, vehicles per player and mining multipliers, and gameplay settings such as durability, building and storage, each with its default and a **Changed** tag when the server differs. You can search the settings or show only the changed ones. Below them, **Your game files** shows the exact lines your own Game.ini and Engine.ini need, with a **Copy** button. Passwords, ports and other private values are never shown. Changelog, Roadmap and Service status moved into the same section.
- **A shorter sidebar with tabs**: related pages are now one sidebar entry, with the pages as tabs along the top: **Base Info** (Holdings, Base upkeep, Base Storage), **Fleet** (Vehicles, Expeditions), **Rankings** (every leaderboard), **Guilds**, **Chat & help**, **Events & seasons**, **News & status**, **Profile** and **Privacy**.
- **Deep Desert PvP zones**: a new **PvP zones** overlay on the Deep Desert shades the PvP rows (C to I) in light red and the PvE rows (A and B) in light green, with a label on each, and you can switch it off in **Layers**.
- **Sign-in page in the new look**: the sign-in page now matches the rest of the dashboard, with one centered panel over a dimmed Hagga Basin backdrop, Sign in and Sign up tabs, and the same fields and buttons as every other page.
- **Base backups from a base download**: a new **Base backups** tab under **Base Info** turns a base download (the `…_base_<number>.json` file from the Console's Download base) into a real base backup. Upload the file, see how many building pieces and placeables it has, then press **Send to my base backups** to add it to your linked character, or download the backup file. In game, open the base backup tool and place the base, the same way as a base you picked up, instead of using the Solido tool. Storage contents, container names, damage, water and fuel are not part of a base download, so the base comes back empty. Up to 3 imports per day. Administrators can teach the converter new piece types from any live base under **Administration → Base backup converter**, and should do it once after each game update.
- **Coriolis storm stages**: the portal's Field conditions panel now counts down to the Deep Desert wipe and shows the storm's stages (a 6-hour Communinet warning, about 9 hours of build-up, about an hour at its peak, then the wipe and reset) with each time in your own time zone and the current stage marked, plus what the storm wipes and what stays safe. The live map's Coriolis tile names the current stage, and the expedition departure check now counts the storm's build-up and asks you to leave at least 1–2 hours before the wipe. The times come from the server's Console; when it reports no cycle, the weekly reset (Tuesday 10:00 UTC, official North America) stands in and the panel says so.

### Fixes

- **Portal pages open fast again**: clicking a portal page (Holdings, Upkeep, Storage, Character, Progression and others) could take 30 seconds to a minute while the dashboard re-read your whole character from the Console. Pages now show a loading outline the moment you click, your character is kept and refreshed in the background (only your first visit waits), your guild is found from one shared guild list instead of checking every guild for each member, and one slow Console reply can no longer hold a page for more than about 10 seconds.
- **The 3D map view is gone**: the 3D terrain view looked odd and the RedBlink Console doesn't have one, so every map now opens in the clearer 2D view, which also loads faster.
- **3D base preview removed**: the 3D preview of your bases is gone, along with its page, its button on the Bases page and every 3D model file it used, and so are the old Hagga Basin 3D terrain files. The dashboard download is about 200 MB smaller. Blueprint downloads from the Bases page still work.

### Upgrade Notes

- Nothing to change on your server. Layer choices you saved on a map carry over.
- To see the bot on Service status, the bot needs `DASHBOARD_URL` and `DASHBOARD_API_TOKEN` (the dashboard's `BOT_API_TOKEN`), which it already uses for reminders and leaderboards. History starts filling from the first minute after the update.
- To let Dune Docker update itself: set `DUNE_WEBHOOK_SECRET` (16+ characters) and `DUNE_ADMIN_PASSWORD` (the Console's admin password; Console API keys can't start updates) on the dashboard, then in the Console add a **Generic JSON** webhook with the URL `https://<your dashboard>/api/v2/updates/dune-docker`, the same signing secret, and both **Updates** events. `DUNE_AUTO_UPDATE` picks what installs: `game,console` (default), `game`, `console` or `off`. `DUNE_API_URL` must be HTTPS (or a private address) for the password to be sent.
- Base backups: the dashboard's Console API key needs the **bases: import-backup** permission to send converted bases to players, and **bases: export-backup** for **Learn from live base** on the administrator page.
- If pages are still slow, check the Console API key the dashboard uses (`DUNE_API_KEY`): the Console allows each key 60 requests a minute unless you chose more when creating it, and the dashboard needs far more. Create a new key under Console **Settings → API keys** with **Requests per Minute** set to at least 3000, then put it in `DUNE_API_KEY`.

## Patch Notes v2.0.22

### New Features

- **More in-game artwork**: 19 new and 457 refreshed item pictures from the latest game update, and items the game draws with a shared icon (set variants, swatches, contracts) now show that icon instead of an empty box. The pictures come from RedBlink's Console.
- **Specialization keystones**: the Character page shows each specialization track with its game icon and level, and a fold-out list of the track's keystones with the ones you own ticked.
- **Customizations, research and Frostbite on your Character page**: new panels list the cosmetics your character has unlocked, with their pictures, and how much research you have done, with the Water Discipline tab drawn as the game's own cards. Survival now also shows your Frostbite stacks.
- **Stored vehicles**: your own vehicles in Vehicle Backup or Stored for Recovery were missing because the game clears their roster. They now show on the Fleet page with a badge saying which one, and on the Character page with when they were put away. Vehicles we have no picture for, such as the Battle Tank, get the game's own icon.
- **Generator fuel capacity**: holdings cards show the generator fuel a base holds against what its generators can hold, such as "250 / 998 cells". A "+" means a generator type with no known capacity, such as the isotope generator, so the real capacity is higher.
- **Landsraad history**: a new **Landsraad history** page, linked under the portal's Landsraad panel, lists the last 12 terms with the winner, who held the seat, the decree in force and the one elected, and every house's result with its symbol, plus the decree pool showing which decree is in force, elected, in rotation or disabled. The portal's Landsraad panel shows the house symbols and decree pictures too.
- **Advent calendar doors that really open**: every door now looks like a little wooden door with a wreath around its number and a brass knob, and today's doors glow until you open them. Tap a door and it swings open on its hinge with a burst of gold to show the gift, so what's behind it stays a surprise until you open it. Doors that aren't open yet are frosted over with the day they open, the countdown sits on flip-clock cards, and a candy-cane bar shows how many gifts you have claimed. People who prefer reduced motion get a gentle fade instead of the swing.

### Fixes

- **Advent gifts that arrived no longer say "Being checked"**: gifts that reached your inventory could still show "Being checked", because the game server's reply didn't prove the delivery in the exact form the dashboard expected. The dashboard now also accepts the game server's own check when it hands the item over while you are in game, and when a reply still doesn't prove it, it counts the item in your inventory again and marks the gift delivered if it is there. A gift that still can't be confirmed shows **Not confirmed yet** with an **I got it** button, so you can mark a gift that did arrive yourself (nothing is ever sent twice either way). Gifts also wait until the game says you are fully offline before they are sent, not just missing from the online list while logging out or changing maps.

### Upgrade Notes

- The new readings need a RedBlink Console from December 2026 (v1.4.75 or later). With an older Console those panels say the readings are unavailable and everything else works as before. The Landsraad history uses the Console API key's existing `landsraad:read` scope.

## Patch Notes v2.0.21

### New Features

- **A fresher, more modern look on every page**: the whole dashboard got a design pass so every page feels like one app. Cards and panels have softer rounded corners, lighter borders and layered depth, page titles are bigger with a fading amber line underneath, and buttons, text boxes, drop-downs and tabs share one rounded shape with a soft glow when you click into them. Leaderboards and other tables have quieter column headings, even number columns and a highlight on the row under your pointer, progress bars are rounded, status badges are tinted, and notices have a slim coloured bar instead of a heavy edge. The top bar's menu buttons and dropdowns are rounded to match. On phones, pages use a little more of the screen width and cards keep the same rounded style. The warm sand-and-dark Arrakis colours and the holiday lights stay as they were.

### Fixes

- **The portal shows today's world, not the last visit's**: after a quiet spell the portal's first load showed the reading from the last time anyone opened it, sometimes hours old, so the activity heat map said "(stale)", the countdowns were wrong and the **Player allegiance** bar said it wasn't available until you switched maps. A reading older than two minutes is now never shown: the page waits a few seconds for a fresh one instead. The allegiance count is read when the page is served, so the bar appears as soon as the first count lands, and the Coriolis and Landsraad countdowns keep ticking while the page is open. If the first allegiance count fails, it's retried after five minutes instead of on every visit, and the dashboard log says why.
- **Cleaner Landsraad panel**: the Landsraad panel on the portal is redone to match the rest of the portal and reads better on phones. It shows the term countdown next to the title, the houses each side has won with a slim bar for won and undecided houses, which House holds the seat, the decree in force and the next one, when the term ends in your own time, and a fold-out list of every house on the board with its winner or how close it is. The Atreides, neutral and Harkonnen colours are toned down to sit with the portal's sand and spice colours, each side's count, name and share sit on their own lines so nothing wraps awkwardly, and the bar says how many characters were counted and when. Small fixes elsewhere on the portal: "1 base" and "1 vehicle" instead of "1 bases", and the Exchange card no longer shows a dash when the item count isn't reported.
- **Weekly prizes no longer get stuck on "Waiting for an administrator"**: when the game server didn't confirm a weekly Solaris or dungeon runs prize payment, the prize was shown as waiting for an administrator, but there was no screen where an administrator could do anything about it, so it stayed stuck. Administrators now have **Weekly prize payments** under Administration (`/admin/prizes`), which lists every unconfirmed prize with the winner, the week, the Solaris balance just before the payment and the balance now, and says whether the balance grew by the prize. After checking the Console, mark the prize **paid** (nothing is sent again, and the prize still doesn't count toward the winner's weekly Solaris gain) or **not paid** (it's paid again automatically the next time the winner is offline). Each decision needs the usual administrator confirmation and a reason, and is kept in the audit log. Payments from this release on remember the balance before they were sent; older ones show "Not recorded".
- **Paid prizes are recognised as paid**: when the game server's reply to a Solaris payment can't be read or doesn't show the new balance (or never arrives), the dashboard now reads the winner's balance again before giving up. If it is exactly the balance expected after the payment, the payment counts as done, so a prize that really arrived is marked paid on its own instead of waiting for an administrator. This also applies to casino deposits and withdrawals. Nothing is ever sent twice, a player the game reports as online is still left for an administrator, and the console log now names what didn't match.
- **Prizes wait until the winner is really offline**: the game server knows three states, Offline, Logging out and Online, and the online-players list only shows Online. A winner who was logging out or travelling between maps was missing from it and got paid at that moment, and the game server's reply then said they weren't offline, so the prize was left for an administrator even though it arrived. Before paying, the dashboard now asks the game server about the winner directly and pays only once they are Offline.

## Patch Notes v2.0.20

### New Features

- **The Pterodactyl egg updates itself**: with `PTERODACTYL_URL` and an application API key (`PTERODACTYL_APPLICATION_KEY`), each new release now also updates the dashboard's egg, not just the server's startup command and Docker image. New settings appear in the Startup tab with their defaults, changed descriptions, defaults and rules are refreshed, settings that are gone are removed, and the install script and images follow the release; the egg's description shows the release it matches, and values you already set are never changed. On Pelican panels the API does it directly (give the key Eggs read and write). Pterodactyl's API cannot edit eggs, so there the update signs in to the panel's admin area as `PTERODACTYL_ADMIN_USER` with `PTERODACTYL_ADMIN_PASSWORD` (plus `PTERODACTYL_ADMIN_TOTP_SECRET` if the account uses two-factor), imports the new egg, checks it and signs out; the panel's reCAPTCHA must be off. Without the admin sign-in the new egg is saved as `.arrakis/pterodactyl-egg.json` and the console names what differs once per release. Only the dashboard's own egg is ever changed, a failed sign-in is retried after 6 hours at the earliest, and `PTERODACTYL_EGG_SYNC=false` leaves the egg alone.
- **Every setting in the panel**: every egg variable is now viewable and editable in the server's Startup tab, including the secrets that only a panel administrator could see before, and the egg now also offers `PTERODACTYL_SYNC`, `AUTO_UPDATE_SIGNAL_URL`, `AUTO_UPDATE_WEBHOOK_PORT`, `OWNER_KEY_PREVIOUS_SECRET` and `ARRAKIS_ENV_MIGRATE`. Anyone with Startup access to the server can read the secrets, so only give that access to people you trust with them.
- **Processed Ice leaderboard**: a new **Processed Ice** page under Leaderboards ranks characters by Processed Ice, counting what they carry plus what is stored in the bases they own, with the split on every row and a search box. A co-owned base counts for its owner only, and the game console is read at most every ten minutes for everyone.
- **Top base builders**: a new **Base builders** page under Leaderboards ranks characters by the building pieces in the bases they own, then by objects placed, with how many bases each owns and a search box. It shares one game console reading with the Processed Ice page.
- **Atreides vs Harkonnen bar**: the portal's Landsraad panel now shows how the server's players split between the Houses as one bar, green Atreides on the left, white neutral in the middle and red Harkonnen on the right, with the count and share of each. The Console's player list doesn't say which House a player joined, so every character counts for the House it has more faction reputation with; no reputation, or the same with both, is neutral. One count serves everyone and is refreshed at most every 15 minutes. The bot's new `/factions` reads the same numbers from `GET /api/v1/bot/factions`.

### Upgrade Notes

- On Pterodactyl, import the 2.0.20 egg once by hand (Admin → Nests → the egg → Update Egg) so the new admin sign-in settings exist, then fill them in. From then on the egg follows every release by itself, starting from the next server restart after the update.

## Patch Notes v2.0.19

### New Features

- **Cleaner navigation bar**: the top bar is down from eleven entries to eight: **Home**, **Portal**, **Assets**, **World**, **Community**, **Leaderboards**, **Casino** and **Personal**. **Assets** holds your bases (holdings, upkeep, storage, 3D preview) and fleet; **World** holds every live map, including Polar Sink, next to the Market and the Base Marketplace; **Community** is grouped into Guilds, Chat & help, Events & seasons, and News & status; the Solaris, dungeon runs, PvP and playtime boards and the Hall of fame have their own **Leaderboards** menu; **Personal** now starts with your Character and Progression. Every page is still one click from the bar, each menu is only as wide as its groups, and the pages have their own icons so they're easier to tell apart. On phones the menu folds each section into a tap-to-open row, and the section for the page you're on starts open. Translated into every dashboard language.

## Patch Notes v2.0.18

### New Features

- **PvP leaderboard**: a new **PvP** page under Community ranks players by PvP kills, then fewest deaths, with each player's deaths and K/D ratio, from the game console's recorded combat history (the same numbers as the Character page). Only fights between players count, so deaths to storms, sandworms or falls never do, and players who haven't been in a PvP fight aren't listed. It also shows the latest player kills and when the console started recording. One shared reading a minute serves every visitor. The bot's new `/leaderboard pvp` and its live PvP post use the same ranking. Translated into every dashboard language.
- **Hall of fame**: a new **Hall of fame** page under Community shows the podium of every weekly Solaris race and dungeon runs race from the last eight weeks, and the characters with the most weekly wins. It reads the stored weekly results, so it costs the game server nothing. The bot's new `/leaderboard halloffame` uses the same results.
- **Find a player on the leaderboards**: the **PvP** and **Playtime** pages have a search box. Type part of a character's name to see only matching rows, with their real rank; capitals and accents don't matter, and the result is a link you can share.
- **Release notes by RSS**: the changelog now has an **RSS feed** link, with one feed for the dashboard and one for the bot (`/changelog/feed.xml` and `/changelog/feed.xml?project=bot`), so feed readers and Discord feed bots can follow new releases.
- **Easier Solaris deposits for the casino**: the wallet's **Deposit and withdraw** box now checks everything before you start. It shows whether your game character is linked and whether you're logged out of the game (with a **Check again** button), and how much Solaris your character and your casino wallet hold. Deposit and Withdraw are two big buttons, one-tap amounts (1,000, 10,000, 100,000 and **All**) fill in the box, and an amount bigger than what you have is caught before you confirm. The casino lobby has a **Deposit Solaris** button that takes you straight there.

## Patch Notes v2.0.17

### New Features

- **Playtime leaderboard**: a new **Playtime** page under Community ranks every character by total time played, the same figure the Character page shows, fifty to a page next to the Solaris and dungeon boards. It's refreshed from the Console every five minutes and shared by every visitor, so opening it costs the game server nothing extra. The bot's new `/leaderboard playtime` and its live playtime post use the same ranking. Translated into every dashboard language.

## Patch Notes v2.0.16

### New Features

- **Weekly Solaris race checks players every 30 seconds**: everyone who is in the game has their Solaris read again every 30 seconds, between the 10-minute full updates, so the **This week** standings and the Solaris leaderboard keep up with what online players earn. Banked Solaris counts exactly like coins carried or stored at your bases, and the weekly table now shows what each character holds in the bank, on them and in base storage next to their gain. A character who couldn't be read for a moment now keeps their place instead of dropping off the week. `SOLARIS_LIVE_SECONDS` changes how often (30 at least) and `0` turns it off; only online characters are read, so the cost follows how many people are playing.
- **More character stats**: the Character page has a new **Survival** panel with health, hydration, spice addiction, heat exhaustion (with a **Sunstroke** tag) and, once the game saves it, the cold bar from game update 1.6.0 with its frostbite stage. A new **Combat & activity** panel shows your PvP kills, PvP deaths and K/D ratio from the Console's recorded combat history, your dungeon runs, your total time played and the Processed Ice you carry.
- **Deep Desert opens in 2D and remembers its terrain**: the Deep Desert map now opens on the flat map, which comes up much sooner than the 3D scene (the **3D map** button is still one click away). After the terrain has drawn once, your browser keeps a picture of it for the current Coriolis layout and shows it straight away on your next visit while the live terrain loads underneath. The terrain files themselves are now kept by your browser until a release changes them, instead of being downloaded again every hour.
- **Deep Desert terrain on phones**: the flat Deep Desert terrain now draws on phones and tablets whose graphics chips lack the desktop texture formats, instead of failing with "EXT_texture_compression_bptc is not available". Those devices download the same textures uncompressed (about 3 MB more, once).

### Fixes

- **Clearer guild chat errors**: when the broker turns down a guild chat message, usually because the dashboard's broker user can't write to `chat.guild.*` yet, the log now says so and names the guild channel, such as `RabbitMQ refused a publish to chat.guild.16 … Give the broker user write permission on chat.guild.*`. Before, it blamed "checking chat.map", which had nothing to do with it. The message also shows as **failed** right away instead of "unknown", and it's no longer sent three times in a row to a broker that already said no.
- **Guild chat says why a message reached no one**: RabbitMQ hands a guild chat message back when none of the guild's members is online in game, because nothing is listening on that guild's channel. The dashboard now tells you "Nobody in the guild is online in game to receive it" instead of a plain "could not be sent", logs it, and the first guild message after a restart waits a moment for the connection instead of failing.
- **Quieter console**: the update supervisor no longer logs "Up to date" on every check. It says so once when the dashboard starts and again only after the version changes; updates found, installs and failed checks still show. The bot's reminders feed, which the bot reads every minute, no longer prints a `GET /api/v1/bot/reminders → 200` line every five minutes either; it shows at `LOG_LEVEL=DEBUG`, and failed requests still log a warning.
- **Faster pages everywhere**: opening a live map made the dashboard server copy every map image and terrain file into text to work out a cache tag, which froze the whole server for about a quarter of a second per file. One person opening the Deep Desert held up every other page for several seconds. Files are now sent as they are, and a browser that already has one gets a quick "not modified" answer instead of the whole file again.
- **Much smaller maps**: a fitted Hagga Basin or Deep Desert map now loads one 0.5 MB picture instead of four map tiles totalling 23 MB; the full-detail tiles load only once you zoom in far enough to need them, and never behind the drawn Deep Desert terrain. The 3D scene uses the small picture too. A first visit to the Deep Desert went from about 33 MB to about 10 MB, and later visits come from your browser's cache.
- **Lighter fonts**: the site's two fonts are now sent compressed (WOFF2), 260 KB instead of 830 KB on a first visit.
- **No waiting on Discord**: every 30 minutes your sign-in is re-checked with Discord. While your session is still well within its grace period, a page now waits at most 1.5 seconds for that answer and then carries on, instead of waiting as long as Discord takes. The portal's world summary is also shown from the last reading while a fresh one loads, rather than making a visitor wait for it every 30 seconds.

## Patch Notes v2.0.15

### New Features

- **Guild chat in Live Chat**: members with a linked character now get their guild's chat in the Live Chat picker, named **Guild chat · <guild name>**. You see what your guild says in game, with history, search and mute like map chat, and you can write back: your message reaches everyone in the guild in game. Guild and party chat are the same channel in game, so this covers both. Only members of a guild ever see its chat: the dashboard checks your character on the guild's roster in the Console, checks again every minute while the chat is open, and shows nothing when it can't check. Off by default: set `CHAT_GUILD_ENABLED=true`. The broker user needs read on `chat.intercept` and write on `chat.guild.*` (see the Live Chat guide). This finishes roadmap item #27.
- **Version in the header**: the small badge next to the Arrakis Control logo now shows the dashboard version you're running, such as **v2.0.15**, instead of just "V2", so you can tell at a glance whether an update has arrived.
- **Translated release notes for Discord**: the changelog API takes `?lang=` (any dashboard language) and returns each release's translated notes next to the English ones, so the bot's **Translate** button on changelog posts can show members the notes in their own language. Translations live in `docs/changelog/translations/<language>/bot.md` and `dashboard.md`, in the same format as the English notes. A translation that no longer matches the English notes item for item is left out until it's updated, and without `?lang=` the API answers exactly as before.
- **Join our Discord**: the landing page and the sign-in page now link the community Discord, [discord.gg/crimsonskies](https://discord.gg/crimsonskies), and when sign-in turns you away because you're not in the server yet, the message links straight to the invite. `DISCORD_INVITE_URL` changes the link (a `discord.gg` or `discord.com/invite` address) and `off` hides it.

## Patch Notes v2.0.14

### New Features

- **Christmas advent calendar**: a new **Advent calendar** page under Community has 25 doors, one for each day from December 1 to Christmas Day, and a free in-game item behind each one, from Cups of Water and Healkits early on to Plastanium Ingots, Spiced Liquor on Christmas Eve and **The Emperor's Wings Mk6** on Christmas Day. A new door opens every day at 12:00 AM Eastern Time, with a countdown to the next one, and doors you missed stay open until the end of December. Press **Claim gift** any time, even while you're playing: the item is added to your linked character within a minute or two of logging out. One gift per door for each player.
- **Christmas look**: from December 1 to New Year's Day a string of twinkling lights hangs along the top bar and the bar picks up some red and green. The lights hold still when your device asks for reduced motion.
- **Polar Sink map**: game update 1.6.0's frozen south has its own live map under Maps, with the level's map image, the **Ice Shelf** layer (switch it off to see what's under the ice) and the **Regions** Ice Cap, Polar Tundra and Shakkad's Concession. Polar caves, the Facility dungeon, heat sources and the new Glacial Ice, Salvaged Plastic and Irradiated Parts resources show with their game icons. It's a flat map; the 3D view stays on Hagga Basin and the Deep Desert.
- **1.6.0 item pictures**: 408 new item pictures from game update 1.6.0, and 49 existing ones whose art changed in it, so storage, vehicles and the market show the new gear.
- **Sharper Deep Desert terrain**: the flat Deep Desert map is drawn with a newer renderer. Rock is painted with the game's own textures and lit with its own normals, cliff slits are closed, the shield walls and sand past the map edge are drawn, and small pieces draw faster. A new **Elevation Lines** layer marks changes in height, which shading alone can't show from straight above.
- **Faster automatic updates**: the update supervisor now checks GitHub every 2 minutes (`AUTO_UPDATE_INTERVAL_MINUTES`, which replaces `AUTO_UPDATE_INTERVAL_HOURS`; the old setting still works while the new one is unset). Without `AUTO_UPDATE_GITHUB_TOKEN` it checks every 5 minutes at most, because GitHub allows only 60 anonymous requests an hour per server; with a token an unchanged answer costs nothing. When GitHub's rate limit is reached, it waits until GitHub's reset time instead of asking again. With the release webhook on `/api/v2/updates/github`, a new release now installs within about 10 seconds instead of 30.
- **Pterodactyl panel support for updates**: with `PTERODACTYL_URL` and an application API key (`PTERODACTYL_APPLICATION_KEY`, Servers read and write), the supervisor keeps the server's startup command and Docker image in line with the egg of each release it installs, leaving every setting as it is. With a client API key (`PTERODACTYL_CLIENT_KEY`) it also restarts the server once so the change takes effect. Variables a newer egg adds are named in the console, because Pterodactyl can't edit eggs over its API. The dashboard itself never sees these keys.

### Fixes

- **Correct Deep Desert sectors**: the sector grid and every sector label now use the cells the game itself draws (about 269,650 by 269,217 units). The old 250,000 unit squares put anything more than a little way from the centre in the wrong sector, on the map, in expeditions and in waypoint links.
- **Vehicles stay on their own map**: each map now shows only the vehicles whose row names that map, so a vehicle in the Deep Desert no longer appears on Hagga Basin.
- **New marker types get their own legend row**: the map legend lists every kind of marker in the current reading, including ones the game adds later, instead of only the kinds it already knew.

### Upgrade Notes

- The advent calendar delivers items through the Console like season rewards, so it needs `DUNE_API_KEY` with players write access. Without it, claims are kept and the items arrive once delivery is set up. `ADVENT_CALENDAR=false` turns the calendar off, and `HOLIDAY_THEME` (`auto`, `on` or `off`) controls the Christmas look.
- Polar Sink needs a Console that knows game update 1.6.0. An older Console shows "Polar Sink needs a Console updated for game update 1.6.0" on that page and nothing else changes. Positions come from the 1.6.0 test client and still need a real 1.6.0 server to confirm.
- The new terrain needs a browser with WebGL2 and BC7 texture support, like before; otherwise the flat map image is shown. It downloads about 12 MB once and keeps it cached, and a Coriolis reset re-downloads only about 0.25 MB.
- The dashboard egg now uses the `ghcr.io/ptero-eggs/yolks:nodejs_22` image (Node.js 22, from the maintained Pterodactyl eggs project) instead of `ghcr.io/pterodactyl/yolks:nodejs_22`. Import the new egg; servers on the old image keep working, and with the panel integration set up the supervisor switches them over and restarts once. Otherwise change the image under the server's Startup tab.
- To get 2-minute update checks, import the new egg of both apps (it replaces `AUTO_UPDATE_INTERVAL_HOURS` with `AUTO_UPDATE_INTERVAL_MINUTES`) and set `AUTO_UPDATE_GITHUB_TOKEN` (a fine-grained token with no permissions is enough). The new supervisor starts after the next restart following this update.

## Patch Notes v2.0.13

### New Features

- **Weekly dungeon runs race with prizes**: the Dungeon leaderboard has a new **This week** tab. Every dungeon you clear during the week (Monday to Monday, UTC) counts as one run for each character in the party, at any difficulty. Most runs wins, and on equal runs whoever got there first ranks higher. Last week's winners are shown with their prize, and prizes are paid in Solaris. Set the amounts with `DUNGEON_WEEKLY_PRIZES`, for example `500000,250000,100000`.
- **Coins in your base count**: the Solaris leaderboard now adds the Solaris coins stored at the bases you own to your total, in a new **In bases** column. Moving coins between your pockets and your base no longer shows up as a weekly gain or loss. Co-owned bases count only for their owner, so nothing is counted twice.

### Fixes

- **Weekly prizes are paid automatically**: winners no longer have to find a **Collect prize** button. Once a week closes, each winner's full prize is added to their bank the next time they're logged out of the game, usually within a minute or two. Last week's winners now show whether each prize is **Paid**, **Pays when offline** or **Being checked**. The number next to a winner, such as +1,624, is what they earned that week, not what they were paid.

### Upgrade Notes

- Prizes from earlier weeks that were never collected (up to eight weeks back) are paid automatically after the update, once each winner is offline. Payments need `DUNE_API_KEY` with players write access, as before.
- `DUNGEON_WEEKLY_PRIZES` is new and empty by default (ranking only). The first dungeon reading after the update only marks where counting starts, so runs from before the update don't count.
- The Solaris leaderboard reads each character's owned bases now, so its first refresh after the update takes a little longer. Base storage starting to count doesn't change anyone's weekly gain.

## Patch Notes v2.0.12

### New Features

- **The whole dashboard in German and French**: the text inside every feature page (tables, forms, cards, filters, buttons and messages) now follows the language you pick in the footer, not only page titles. Your browser only downloads the language you're reading.
- **Roadmap tags**: each roadmap entry now shows whether it's a feature, an improvement or a bug fix, and how high its priority is (high, medium or low) until it's released. A new **Priority** filter sits next to the status and category filters, and work in progress is labelled **In progress**.

### Fixes

- **Smoother player activity graph**: the Server rhythm line on the Overview no longer breaks into spikes and seams when a reading is missed for a few minutes. Short gaps are bridged and the line is gently smoothed, while the caption still shows the true peak.
- **Activity by day and hour**: the "Activity by hour" boxes are now a week grid of average players online by your local weekday and hour, shaded from quiet to busy, with the busiest and quietest times called out. Hours with no readings are marked instead of showing "No data, 0 samples".
- **Shorter Service status page**: restarts show as one line each with a plain length such as "4 min 11 s", a summary of restarts, failures and typical length, and older restarts folded away. The health and restart timeline is compact too, ten entries at a time with **Show more**.

### Upgrade Notes

- Nothing to set up. The new roadmap tags come from the GitHub labels `priority: high|medium|low` and `type: feature|improvement|bug`, and appear right after the update.

## Patch Notes v2.0.11

### Security

- **Our own sign-in**: the dashboard no longer depends on the Auth.js beta. Signing in with Discord now uses the dashboard's own code with a one-time, browser-bound state and PKCE, so a sign-in link can't be replayed or started from another browser. Every sign-in gets a brand-new session, and sign-out only works from the dashboard itself. You stay signed in through the update: existing sessions keep working.

### Upgrade Notes

- Nothing to change: the Discord redirect address stays `<APP_URL>/api/auth/callback/discord`, and `AUTH_SECRET` is used as before. A sign-in that was in the middle of the Discord screen during the update has to be started again.

## Patch Notes v2.0.10

### New Features

- **More of the dashboard in German and French**: every page's title and introduction, the home page, the sign-in page, the error and "page not found" pages, and shared messages such as **Try again** now follow the language you pick in the footer. The text inside feature pages (tables, forms and cards) is still English for now.
- **Follow your character live on the map**: with `CONSOLE_REALTIME_STREAM=true`, the map follows your own character from the Console's realtime stream, about five times a second, instead of checking every three seconds. The dashboard holds a single stream to the Console for everyone, sends each member only their own position, re-checks your session and character link every 30 seconds, and goes back to the normal three-second updates whenever the stream isn't available. It needs a Console key with Realtime Data and Players read.
- **Faction reputation season objectives**: with `SEASON_REPUTATION_OBJECTIVES=true`, automatic season plans can include "Earn new faction reputation", filed under Faction. It's only offered when the Console confirms the reputation belongs to your linked character, and only reputation gained after tracking starts counts.
- **Guild and party chat survey**: `npm run chat:survey` listens to the game's chat feed for a few minutes and reports how guild and party messages are routed and laid out, without recording any message text, names or IDs. Sharing that report is the next step towards showing guild and party chat in Live Chat.

### Upgrade Notes

- Everything new is off until you turn it on: `CONSOLE_REALTIME_STREAM` and `SEASON_REPUTATION_OBJECTIVES` both default to `false`. The language changes need no setup.

## Patch Notes v2.0.9

### New Features

- **An administrator area**: give one or more Discord roles administrator access with `ADMINISTRATOR_DISCORD_ROLE_IDS` and those members can open `/admin` (by its address; it's not in the menu). Access is re-checked with Discord on every page and action, so taking the role away removes it at once. Anything that changes data first needs a recent sign-in or, once an administrator turns it on, a code from an authenticator app (with ten single-use recovery codes). Set `ADMIN_REQUIRE_TWO_STEP=true` to make the app code mandatory. Every step is in the audit log.
- **Fix stuck Solaris transfers**: administrators see every unfinished casino deposit or withdrawal on `/admin/transfers` and can settle one whose outcome is unknown as **completed** or **failed** after checking the player's Solaris in the Console, with a required reason. A failed withdrawal's Solaris go back to the wallet. Nothing is sent to the game and a transfer can never be settled twice.
- **A health overview and fuller metrics**: `/admin/health` shows request rates and errors per page, Console and Redis response times, background jobs and caches at a glance. `/api/metrics` now also reports per-route requests and latency, Console calls, Redis command times and job runs.
- **Scheduled Redis backups**: set `REDIS_BACKUP_DIR` and the dashboard writes a compressed, checksummed backup of its Redis every day (`REDIS_BACKUP_INTERVAL_HOURS`, keeping `REDIS_BACKUP_RETENTION`, default 14). Sessions, caches and other short-lived data are left out. `npm run redis:backup` creates, lists, verifies and restores backups (a dry run first; it only adds missing keys unless you say `--replace`). Status and files are on `/admin/backups`.
- **Base listings can expire, be reported and be moderated**: set `MARKETPLACE_LISTING_DAYS` and listings leave the catalogue that many days after they were published or renewed; owners get an inbox reminder a week before and **Renew listing** puts it back. Any member can **Report listing**, which opens a moderator case, and moderators and administrators can **Hide**, **Remove** or **Restore** a listing on `/moderation/marketplace` with a reason the owner sees.
- **Follow roadmap entries**: **Follow** an entry on `/roadmap` and you get an inbox alert when its status changes, for example to Testing or Released.
- **The Solaris wallet updates live on every device**: a wager, payout, transfer or top-up now updates the balance in every open casino tab, on any device you're signed in on, within a moment. Only a "something changed" signal is sent; each tab reloads its own balance.
- **Device notifications**: turn on **Device notifications** in the inbox settings and new inbox alerts appear as system notifications on that phone or computer, even when the dashboard isn't open. It follows your muted categories, cooldowns and quiet hours, says only which category has news (never the details) and stops when that device signs out. The server operator turns it on once with `npm run push:keys`.
- **Search all of Live Chat and mute across browsers**: **Search all history** finds messages by name or text in everything the dashboard still stores for that map, 50 at a time going further back. Muted senders are now saved on your account, so the list follows you to every browser, and the server leaves them out of history, search and the live feed.
- **Discord reminders for guild operations, polls and events**: guild leaders turn them on under **Operations → Discord reminders**: up to three reminders before each operation (by DM to everyone signed up, or posted in a channel mentioning them), notices when an operation's time or meeting point changes or it is cancelled, and poll openings and closings. Members registered for a community event get a DM before it starts (`EVENT_REMINDER_MINUTES`, default 60 and 10 minutes). The Arrakis bot sends them; the dashboard never contacts Discord itself.
- **More varied season plans**: automatic season objectives now remember your last three seasons, so the same kinds come up less often, and targets grow a little when you finished most of last season's plan or shrink when you finished few of them.
- **Your map marker glides**: your character's marker on the live map now moves smoothly between position readings instead of jumping, and still jumps straight there after a teleport, a world change or when you prefer reduced motion.
- **Releases are checked before they're installed**: the installer and the automatic updater now confirm, from GitHub's signed build-provenance record, that a release archive was built by this repository's release workflow on `main` before installing it, on top of the checksum check. A release without a matching signed record is refused. Set `AUTO_UPDATE_ATTESTATION=off` only if your server can't reach the GitHub API.
- **German and French**: pick **Deutsch** or **Français** from the new **Language** menu in the footer. Navigation, menus and the footer are translated, and the dashboard remembers the choice on your account. Without a choice it follows your browser's language. Feature pages are still in English for now.

### Fixes

- **The player activity graph is smooth now**: the "Server rhythm" chart on the portal no longer looks like a spiky barcode. Readings are averaged into 15-minute slots and drawn as a soft curve with a light fill and faint guide lines. The curve never bends above or below the readings it passes through, gaps in collection still show as breaks, and **Peak** still shows the highest single reading.

### Upgrade Notes

- Everything new is off or harmless until you set it up. Optional settings: `ADMINISTRATOR_DISCORD_ROLE_IDS` and `ADMIN_REQUIRE_TWO_STEP` for the admin area, `REDIS_BACKUP_DIR` (plus `REDIS_BACKUP_INTERVAL_HOURS` and `REDIS_BACKUP_RETENTION`) for backups, `MARKETPLACE_LISTING_DAYS` for listing expiry, and `EVENT_REMINDER_MINUTES` for event reminders (`0` turns them off).
- Device notifications: run `npm run push:keys` once and set the printed `WEB_PUSH_PUBLIC_KEY`, `WEB_PUSH_PRIVATE_KEY` (keep it secret) and `WEB_PUSH_SUBJECT` (a `mailto:` or `https:` contact). `APP_URL` must be the public HTTPS address.
- Discord reminders need the bot at 2.0.9 or later with `DASHBOARD_URL` and `DASHBOARD_API_TOKEN` (the dashboard's `BOT_API_TOKEN`) set.
- Build provenance is checked from this release on (`AUTO_UPDATE_ATTESTATION=check`, the default). The updater and installer need to reach `api.github.com`, which they already do to find releases.

## Patch Notes v2.0.7

### New Features

- **Dashboard links look better in Discord**: posting a link to the dashboard in Discord now shows a proper card instead of the plain preview: the Arrakis Control title and logo, a short description, what you can do (3D live maps, your bases, one workspace) and buttons for **Sign in**, **Open the map** and **What's new**. It uses Discord's new component link previews, and anything that can't show them still gets the normal preview.
- **Metrics for server operators**: set `METRICS_TOKEN` and point Prometheus (or any scraper) at `/api/metrics` to track the dashboard's memory, uptime, event-loop delay and how well its shared cache is working. It's off until you set the token, needs that token on every request and never includes member data. See `docs/administration/monitoring.md`.
- **Vote on the roadmap**: signed-in members can now vote for planned and in-progress entries on `/roadmap` (one vote each, click again to take it back), and everyone sees how many votes each entry has, so it's clear what the community wants most. Who voted is never shown.
- **Install the dashboard as an app**: Chrome, Edge and Android can now install Arrakis Control from the address bar or menu (**Install app** / **Add to Home Screen**), and Safari on iPhone with **Share → Add to Home Screen**. It opens in its own window with the Arrakis icon and has shortcuts to the live map, your inbox and what's new. Nothing is saved for offline use, so it needs a connection like the website does.
- **Search and mute in Live Chat**: search the loaded messages by name or text, and mute a sender to hide their messages in this browser (unmute any time from **Muted**). Muting only changes what you see: nothing is deleted and other members still see everything.
- **Your Solaris wallet stays in sync across tabs**: a wager, payout, transfer or top-up in one tab now updates the balance in your other open tabs of the same browser right away, instead of waiting until you switch back to them. Only a "something changed" signal passes between tabs; each tab reloads its own balance from the server. Other devices still update when you open them.
- **Signed releases you can check**: every release from 2.0.7 carries a signed build-provenance attestation for its archive, manifest and egg, so you can confirm a download came from this repository's release workflow with `gh attestation verify <file> --repo RealXKenny/Arrakis-Control-Dashboard`. The installer and automatic updater keep using the checksum check for now.
- **Redis Cluster is tested on every change**: the full Redis integration suite now also runs against a six-node Redis Cluster on every pull request and must pass before a release, with the Redis image pinned to an exact version. Cluster deployments get the same coverage as a single Redis server.

### Fixes

- **The console clears on startup again and reads like the bot's**: the dashboard now clears the console and shows the Arrakis Control banner first, exactly like the bot, so a restart starts on a clean screen. Every line has one timestamp, level and coloured category: the dashboard's own lines are no longer wrapped in a second `NEXT` prefix (which doubled the timestamp and split detail lines off), and the Next.js startup banner is folded into a single `STARTUP` line ("Next.js 16.4.6 ready in 312ms"). Anything else Next.js prints still shows, under its own `NEXT` category.

### Upgrade Notes

- The Discord card needs `APP_URL` set to the dashboard's public address (it already is if sign-in works); without it Discord shows the normal preview. Discord keeps a preview for about 30 minutes, so a link posted before the update may show the old preview until then.
- Optional: set `METRICS_TOKEN` (at least 32 random characters) to turn on `/api/metrics`.
- Nothing to set up. Like the bot, the console is only cleared in a terminal or a Pterodactyl container, never when output is redirected or `NO_COLOR` / `LOG_COLOR=never` is set. Update lines printed before the restart are cleared with it.

## Patch Notes v2.0.6

### New Features

- **See where you're signed in**: a new **Signed-in devices** page (Personal → Privacy, and in the account menu) lists every browser and app signed in to your account, with a rough name like "Firefox on Windows", when it signed in and when it was last used. **Sign out** ends one device you don't recognise, and **Sign out everywhere** (type `SIGN OUT EVERYWHERE` to confirm) ends every sign-in at once, including the one you're on. Only that rough device name and the times are kept: no IP address or location.
- **Progression in your personal data**: the **Personal data** page now includes your progression planner (goals, research and recipe lists, skill builds, journey pins, checklist and notebook) and your observation journal, so you can export them with the rest of your data or erase them. Both belong to your currently linked character; if no character is linked, or the link can't be confirmed right now, they show as unavailable and nothing is read or changed.

### Upgrade Notes

- Nothing to set up. Sign-ins made before 2.0.6 show in the device list once they're used again; **Sign out everywhere** ends them too.

## Patch Notes v2.0.5

### New Features

- **Weekly Solaris leaderboard with prizes**: a new **This week** tab on `/solaris` ranks characters by how much Solaris they earned since Monday 00:00 UTC, so everyone has a fresh shot every week. It runs by itself: the board is recorded every few minutes, the week closes automatically and last week's winners are shown. Set `SOLARIS_WEEKLY_PRIZES` (for example `500000,250000,100000`) to pay prizes to the top places; winners collect theirs on the page with **Collect prize** while logged out of the game, using the same checked Solaris payment as the casino (never paid twice, never resent when the game doesn't confirm it). Prizes are off until you set the amounts.
- **Banked Solari on the Solaris leaderboard**: a character's total is now their banked Solari Credit (the Character page's "Personal reserves") plus the Solaris coins they carry, and the table shows bank, coins and total.

### Fixes

- **Proximity chat is picked up the way the game sends it**: the game redirects proximity chat to `chat.proximity`, and the Chat Bridge now taps the broker's `chat.intercept` feed through a private headers exchange that only lets copies headed for `chat.proximity` through, so whispers, guild and party chat never reach the dashboard. Proximity chat shows under a new listen-only **Proximity (nearby)** destination in Live Chat, each message is stored once, and the speaker comes from the broker-authenticated user. Turn it on with `CHAT_PROXIMITY_ENABLED=true`.
- **The Solaris leaderboard showed 0 characters**: it looked for a `player_id` in the Console's player list, but the Console names the character id `actor_id`, so every character was skipped and an empty board was cached. It reads the right id now, and a player list without usable ids is rejected instead of being cached as an empty board.
- **A stale Solaris board now refreshes when you open the page**, and the page checks back every minute until the new numbers arrive, instead of sitting on an old reading.

### Upgrade Notes

- **Proximity chat needs new RabbitMQ permissions**: the chat user needs configure, write and read on `arrakis-chat-filter-.*` and read on `chat.intercept`. The command is under "Proximity chat" in `docs/features/live-chat.md`. Without it, map chat keeps working and the bridge logs which step was refused.
- Optional: set `SOLARIS_WEEKLY_PRIZES` to turn on weekly prizes. Paying prizes needs the Console API key to have write access to players and an HTTPS Console address, like season reward delivery. The first week starts counting as soon as 2.0.5 runs.

## Patch Notes v2.0.4

### New Features

- **Proximity chat in Live Chat**: set `CHAT_PROXIMITY_ENABLED=true` and nearby game chat heard on your chat servers shows in Live Chat with a Proximity badge. It is read-only and off by default; whispers, guild and party chat are never shown. Whether your game sends proximity chat through RabbitMQ still needs a live check (the bot's chat bridge logs which chat types it sees).

### Fixes

- **The dashboard's 2.0.3 changelog was never posted in Discord**: the bot posts dashboard releases from the dashboard's published changelog (`docs/changelog/dashboard.md`), and 2.0.3 was left out of it. It is added now, so the bot posts the 2.0.3 notes once this version is running, and a test makes sure every release carries its own notes.
- **Updates no longer get stuck waiting for a ready line**: the update supervisor waited forever for a new version's ready line. A dashboard that went from 2.0.1 to 2.0.2 (which never printed it) kept running but stopped checking for updates. A version that has not printed its ready line after twice `AUTO_UPDATE_HEALTH_SECONDS` is now rolled back. The updater is shared with the bot.

### Upgrade Notes

- A dashboard that updated from 2.0.1 to 2.0.2 may still be waiting on that ready line and not updating. Restart the dashboard server once: it returns to 2.0.1 and then installs the newest release.

## Patch Notes v2.0.3

### New Features

- **Solaris leaderboard** (`/solaris`, under Community next to the dungeon leaderboard): characters ranked by the Solaris they hold, with headline numbers (characters ranked, Solaris on hand, wealthiest, median), a name search and your own rank. Balances come from the Console's player routes in one refresh every 10 minutes shared through the Redis cache, never one per viewer, and only character names and balances reach the browser. Balances that could not be read are left out and counted instead of shown as zero.
- **Unwrapped** (`/unwrapped`, under Community): the year in review as swipeable cards, one set for the server (releases shipped, biggest release, dungeon runs and the fastest clear, Solaris held, roadmap items released) and one for you (your dungeon records and server records, your Solaris rank and, if your progression journal is tracking, the levels and experience you gained). It only uses data the dashboard already keeps: a card with nothing behind it is left out instead of shown as zero, and all-time or right-now figures say so on the card.

### Fixes

- **Updates no longer stop on `package-lock.json`**: npm rewrites the lockfile by itself (for example during an egg reinstall), and the updater called that a local change and refused to update. The updater, shared with the bot, now always replaces `package-lock.json` and `npm-shrinkwrap.json` with the release's copy. Files you edited are still protected as before.
- **Startup is detected**: the dashboard never printed the `Arrakis Control Dashboard is listening` line that the update supervisor's health check and the Pterodactyl egg wait for, so the panel could stay on "Starting" and an installed update was never confirmed as healthy. The launcher's ready line now says exactly that.
- **Every console line keeps the shared layout**: Next.js' own startup lines and the launcher's messages (including `.env` migration notes) are printed in the same style under `NEXT` and `STARTUP`, a message longer than the console (120 columns inside Pterodactyl) continues on indented lines under its own scope instead of wrapping under the timestamp, and scopes longer than the 12-character column print a short name.

### Upgrade Notes

- A server stuck on 2.0.1 with `Conflict: package-lock.json` still runs the old updater. Delete `package-lock.json` in the panel's File Manager and restart once; the update then installs the newest release.

## Patch Notes v2.0.2

### New Features

- **Instant updates**: the dashboard and the bot can now install a new release within about 30 seconds of it being published, instead of waiting for the next scheduled check. Add a GitHub webhook for release events to both repositories, pointing at `/api/v2/updates/github` and signed with `UPDATE_WEBHOOK_SECRET`; the dashboard checks the signature and keeps a note of the new version, and the update supervisors of the dashboard and the bot (`AUTO_UPDATE_SIGNAL_URL`) look at it every `AUTO_UPDATE_SIGNAL_SECONDS`. The note only starts a check early: the release is still fetched from GitHub and verified file by file, and the channel, pin, maintenance window, skipped versions and rollback all still apply. The scheduled check stays on as a fallback.
- **Dungeon leaderboard highlights**: a row of headline numbers (dungeons with a record, runs counted, fastest clear, most run) and the characters holding the most server records.
- **Party size filter** on the records and personal tabs: solo, duo or group (3+).
- **One console style for the bot and the dashboard**: both consoles, and the update supervisor, now print the same `date time ● LEVEL SCOPE │ message · key = value` lines with the same scope colours and banner. Errors are one `Name: message` line with stack frames at `DEBUG`, long lines are cut to the terminal width instead of wrapping, and the new `LOG_COLOR` setting (`auto`, `always`, `never`) controls colours, which stay on inside Pterodactyl.
- **Gap to the server record**: recent runs and personal bests show a "Server record" badge or how far behind the record they are, and the personal tab counts the server records you hold.

### Fixes

- **Console clears before the banner again on Pterodactyl**: since 2.0.1 the update supervisor relays the dashboard's output, so the dashboard no longer saw a terminal and stopped clearing the console at startup. It now clears inside a Pterodactyl container as well (still never with `NO_COLOR`).
- **Moving a 2.0.0 server to automatic updates**: a 2.0.0 install has no updater, and its `package.json` lacks the release settings the updater reads, so it could never update itself. Reinstalling such a server from the panel now adds only the verified updater files and `.arrakis/bootstrap.json` (the release settings), changes no existing file, and prints the startup command to set. The updater then installs the newest release at the next start, keeping `.env`, certificates and your own files.

### Upgrade Notes

- On a server still running 2.0.0: back up Redis, import the new egg, choose **Reinstall Server**, then set the startup command under **Admin → Servers → Startup** to `cd /home/container && exec node scripts/deployment/updater/supervisor.mjs` and restart. Importing an egg does not change the startup command of an existing server. Steps are in `docs/deployment/automatic-updates.md`.
- Servers already on 2.0.1 with the updater update by themselves.
- To turn on instant updates, set `UPDATE_WEBHOOK_SECRET` (32 characters or more) on the dashboard, add a webhook to both GitHub repositories with the payload URL `https://<your dashboard>/api/v2/updates/github`, content type `application/json`, the same secret and only the **Releases** event, then set `AUTO_UPDATE_SIGNAL_URL=https://<your dashboard>/api/v2/updates/signal` on the bot. Without these, updates keep their usual schedule. Steps are in `docs/deployment/automatic-updates.md`.

## Patch Notes v2.0.1

### New Features

- **Dungeon leaderboard** (`/dungeons`, under Community): the fastest run for every dungeon and difficulty, recent runs with dungeon and difficulty filters and paging, and your own personal bests from your linked character. It reads only the Console's documented `/api/dungeons/leaderboard` and `/api/dungeons/runs` endpoints, shows when the data was last updated, refreshes automatically while the page is visible, and keeps the last good reading with a clear "Cached" label when the Console is unreachable. Party members who deleted their character stay unnamed.
- **Public roadmap** (`/roadmap`): planned, in-progress, testing and released work from both Arrakis Control repositories. Only issues carrying the `roadmap` label appear; anything labelled security, private, internal, confidential or embargoed never does, pull requests are excluded, and a target version or due date is shown only when a maintainer set one on the issue's milestone.
- **Automatic updates for Pterodactyl**: the egg now starts an update supervisor that installs verified releases at startup and on a schedule (stable or prerelease channel, version pin, interval, optional UTC maintenance window, optional read-only token). Every file is checked against the release's checksum, GitHub's digest and a new per-file manifest; the release is built in a staging folder before the dashboard is stopped; any file you changed or added is never overwritten, and a version that does not start is rolled back and skipped.

### Improvements

- A central Redis cache now backs Console reads shared by every viewer (map layers, online count, player totals, restart history, item catalog, hub points of interest, dungeon records and the roadmap): one upstream request per refresh no matter how many people are watching, background refresh of stale data, last-known-good readings during outages, distributed refresh locks across instances, versioned and validated entries, and Redis Cluster support. Security-sensitive operations never use cached data. See `docs/architecture/caching.md`.
- Dune Console reads now have a configurable timeout (`DUNE_API_TIMEOUT_MS`, 20 seconds by default; the status probe stays at most 10 seconds), up to two jittered retries that honour `Retry-After`, and a circuit breaker that fails fast during an outage. Writes are never retried.
- The `Provider network failure … /api/server/status duration ms=5001` warning is gone: individual recoverable failures are logged at DEBUG, a sustained outage produces one warning (plus a short summary at most every ten minutes) and recovery one info line. Failed writes are still warned about.
- Pages that refresh in the background pause while the tab is hidden and no longer refetch data the server already rendered.
- The Pterodactyl egg now offers every application setting (live chat, RabbitMQ TLS, casino, Poker Activity, event reviewers, Console timeout, dungeon and roadmap settings) and hides RabbitMQ and GitHub credentials from panel users. Tests keep the egg, `.env.example` and the environment schema in sync.

- Redis connection problems are now logged with their reason, such as `ECONNREFUSED`, `ETIMEDOUT` or `WRONGPASS`: one warning when the connection drops and one info line when it recovers, instead of silence. Warnings like "Community event announcements are temporarily unavailable" and "Population sample unavailable" now include that reason too. Connection strings are scrubbed from these messages.
- Starting the dashboard before a production build exists now stops with a clear message to run `npm run build` (or rebuild the Pterodactyl server) instead of a Next.js error.
- Dependency updates: Next.js 16.4.6, React 19.3.1, amqplib 2.4.2, and patch releases of Vitest, Playwright, Tailwind CSS, Prettier and the Next.js ESLint config.
- Code cleanup with no change in behaviour: removed unused code (an old Discord sign-in exchange, unused vehicle, market and base helpers, and test-only hooks nothing called), stopped exporting values only used in their own file, and dropped two unused packages, `@fontsource/jetbrains-mono` (the font is bundled locally) and `@types/amqplib` (amqplib ships its own types).
- Background timers and event listeners no longer hand promises to callbacks that ignore them, and the release workflow starts only for CI runs on `main`, so pushes to pull requests and release branches no longer create a skipped release run.

### Fixes

- Automatic seasons now sort each member's generated objectives into the category the game tracks them in: XP and level goals under Levels, story under Story, contracts under Side quests, codex entries under Exploration, and other journey goals under Achievements. Before, all 100 sat under Achievements and the other cards read "0/0 No objectives configured". Categories a season does not use are hidden; Faction stays hidden because faction reputation is not verified game evidence.
- Season progress sync no longer stops for good with an `Unexpected token '<'` JSON error when a proxy or restarting server answers with a web page, a timeout or a rate limit. It explains what happened, shows the HTTP status, and retries automatically after 30 seconds, then 1, 2 and up to 5 minutes. Definite refusals, such as a missing linked character, still stop with their reason.
- Guild logos that are missing or fail to load now fall back to the guild's initials on the guild page and in the guild directory, even when the image failed before the page finished loading, instead of showing a broken image.

### Upgrade Notes

- Pterodactyl servers created from an older egg keep starting the dashboard directly. To get automatic updates, import the new egg (or change the startup command to `node scripts/deployment/updater/supervisor.mjs`) as described in `docs/deployment/automatic-updates.md`. **Reinstall** no longer overwrites an existing installation.
- New optional settings: `DUNE_API_TIMEOUT_MS`, `DUNGEON_LEADERBOARD_REFRESH_SECONDS`, `ROADMAP_REPOSITORIES`, `ROADMAP_LABEL`, `ROADMAP_REFRESH_SECONDS`, `ROADMAP_GITHUB_TOKEN` and the `AUTO_UPDATE_*` settings. All have safe defaults.

## Patch Notes v2.0.0

### New Features

- Arrakis Hold'em: optional play-money Texas Hold'em that members open as a Discord Activity, launched from Discord or the bot's `/poker` command. Up to four players per lobby, with optional AI players for anyone who cannot find a second person. Chips are never Solaris. Off unless `POKER_ACTIVITY_ENABLED=true`.
- Separate Arrakeen and Harko Village pages show game map images with approximate linked-character markers.
- Arrakeen includes filterable, approximately aligned community location, service and contract markers with a keyboard-accessible list.
- Arrakeen uses category-specific map marker icons from the supplied atlas.
- Arrakeen and Harko Village maps can be dragged to pan and zoomed with the buttons or mouse wheel, like Hagga Basin.

- Harko Village now shows the Console's points of interest (vendors, CHOAM Exchange, Bank, Imperial Consulate, house representatives) as map markers and can place the linked character.
- Arrakeen community markers are re-aligned against the in-game map icons and measured positions, cutting the typical offset from about 8 m to about 4 m.
- Live maps can use a fresh, unambiguous inferred agent position for the linked character, falling back to Console positions when realtime data is unavailable.
- The portal's server rhythm panel can show seven days of observed aggregate population by local weekday and hour, including sample counts and missing-data states.
- Service status shows the active Console restart queue with server-adjusted countdowns and an explicit unavailable state. Daily and IP-change restart schedules are not included in that queue.
- Service status shows recent Console restart records when available, without treating restarts as confirmed incidents or inventing causes.
- Members with a separately configured backup-viewer role can see sanitized scheduled-system-backup status and database/system inventories. Archive presence is not proof of success or restore rehearsal; per-archive results and restore-rehearsal evidence remain unavailable.
- Service status includes an optional read-only report across 13 server, restart, population and backup capabilities, with permission, unsupported, outage and rate-limit states plus process-local stale last-success timestamps.
- A community calendar brings scheduled published events, verified personal guild signups and active queued restarts together in local-time agenda, week and month views; missing sources remain visible.
- Service status records seven days of sanitized health observations and separates observed degradation, outages and recovery from confirmed restart history. The actionable inbox adds scheduled-event and queued-restart categories with per-account notification controls.
- Community events support private registration and cancellation with bounded attendee seats and waiting lists, atomic last-seat protection and automatic promotion, plus own-status calendar and inbox context.
- Event galleries accept owner-managed evidence submissions with validated images, permission-aware review, and separately confirmed judging results under a dedicated event-reviewer Discord role.
- Player assistance adds categorized help requests, volunteer availability and atomic matching, full assignment lifecycles, private participant chat, abuse reporting and active-assignment inbox alerts.
- A least-privilege moderator workspace reviews direct player reports and assistance-abuse evidence snapshots with assignment, filtering/search, decisions, closure, bounded history and fresh moderator-role verification.
- Navigation reorganized: the More menu is gone. Everything now sits in the top row as categories (Assets, Bases, Guilds, Casino, Community and Personal), and every dropdown uses the same Bases-style panel with an introduction card and titled groups. Narrower desktop widths place the row on its own line instead of hiding destinations.
- Fleet tools on Vehicles: a maintenance inbox ranked by fuel and weakest component, private nicknames and tags, side-by-side component comparison, a trip cargo planner and a last-observed vehicle locator, all from permission-checked readings with unknowns kept explicit.
- Expeditions page: private map bookmarks, saved routes with straight-line planning estimates, a scouting journal, a Deep Desert departure checklist using the reported Coriolis cycle, and opt-in expiring rescue request cards shared by unlisted member links.
- Base upkeep tools at `/upkeep`: a base-care inbox with your own water and generator alert levels, observed water-usage charts with visible gaps, per-base stockpile minimums, private container aliases and zones, inspection checklists, recurring maintenance reminders, a private blueprint revision library with comparisons, and relocation checklists. Unknown readings stay unknown and nothing performs a game action.
- Universal item finder searches your authorized backpack, base containers and vehicle cargo with permission checks, and private pinned item counters track the stacks you care about.
- Storage adds a private equipment planner: saved harvesting, combat, building and exploration loadouts with readiness checks and resupply checklists, side-by-side gear comparison, a wear watchlist with your own thresholds, reusable inventory filters, storage suggestions from your container labels and verified free slots, and observed inventory-change history from snapshots you record.
- A private market planner adds grade-specific watchlists with price alerts and cooldowns, observed price charts, a shopping basket with listed-cost and shortfall estimates, project shopping lists compared with your storage, a budget check against your read-only Solaris balance, saved filters and recent searches, player-versus-broker prices, and completed-order activity and ownership-verified sales where the Console records them.
- Customizable portal widgets with a compact personal view, saved activity views for different activities, and a Console-default theme with 66 additional themes and a custom color studio.
- Unified actionable inbox for asset needs, supply follow-ups and operation briefings, with per-feature notification preferences, quiet hours, cooldowns and snooze controls.
- A private progression planner for your linked character: goals pinned to the portal, faction and Solari savings targets, skill builds compared with verified ranks, research and recipe checklists, pinned journey objectives, an opt-in observation journal, a notebook and a return-to-game briefing.
- Private personal tasks and goals linked to items, vehicles, bases and projects, and a privacy center for voluntary profile, location, crafting and supply sharing with revocable links.
- Mobile field quick actions, an authorized keyboard command palette (Ctrl or Command + K), and freshness and outage indicators with explicit last-success timestamps on monitoring panels.
- Personal data export and erasure controls for dashboard-owned notes, plans and retained snapshots.
- Guild projects and crafting: leader-defined construction budgets with milestones and responsible members, one-click shortage resource requests without duplicates, opt-in shared stockpiles with planning-only reservations, procurement assignments, a reviewed contribution journal with correction history, separate observed-estimate/manual/delivered cost summaries, an opt-in crafting directory and commission queue with requester-confirmed handover receipts.
- Private guild collaboration tools: noticeboard, operations planner with role sign-ups, resource requests with delivery tracking, shared base directory, recruit onboarding and guild polls with verified-character voting.
- Guild operations gain waitlists with explicit seat invitations, self-reported readiness cards, role-specific briefings, private waypoints linked to the live map, convoy plans and after-action reports with screenshots and reviewed follow-up tasks. A new Logistics tab adds recurring operation templates, a timezone-aware availability board, fleet dispatch bookings for owner-published vehicles with conflict checks, and Landsraad campaign targets linked to the objectives the server reports.
- Community seasons offer a 100-level reward track, server-verified progression and permanent profile cosmetics.
- Automatic seasons now use deterministic personal plans built from an immutable enrollment baseline. Objectives are based only on verified game data, never repeat or reroll, never complete instantly from existing progress, and report limitations instead of promising impossible completion. Level-200 characters receive journey objectives only.
- Eight rotating seasonal themes drive season names, subtitles, descriptions and reward focus without repeating inside a cycle.
- Catalog-backed reward economy: every one of the 100 levels carries a reward bundle of items, Solaris and House Credits generated from the Console item catalog within per-level, per-season and currency budgets. Developer, quest, entitlement-controlled and unclassified items are excluded and unsafe plans are rejected before publication.
- Manual **Claim Reward** and **Claim All Available** deliver rewards directly with no administrator approval: server-side level, ownership, character-binding and offline checks, durable component-level claim records, a persisted send marker before every game call, exact balance and receipt verification, and no resend of uncertain or interrupted deliveries. Claims remain open after a season ends.

- Simplified Console configuration: `DUNE_API_URL` and `DUNE_API_KEY` replace `CONSOLE_URL`, `CONSOLE_API_KEY` and `ADMIN_CONSOLE_API_KEY`, and `ADAPTER_TOKEN` is renamed `DUNE_ADAPTER_TOKEN` for the Console's Discord adapter, which accepts only its own token. Dashboard authorization, privileged HTTPS/loopback transport and the retired-setting startup error are unchanged in intent. Season automation and delivery toggles were removed.

- Added illustrated objective categories, completion summaries and filtering inspired by Icehunter/dune-admin, with preserved MIT attribution and original vector artwork.

- Private guild polls: leader-published single-choice questions, local closing times, current-character voting, vote changes/withdrawals, aggregate results and early closure. Immutable published choices, atomic revisions, commit-time deadlines, bounded retention and disband cleanup protect voting without exposing voter identities in member views.

- Recruit onboarding: private guild welcome guides, rules acknowledgments, useful locations, mentor assignments and per-character checklist progress. Verified leaders review progress; changed rules/items require fresh acknowledgment/completion, with bounded storage, revision protection, retained drafts and disband cleanup.

- Shared guild base directory: members can search private locations and filter by map, purpose and archive status; verified leaders maintain contact details, access instructions and notes. Bounded storage, revision conflicts, retained drafts and disband cleanup protect coordination without changing in-game permissions or publishing blueprints.

- Guild resource requests: members can request materials, pledge exact quantities and report deliveries; requesters or leaders confirm receipt separately. Private views, partial-delivery tracking, quotas, revision conflicts and retained drafts protect coordination without moving items or currency automatically.

- Guild operations planner: leaders can schedule runs with meeting points and role capacities, while members can join, switch roles or withdraw before the start. Local-time schedules, private team lists, conflict protection, draft preservation and leader cancellation/completion controls keep guild plans organized.

- Guild noticeboard: current members can read a private daily message, priorities and pinned announcements on My guild. Freshly verified leaders can create, edit and remove posts, with conflict protection and drafts preserved after failed saves.

- New Service status page embeds the HetrixTools hosting availability report with automatic sizing and a direct-report fallback. It requires sign-in.
- New Community events page brings competitions, prize pools, schedules, entry instructions and rules together. Members can filter upcoming, current and past events; dates display in their own timezone.
- The first Base Building Competition offers 500,000 Solaris coins and a couple of new in-game items. Dates, specific item prizes and entry or judging details remain to be announced; prize listings do not award currency or items automatically.
- Arrakis Control has been rebuilt from the ground up as version 2 with a new "Modern Dune" look: deep obsidian backgrounds, muted desert-sand panels, Spice Melange amber for actions and active states, sharp corners and flat, hard shadows.
- New landing page with a custom dune-ridge identity, a responsive hero, feature illustrations and dedicated sections for players, communities and server operators. The header has a circular V2 badge; the simplified footer shows the brand and Funcom disclaimer without a version badge.
- New Market grid: a strict 5 × 5 board with 25 listings per page, search, sorting and a My listings filter. The old intelligence and buyback modules have been removed.
- New Vehicles page: the Owned / Shared switcher only appears when you have both, and disappears entirely when you have no access. Container vehicles (BP_ContainerVehicle) show cargo capacity and no longer show a fuel bar.
- New Base Marketplace: upload your own base layouts (JSON up to 2 MiB) with a title, description and required front picture, then browse, search and filter what the community has shared by map. Each base has a detail page with its pieces, a layout download and Import to my character. Owners can change the picture without changing the listing's position, or remove their listings.
- New Holdings page with runtime, water and storage gauges for every owned and shared base, blueprint download and a full-screen 3D preview.
- New Storage page: search your inventory, filter by container and switch between a grid and a list.
- New Overview page with live field conditions for Hagga Basin and the Deep Desert, the Coriolis countdown, exchange totals, a 24-hour server population chart and the Landsraad balance of power.
- New Character page with vitals, faction standing, specializations, journey progress and equipped gear.
- Guilds and My Guild have been rebuilt: browse recruiting guilds, apply with the guild's own questions, chat privately with reviewers, manage your roster and ranks, edit joining requirements, upload a logo and review applications. Application questions support short text, paragraphs, dropdowns, timezones, checkboxes and decimal-number answers.
- The Live Map now has its own page for Hagga Basin and the Deep Desert, with 2D and 3D views, searchable markers, bases, vehicles, and an optional realtime layer for online players and world objects. A 2D fallback remains available when WebGL2 is unavailable.
- Optional automatic announcement of each newly deployed release, sent once even when several servers start together.
- New public Changelog page that the announcement buttons link to, plus machine-readable release snapshots at `/api/v2/changelog` and the latest-release endpoint. Dashboard announcements link directly to that published release history.
- You can now sign in with your email and a password as well as with Discord. Choose a password after your first Discord sign-in. Sessions stay open for 30 days.
- Times are now shown in your own timezone and language, for example `Nov 7, 2026, 11:19 PM EST`, with daylight saving handled for you. Hover a time to see the full local and UTC readings. This covers the Overview "Last reading", base publish dates, guild chat and application times. Countdowns such as the Coriolis cycle and the Landsraad term still count down as durations.
- The Changelog page and the release announcements understand the grouped Patch Notes format (New Features, Improvements, Fixes and so on).
- Optional Live Chat connects the dashboard to Dune: Awakening through the existing bot-compatible game chat protocol. Choose a configured destination, read incoming player messages and send messages from your authenticated dashboard account without refreshing the page.
- Live Chat combines game, dashboard and verified Discord-relay messages in one chronological conversation. Discord relays show the relayed sender's name and a Discord-blue badge; genuine player messages keep the Game badge, even when their text imitates a Discord prefix.
- Chat history is stored in Redis Streams, with 50-message initial pages, older-message pagination, and configurable defaults of seven days and 10,000 messages per destination. Redis Pub/Sub and authenticated Server-Sent Events provide live updates and missed-message recovery.
- The standard Node.js/Pterodactyl launcher automatically starts and supervises the Chat Bridge when chat is enabled. Incoming game messages are consumed before anyone opens Live Chat, and the worker exposes local health, readiness and non-content metrics endpoints.
- RabbitMQ TLS accepts complete PEM certificates directly in `.env`, including multiline values and escaped newlines. Optional client certificates and private keys support mutual TLS; existing certificate-file settings remain supported.
- Discord profile pictures are now stored as image bytes in Redis and served through authenticated dashboard URLs across navigation, profiles and chat. Browsers no longer load pictures from Discord's CDN; missing pictures are fetched by the server and saved before being served.
- The Solaris Exchange adds a Dune-themed casino lobby, wallet, round history, fairness tools, rules. Its six game modules are The Emperor's Hand (Blackjack), The Spice Wheel (Roulette), Fate of Arrakis (Dice), Spice Harvest (Mines), Ornithopter Run (Crash) and The Great Houses (Coin Flip).
- Casino wagers use real in-game Solaris through a Redis-backed wallet, with exact-integer balances, reserved wagers, idempotent settlement, committed server seeds and configurable wager and payout ceilings. Deposits, withdrawals and wagering remain disabled by default; live money movement requires deployment-specific verification before enabling it.

### Community Contributions

- The appearance studio includes 66 theme choices from PR #298, with its upstream MIT credit and separate swatch-data terms preserved.
- Illustrated season objective categories and vector artwork were inspired by Icehunter/dune-admin and retain the upstream MIT attribution.
- Restart, health and backup integrations use Red-Blink's Dune Console API documentation and structured response contracts; unsupported evidence remains explicitly unavailable.

### Improvements

- Live maps have separate navigation destinations and a legend that follows the layers present in each reading.
- `npm run env:migrate` updates an existing `.env` automatically: it renames replaced variables, removes retired ones, appends new ones as commented placeholders, keeps a timestamped backup and never prints values. It also runs before `npm run dev` and `npm start`.
- Console configuration simplified to `DUNE_API_URL`, `DUNE_API_KEY` and `DUNE_ADAPTER_TOKEN`, replacing `CONSOLE_URL`, `CONSOLE_API_KEY`, `ADMIN_CONSOLE_API_KEY` and `ADAPTER_TOKEN`. Production refuses to start on the retired names without replacements. The Pterodactyl egg exposes the new variables as hidden secrets.
- Console-style desktop and mobile polish with shared button, card, menu and control helpers used across seasons and personalization.
- Redis integration and Cluster recovery coverage expanded, including baseline, claim and delivery records on real standalone and six-node Cluster targets.
- All coding-agent guidance now lives in one `AGENTS.md`; the per-tool rule folders and companion files were removed.
- Component, accessibility and responsive coverage expanded across Chromium, Safari, iPhone and Android projects.

- Redis Cluster verification runs on V2 pushes using three masters and three replicas, retaining test logs and final topology. Expanded real-Redis coverage exercises transfer concurrency, uncertainty/reconciliation, multi-page recovery and interrupted round settlement after reconnecting. Cluster pool connections no longer inherit a standalone database selection, and pool shutdown now closes every connection.

- Final release-audit coverage checks 25 member routes at six desktop/tablet/mobile widths, WCAG 2.0/2.1/2.2 AA automation, keyboard navigation and reduced motion. Improved small-screen base upload and fairness forms, readable secondary text, loading announcements and unavailable gauge semantics. Added sanitized production-build screenshots for the landing page, overview, casino, Blackjack, sound settings and navigation.

- Signed-in visitors now see Open dashboard actions instead of Discord sign-in prompts. Signed-out topbars show only the brand and Sign in, including mobile.
- Discord release and progress announcements now use the main bot token and Components V2 containers instead of webhooks. Published community events announce automatically, update their existing posts, and report pending or uncertain outcomes accurately.
- Large changelog announcements split complete notes and categories across numbered Discord messages instead of silently clipping the release. Oversized individual notes continue across parts, announcements exceeding the 50-message limit are rejected before sending.
- Event announcements recover known failures through a non-overlapping background scan. Unpublishing replaces an existing announcement with a withdrawn notice without exposing private draft changes; event saves remain separate from Discord delivery outcomes.
- Shared Discord announcement tracking uses Redis leases and persisted send intent. Unchanged messages are not reposted, rate limits back off, and an uncertain first creation is not blindly retried after a timeout or restart.
- Console logs now use aligned severity and service columns, distinct Redis and Chat Bridge colors, and readable metadata rows instead of inline JSON. Audit console entries share that style, with clear sign-in/sign-out messages, colored outcomes and correlation IDs. Secret filtering and structured Redis audit records are preserved; console log shippers must adapt to the readable format.
- Chat Bridge status is now one concise line: idle connections say they are waiting for messages; active summaries show received and saved totals, with exceptional counters only when present. Identical summaries stay quiet, outages and backpressure produce warnings, and full diagnostics remain available at DEBUG and the metrics endpoint.
- Repeated Redis pool connection setup is now DEBUG-only, keeping routine startup output shorter. Setting `NO_COLOR` disables ANSI colors, and redirected startup output is no longer cleared like an interactive terminal.
- The public Changelog now has a wider release journal, category cards, counts, search across all notes, category filters and expandable previews. Inline code and emphasis remain safely rendered as text-based React elements.
- Existing signed-in sessions now fetch missing Discord server nicknames automatically, without signing out. Failed optional profile refreshes back off for five minutes; normal authorization checks and session revocation remain enforced.
- The landing page now uses local dashboard, map and guild illustrations instead of presenting sample telemetry as live data. Feature descriptions link to their dashboard pages, and the hero and closing actions follow the current session.
- Pages are now rendered on the server and shared data is cached briefly, so many members opening the same page cost one request to the game server instead of many.
- Read limits protect the dashboard: 120 reads per minute per connection and 2,400 per minute overall (adjustable with `API_GLOBAL_READ_LIMIT`).
- Prices, stock and other very large numbers are kept exact and formatted only when they are shown.
- Search, sorting, filters and paging on the Market, Base Marketplace and Storage pages live in the address bar, so every view can be bookmarked and shared.
- Better accessibility: a skip-to-content link, keyboard-friendly navigation, readable gauge values for screen readers and every animation switched off when your system asks for reduced motion.
- Redis now uses ioredis and can run on a Redis Cluster by setting `REDIS_CLUSTER_NODES`. All multi-key storage operations use hash-tagged keys so they work on a cluster.
- Link previews for the dashboard now come from the page metadata, using your public `APP_URL`.
- Release notes use the new Patch Notes format, and the release workflow publishes the section that matches the package version.
- Signed-in pages now use up to 1,600 pixels of width instead of a narrow centred column, and the Overview is a responsive grid: spice conditions and your character, the four summary cards, then server population and the Landsraad. Summary numbers line up in columns and small labels were enlarged for readability.
- The spice conditions card now shows the Coriolis countdown and the last reading as two clear figures, and the Server rhythm card says in words when nobody was online instead of drawing a flat line.
- The footer is now just the Arrakis Control mark and "Fan-made. Not affiliated with Funcom." with no links.
- The code is now organised by feature (`src/features/…`) with shared pieces in `src/components`, `src/server` and `src/lib`, and automated tests enforce the layout, the browser/server boundary and the root-file list. The guides for this are in `docs/architecture/`.
- Many more automated tests now cover the market, vehicles, sign-in, client addresses, Redis Cluster behaviour and session re-checks.
- Live Chat uses a responsive message layout with your messages on the left and other senders on the right. Dashboard account IDs determine dashboard authorship. Game, Discord-relay and legacy messages are grouped visually using your linked character name and Discord username, display name or server nickname; name matches affect presentation only and never authorize account operations. Profile photos, source badges, date separators, timestamps and a clearer composer make conversations easier to follow on desktop and mobile.
- Chat keeps your place when older history is loaded, offers a jump to new messages when you have scrolled up, and bounds the messages retained by a long-running browser tab. Destination switches discard stale history, sends and subscriptions from the previous destination.
- Public chat publication status now reads `Sent`, `Sending`, `Not sent` or `Unconfirmed`, with infrastructure names kept out of the page. Sent means the submission was accepted; it does not claim that the game displayed it.
- Confirmed chat publish failures receive up to three total attempts with short delays and one stable message ID. After the final failure, the message leaves the shared conversation and appears only to its sender in a private `Not sent` notice with a `Dismiss message` button.
- RabbitMQ publisher connections and channels are reused. Broker and worker recovery use bounded backoff, restore consumer bindings after reconnecting, and shut down with the dashboard on SIGINT or SIGTERM.
- The dashboard consumer uses its own broker-generated exclusive queue, matching the existing game broker's permissions without competing with the Discord bot or requiring named dead-letter exchanges. Queue count, message age, prefetch and processing retries are bounded.
- Discord avatar storage uses a Cluster-compatible, bounded cache of up to 512 images, least-recently-used eviction and a 30-day inactivity expiry. Retained images remain available during Discord outages, and avatar hash changes select a new image automatically after account re-verification.
- Marketplace ownership now supports HMAC-based owner keys, with a migration tool for older listings. Publishing, deletion, storage accounting and quota checks are atomic in Redis.
- Full-screen base previews and map models share their building catalogue, terrain and native transforms, including material layers and pentashield coverage. Rendering is limited to nearby models, with disposal when views or selections change.
- Documentation is consolidated under `docs/`, covering setup, configuration, features, APIs, integrations, security, operations, migration and troubleshooting. Repository inventories, placement rules and AI-tool adapters share one authoritative project contract.
- GitHub Actions now validates quality, documentation, assistant configuration, workflow security and dependencies. Browser verification runs across four CI shards, production smoke runs alongside it, and separate disposable Redis suites cover standalone and Cluster behaviour.
- Release automation requires successful CI for a stable version already on `main`. It publishes the exact source archive, a SHA-256 checksum and a Pterodactyl egg; the installer validates the archive and fails closed on missing or invalid integrity information by default.
- Solaris transfers require a fresh linked-character check and an offline character. A Console adjustment must confirm the exact currency, amount, offline state and expected resulting balance before wallet settlement; unclear outcomes are quarantined rather than automatically retried. Recovery handles interrupted reservations and round settlement without granting duplicate balance.

### Fixes

- Participant counts in season totals now start at a member's first recorded activity instead of when tracking creates an empty record.
- Existing character levels and completed journeys no longer complete a new season immediately.
- Inventory readings reset when the account context changes, tablet actions wrap, viewed chat receipts are verified, and command navigation stays inside desktop breakpoint bounds.
- Base upload grids and labels no longer overflow on narrow screens, and the storage grid fits phone screens.
- Seven-tab guild navigation fits its width and season browser fixtures are isolated across CI shards and retries.

- Changelog counters distinguish release updates from their individual changes, so version 2 is shown as one update. Selected text uses a visible blue highlight for copying.
- Restored the shared Obsidian, Sand and Spice CSS color variables so primary buttons, focus rings and feature styles consistently resolve their intended colors.
- Header controls and branding now adapt to narrow screens while retaining usable touch targets. Navigation adapts to narrow screens without horizontal overflow.
- Fixed Redis Cluster node lists written with IPv6 addresses being read with the wrong host and port.
- A Discord outage or rate limit while re-checking a password login is no longer treated as a revoked Discord connection.
- The Market loading grid now scrolls inside the mobile workspace instead of pushing the whole page wider than the screen.
- Chat delivery updates no longer try to append an existing Redis Stream ID. Separate expiring delivery-state records are overlaid on history, so a state change cannot collide with a stored message or leave it permanently pending.
- Browser network failures and lost publish confirmations now remain `Unconfirmed`, rather than being reported as a definite failure. Uncertain sends are never retried automatically; a deliberate status check reuses the original idempotency key.
- Retried or concurrent requests for the same chat message no longer start another publish sequence. Redelivered incoming events are deduplicated atomically before live notification.
- SSE reconciliation refreshes unresolved delivery states, protects against stale events overwriting newer states, subscribes before loading history and cleans up listeners when clients leave. Streams remain the durable recovery source when Pub/Sub notifications are missed.
- Invalid, expired or cross-destination Stream records are rejected on history and reconciliation reads, while pagination cursors still advance past them. Late events from a previous destination cannot leak into the newly selected conversation.
- The receive worker no longer fails while attempting to declare a custom dead-letter exchange that the existing game broker does not permit. Its outgoing envelope, exact case-sensitive routing keys and AMQP properties remain compatible with the reference bot.
- Authenticated profile images now use a consistent initials fallback if Redis storage or image loading is unavailable, instead of leaving a broken image in navigation, profiles or chat.

### Security

- Only the poker Activity page may be framed, and only by Discord; every other page stays unframeable. Activity sign-in verifies the member role and the Activity instance with Discord.
- Season progress, claims and deliveries are bound to canonical pawn and controller IDs, use atomic CAS records, and never accept client-supplied evidence, amounts or recipients.
- The Discord adapter token is separate from the Console API key, and privileged Console transport requires HTTPS or loopback.
- Moderator, event-reviewer and backup-viewer roles are independently verified against current Discord guild membership and fail closed. Case evidence, event judging and backup evidence never inherit guild-leader, administrator or each other's permissions.

- Members who leave the Discord server or lose the required role are now signed out within 30 minutes. If Discord cannot be reached, a session stays valid for up to 6 hours after its last successful check.
- Password sign-in re-checks the Discord guild and role every time. Passwords are hashed with scrypt, Discord refresh tokens are encrypted before they are stored, and only a Discord-verified email can be linked to an account.
- Password sign-in is limited per email, per connection and per email-and-connection pair.
- Rate limits now trust only the address your reverse proxy appended to `X-Forwarded-For`, so a forged header can no longer pick a different limit bucket. Set `TRUSTED_PROXY_COUNT` to the number of proxies in front of the dashboard (default 1, use 0 when exposed directly).
- Uploads are counted while they stream in, pictures are identified by their contents rather than their file name, and every new change request checks that it comes from the dashboard itself.
- Discord announcement requests disable automatic mentions, use a fixed HTTPS Discord API origin, refuse redirects and verify that configured channels belong to the dashboard's Discord guild. Bot tokens and raw provider errors never enter the browser or announcement previews.
- Guild settings, roster changes and application decisions require freshly verified linked-character leadership. Review leases, generation checks and idempotency protect concurrent decisions and reapplications; private conversations remain restricted to their intended participants.
- Chat history, send and SSE endpoints independently require a session and a configured destination. Sends enforce same-origin checks, bounded text and per-member and per-destination rate limits; chat content is rendered as text.
- RabbitMQ certificate-chain and hostname verification remain enabled. Inline PEM takes precedence over file paths; malformed certificates, incomplete client identities and incompatible keys fail safely without logging certificate contents, private keys, passwords or credential-bearing connection URLs.
- Avatar downloads use a fixed HTTPS Discord endpoint with no redirects, no forwarded session credentials, a five-second timeout, strict PNG checks and bounded image sizes. Authenticated cache misses have per-member and deployment-wide limits, and concurrent downloads are capped.
- The browser Content Security Policy no longer allows Discord's CDN as an image origin. Profile image responses are private, no-store, protected by `nosniff` and restricted to same-origin use.
- Security audit events are redacted and bounded, and session indexes support revocation without exposing raw session tokens. Workflow permissions, action pins and release-source checks limit privileged automation to trusted release paths.
- Casino routes derive wallet ownership from the session and keep unrevealed game state on the server. Uncertain currency adjustments are never automatically repeated, and uncertain transfers are quarantined.
- Startup warns when `DUNE_API_URL` uses plain HTTP on a public host, because the Console API key would travel unencrypted. Poker Activity sign-in is limited per Activity as well as per address, so players behind Discord's proxy do not share one small budget. The 2026-11-26 launch audit is in `docs/security/audit-2026-11-26.md`.

### Privacy

- Marketplace ownership uses an opaque publisher key rather than exposing the account ID as the listing's owner key.
- Your email address stays on the server and is never sent to your browser.
- Loading a profile picture no longer connects the member's browser directly to Discord's CDN. The dashboard server downloads a missing image once for its cache and serves subsequent requests from Redis while it remains retained.
- Pending, failed and uncertain dashboard chat payloads are excluded from shared history and SSE. Final failures remain local to the sender's open conversation; dismissing a notice does not send a deletion or retry request. Bounded internal records remain for idempotency and reconciliation.
- Chat operational logs, health checks and metrics omit message bodies and broker credentials. Inline TLS private keys are never written to temporary certificate files.
- Community event drafts are excluded from member pages and read APIs. The Discord bot token stays server-side.

### Removed

- The dashboard no longer posts changelogs to Discord; the Arrakis Control bot is the only changelog publisher and reads `/api/v2/changelog`. `CHANGELOG_CHANNEL_ID` and `CHANGELOG_AUTO_ANNOUNCE` were removed. Community event announcements are unchanged.
- The Overland map page, navigation entry and image: the Console reports neither points of interest nor a live position for it.
- The administrator workspace, administrator APIs, associated configuration and manual reconciliation interfaces. Scoped server-side workers handle recovery and quarantine uncertain outcomes.
- The tool-specific project guide and its validation; shared coding-agent instructions live in `AGENTS.md`.
- The More navigation menu, the per-tool agent rule folders (Cursor, Windsurf, Cline, Roo, Continue, Codex, Copilot), the Codex, Kimi and Gemini companion files and the retired `CONSOLE_*`, `ADMIN_CONSOLE_API_KEY` and `ADAPTER_TOKEN` variables.

- Root Docker build, Compose and ignore files, container entrypoint scripts and the custom application image. Releases use the standard Pterodactyl Node.js runtime, and optional chat starts through the existing Node.js launcher without an additional required process manager.
- The second navigation row that used to sit under the top bar.
- Seasonal calendar themes and the Announcify announcement widget.
- The Discord link-preview card module, replaced by standard page metadata.
- The single-page portal with its `?view=` switcher, replaced by separate pages with their own addresses.
- Technical broker names and routing keys have been removed from the public chat presentation, and failed sends no longer remain as shared conversation entries or offer an automatic resend action.
- Changelog webhook delivery and its URL setting have been replaced by the shared Discord bot token and configured channel IDs. Existing webhook-owned posts are not claimed or edited by the bot.
- Casino demo credits and refill flows have been removed; the Exchange uses real Solaris and its explicit server-side enablement gate.

### Upgrade Notes

- Set `MODERATOR_DISCORD_ROLE_IDS` only for the moderator case workspace and `EVENT_REVIEWER_DISCORD_ROLE_IDS` separately for event-submission review and judging. Each requires current Discord guild-role verification and grants no other privileges.
- Set `BACKUP_VIEWER_DISCORD_ROLE_IDS` to the separate Discord roles permitted to view backup status, and grant the Console key the `backups:read` scope. The configured Discord bot must be able to read guild members.
- Set `AUTH_SECRET` to at least 32 random characters. It is required in production.
- In the Discord developer portal, change the OAuth2 redirect URI to `<APP_URL>/api/auth/callback/discord`.
- With the dashboard stopped, run `npm run redis:rekey` for a dry run and `npm run redis:rekey -- --apply` to rename existing Redis keys, then start version 2. Move data to a cluster only afterwards.
- Everyone is asked to sign in again once after the upgrade.
- To enable Discord announcements, set the server-only `DISCORD_BOT_TOKEN`, `CHANGELOG_CHANNEL_ID` and `COMMUNITY_EVENTS_CHANNEL_ID`. The existing main bot can be reused; no additional bot process or Gateway session is required. Remove the obsolete `CHANGELOG_WEBHOOK_URL` setting. Optionally set `CHANGELOG_AUTO_ANNOUNCE=true`; its first run records the current release as a baseline rather than replaying old releases.
- Give the bot View Channel, Send Messages and Read Message History in the configured text or announcement channels. Both channels must belong to `DISCORD_GUILD_ID`; a public HTTPS `APP_URL` supplies announcement links. Keep the token out of Git and logs and enter it through the hidden secret setting when using the Pterodactyl egg.
- Every stable release now attaches a ready-made Pterodactyl egg (`egg-arrakis-control-dashboard.json`) to its GitHub Release. The egg downloads the latest release and builds it in `/home/container`; the host supplies `SERVER_PORT`.
- Use Node.js 22 or newer. Build with `npm run build` and start with `npm start`; `npm run dev` retains the development launcher. Docker is not required.
- Keep `OWNER_KEY_SECRET` stable and separate from other credentials before retaining published marketplace listings. Review `npm run marketplace:rekey` and the migration guide before changing existing owner keys; legacy keys remain accepted until migrated.
- To enable Live Chat, configure `CHAT_ENABLED=true`, `RABBITMQ_URL`, `CHAT_BRIDGE_FUNCOM_ID` and `CHAT_SERVERS` with exact case-sensitive map keys. The launcher starts the worker automatically; `npm run chat:bridge` is a standalone diagnostic command and must not run beside that supervised worker.
- The chat broker account needs the existing `chat.map` exchange and permissions for broker-generated `amq.gen-*` queues, bindings and publishes. `CHAT_BRIDGE_QUEUE` is retained only for compatibility and is ignored; no named dashboard dead-letter resources need to be created.
- For RabbitMQ TLS, use `amqps://` with inline `RABBITMQ_TLS_CA`, optional paired `RABBITMQ_TLS_CERT` and `RABBITMQ_TLS_KEY`, or their `_PATH` alternatives. `RABBITMQ_CA_FILE` remains a legacy CA-file fallback. Trust the issuing CA, or an explicitly trusted self-signed server certificate; a server certificate is not a client identity. Use a hostname matching the certificate and keep verification enabled.
- Set `CHAT_DISCORD_BOT_FUNCOM_ID` only to the trusted relay bot's exact Funcom ID to enable Discord attribution. Quote environment values containing `#`. Redis supplies the existing avatar cache automatically; no image directory or new avatar environment settings are required.
- Existing Redis chat history survives dashboard restarts while retained, but the exclusive RabbitMQ receive queue does not collect an offline backlog. Messages sent while no dashboard consumer is connected cannot be recovered from Redis unless they were previously persisted. Publisher confirmation is not proof of in-game delivery.
- Community events initialize the first competition once per Redis store and retain edits across restarts. Published events are considered for automatic Discord announcements at startup and after saves; configure the bot and channel before enabling this behavior in production.
- Keep `CASINO_SOLARIS_ENABLED=false` until the transfer and reconciliation workflow has been independently verified for your deployment. Review `CASINO_MAX_WAGER` and `CASINO_MAX_PAYOUT` before enabling real wagers; there is no demo-money fallback.
- These notes describe the implemented code, not a claim that every integration is production-verified. Live game delivery, disposable standalone/Cluster Redis scripts, Discord channel permissions and real Solaris transfers require their respective infrastructure checks. See the feature and progress guides under `docs/` for remaining limitations.
