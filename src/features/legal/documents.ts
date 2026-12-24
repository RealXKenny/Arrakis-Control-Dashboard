/**
 * The Terms of Service and Privacy Policy for the dashboard and the Discord bot, served at `/terms` and
 * `/privacy-policy` (public, no sign-in) so the bot's Discord application listing can link them.
 *
 * Every statement here describes what the code actually does. When a feature starts storing or sending something
 * new, update the matching section and `LEGAL_UPDATED`. Browser-safe: plain data, no server imports.
 */

/** ISO date of the last change to either document. */
export const LEGAL_UPDATED = '2026-12-23';

/** A paragraph, or a bulleted list when it is an array. `**bold**` lead-ins are rendered as strong text. */
export type LegalBlock = string | readonly string[];

export type LegalSection = { readonly id: string; readonly heading: string; readonly body: readonly LegalBlock[] };

export type LegalDocument = {
  readonly slug: 'terms' | 'privacy-policy';
  readonly title: string;
  readonly summary: string;
  readonly sections: readonly LegalSection[];
};

/** The operator's contact address, shown on both pages. */
export const LEGAL_CONTACT_EMAIL = 'support@crimson-skies.org';

const CONTACT = `Questions, requests and reports go to the server staff: email ${LEGAL_CONTACT_EMAIL}, or open a support ticket in our Discord server. We answer from the Discord account or email address you write from, so we never need your password or a copy of your ID.`;

export const TERMS_OF_SERVICE: LegalDocument = {
  slug: 'terms',
  title: 'Terms of Service',
  summary:
    'The rules for using the Arrakis Control dashboard and the Arrakis Control Discord bot on this Dune: Awakening community server.',
  sections: [
    {
      id: 'about',
      heading: 'About these terms',
      body: [
        'Arrakis Control is the website dashboard and the Discord bot run by the staff of this Dune: Awakening community server (“we”, “us”). These terms apply when you sign in to the dashboard, use the bot in our Discord server, or play on our game server through features they provide (the “Service”).',
        'By using the Service you agree to these terms and to our Privacy Policy. If you do not agree, do not use the Service.',
        'Arrakis Control is a community project. It is not made, endorsed or supported by Funcom, Legendary Entertainment, Discord or the Dune rights holders. Dune: Awakening and all related names, logos and game content belong to their owners.',
      ],
    },
    {
      id: 'eligibility',
      heading: 'Who can use it',
      body: [
        'You need a Discord account in good standing and you must meet Discord’s minimum age in your country. Most dashboard pages also require membership of our Discord server, and some require a game character linked to your Discord account.',
        'You also remain bound by Discord’s Terms of Service and Community Guidelines and by the game’s own terms. Nothing here replaces them.',
      ],
    },
    {
      id: 'account',
      heading: 'Your account',
      body: [
        'You sign in with Discord, or with the email and password you set after a Discord sign-in. Keep your password and your Discord account secure; you are responsible for what is done through them.',
        'Do not share your account, sign in as someone else, or link a game character that is not yours. Staff tools are for staff only, and staff access follows your Discord roles.',
        'You can sign out of one device or every device from the Sessions page at any time.',
      ],
    },
    {
      id: 'conduct',
      heading: 'Acceptable use',
      body: [
        'Follow our Discord server rules everywhere the Service reaches: the dashboard, bot commands and panels, the game chat bridge, tickets, applications, the marketplace, guild pages, event galleries and every other place you can post. In particular, do not:',
        [
          'harass, threaten, impersonate or post hateful, sexual or otherwise harmful content about anyone;',
          'post someone else’s personal information, or content you do not have the right to share;',
          'spam, advertise, scam other players, or misuse reports, tickets or applications;',
          'exploit bugs, automate requests, scrape, overload, probe or try to get around rate limits, permissions or security controls;',
          'use the Service to cheat in the game or to break the game’s terms.',
        ],
        'If you find a security problem, tell staff privately instead of using it.',
      ],
    },
    {
      id: 'content',
      heading: 'What you post',
      body: [
        'You keep ownership of what you write, upload or publish. You give us permission to store, display, relay and moderate it as needed to run the Service; for example, a game chat message is shown in Discord and on the dashboard, and a guild post is shown to that guild.',
        'Answers you give in public Discord channels can be learned by the bot’s chatbot and repeated, in your own words with a link back, to someone who asks a similar question. You can stop this with /chat optout, as described in the Privacy Policy.',
        'You may ask the bot’s chatbot questions in Discord or, where it is switched on, by starting a game chat message with “Arrakis”. Its answers can be wrong; check anything that matters.',
        'The Streaming page and the bot’s live alerts show public streams from Twitch. That content belongs to its creators and follows Twitch’s own terms.',
        'When someone posts a link to a thread or message in our Discord server, the bot may show a preview of it, including the message’s text, but only where everyone who can see the preview could already read the original.',
        'Staff may remove content and act on reports. Report verdicts recorded through the bot are kept as records; they never punish anyone automatically.',
      ],
    },
    {
      id: 'virtual-items',
      heading: 'Solaris, the bank, prizes and games of chance',
      body: [
        'Solaris, bank balances, bounties, prizes, achievements, login rewards, advent gifts and casino chips are in-game or community items. They have no real-money value, cannot be bought from us, and cannot be exchanged for money. Never buy or sell them for real money.',
        'The casino uses in-game currency only and exists for fun. Rewards are delivered only when their rules are met (for example, while you are offline in the game), and we never resend a payment we cannot confirm. Staff may correct balances or rewards that came from a bug, an exploit or a mistake.',
      ],
    },
    {
      id: 'donations',
      heading: 'Donations',
      body: [
        'Donations through Ko-fi are voluntary support for running the servers. They do not buy in-game items, ranks, rewards or any other advantage, and they are handled by Ko-fi under its own terms.',
        'When a donation is public on Ko-fi, the bot may thank you by name in our Discord server, with your message and your Discord account if you connected it on Ko-fi. Make the donation private on Ko-fi to stay anonymous.',
      ],
    },
    {
      id: 'moderation',
      heading: 'Moderation and enforcement',
      body: [
        'Staff may warn you, time you out or ban you from the dashboard, the Discord server or the game server, remove content, or restrict features when these terms or our rules are broken, or when it is needed to protect players or the Service. Serious cases may be reported to Discord.',
        'The bot also removes accounts that post in its trap channel, because spam bots and hacked accounts do. If that happened to you by mistake, contact staff.',
      ],
    },
    {
      id: 'availability',
      heading: 'Availability and changes',
      body: [
        'The Service is run by volunteers and is provided “as is” and “as available”. Features may change, pause or end, game data may be late or wrong, and the game server restarts on a schedule and sometimes without warning. We do not promise that any feature, reward or piece of data will always be available.',
        'To the fullest extent the law allows, we are not liable for lost progress, items, Solaris or other losses arising from your use of the Service. Nothing here limits rights that the law does not allow us to limit.',
      ],
    },
    {
      id: 'ending',
      heading: 'Ending your use',
      body: [
        'You can stop using the Service at any time: sign out, leave the Discord server, and use the Personal data page or a support ticket to ask for your data to be removed, as the Privacy Policy explains.',
      ],
    },
    {
      id: 'governing-law',
      heading: 'Governing law',
      body: [
        'Arrakis Control is run from West Virginia, United States. These terms are governed by the laws of the State of West Virginia and applicable United States federal law, without regard to conflict-of-law rules. Nothing here takes away protections that the law of the country you live in gives you and that cannot be waived.',
      ],
    },
    {
      id: 'changes',
      heading: 'Changes to these terms',
      body: [
        'We may update these terms. The date at the top of this page shows the latest version, and important changes are announced in our Discord server. Continuing to use the Service after a change means you accept the new terms.',
      ],
    },
    { id: 'contact', heading: 'Contact', body: [CONTACT] },
  ],
};

export const PRIVACY_POLICY: LegalDocument = {
  slug: 'privacy-policy',
  title: 'Privacy Policy',
  summary:
    'What the Arrakis Control dashboard and Discord bot collect, why, who else sees it, how long it is kept, and the controls you have.',
  sections: [
    {
      id: 'who',
      heading: 'Who we are',
      body: [
        'Arrakis Control is the website dashboard and the Discord bot run by the staff of this Dune: Awakening community server. The staff operate the dashboard, the bot, their databases and the game server, and are responsible for the data described here.',
        'We do not sell your data, show ads, or use analytics or tracking services. The dashboard loads no third-party scripts except the optional Ko-fi donation button described below.',
      ],
    },
    {
      id: 'discord-account',
      heading: 'Your Discord account and sign-in',
      body: [
        'When you sign in with Discord we ask for three permissions: identify (your Discord user ID, username, display name and avatar), email (your Discord email address) and guilds.members.read (your roles in our Discord server, used to check membership and staff access).',
        [
          '**Account record:** your Discord user ID, your email address if Discord has verified it, and the time the account was created. The email is used only as your login name for email and password sign-in; we do not send you email.',
          '**Password:** if you set one, we keep only a salted scrypt hash, never the password itself.',
          '**Discord token:** the refresh token Discord gives us, encrypted, so your roles can be re-checked without asking you to sign in again.',
          '**Avatar:** a copy of your Discord avatar in a cache that expires after 30 days without use, served only to signed-in members.',
          '**Sessions:** a session cookie that lasts 30 days or until you sign out, and a device list showing a coarse device label and sign-in and last-used times. We do not keep your IP address or full browser details in that list.',
          '**New sign-in alerts:** a device cookie with a random value that lasts up to 400 days, so we can tell a browser you have signed in on before. We keep only a scrambled copy of it tied to your account, with your first and last sign-in times on that browser, for 400 days after your last sign-in there. When you sign in on a new browser, your inbox gets an alert with its coarse device label and, if our hosting reports it, the country you signed in from; the alerts are kept for 30 days. We do not keep your IP address.',
        ],
      ],
    },
    {
      id: 'game-data',
      heading: 'Your game character',
      body: [
        'When your Discord account is linked to a character on our game server, the dashboard and bot read that character’s data from the server’s administration console: names and IDs, stats and progression, playtime, PvP kills and deaths, guild, bases, vehicles, inventories and in-game currency. This data comes from our own game server, not from you or from Discord.',
        'It is used to show you your own holdings and progress and to run community features. Leaderboards, rankings, weekly races, guild wars, the hall of fame and the bounty board show character names and scores to other members. Character IDs are kept on the server and are not shown to other members.',
        'Your live position on the map is shown only to you, with two exceptions. Staff (moderators and above) can find any online player on the live map for moderation checks. If you switch on “Share my position with my guild”, members of your current guild can find and follow you on the live map; this ends after 12 hours, when you switch it off, or when you leave the guild. Positions are read live from the game server and are not stored.',
      ],
    },
    {
      id: 'dashboard-content',
      heading: 'What you create on the dashboard',
      body: [
        'We store what you choose to save or publish so the feature can work, for example:',
        [
          'personal notes, tasks, plans, progression goals, saved views, saved map layer sets, portal layout, whether you finished or skipped the dashboard tour, pinned items and notification settings;',
          'sharing cards and their expiring member links, marketplace listings, base and blueprint shares;',
          'guild applications, posts, polls, operations, logistics and resource requests;',
          'event sign-ups, attendance and gallery submissions (images are re-encoded before they are stored);',
          'your private “My events” calendar link, if you create one (we keep a fingerprint of it and an encrypted copy so you can see it again; anyone you give the link to can see the events you joined until you reset or turn it off, and it ends after 90 days without use);',
          'help requests and their chat, player reports and moderation cases;',
          'player bank balances, transfers, trades and auctions, Solaris rewards and claims, bounties, casino history, achievements and login streaks;',
          'chat messages you send to the game from the dashboard;',
          'pictures and videos staff attach to announcements, which the bot posts in Discord.',
        ],
        'If you turn on browser push notifications, we keep the push subscription your browser gives us so we can send them. Colour themes, sound and similar display settings are kept in your own browser’s local storage, as is the list of inbox alerts that have already popped up, so each one appears once. If you install the dashboard as an app, it keeps a copy of your last visit to the Portal, Holdings and Base upkeep pages on that device so it can show them without a connection; signing out deletes the copy. Your text size and reduce motion choices are saved on your account, and in a cookie on your browser, so they follow you to your other devices.',
      ],
    },
    {
      id: 'chat',
      heading: 'Game chat',
      body: [
        'Game chat is relayed between the game, our Discord server and the dashboard. Messages, the speaking character’s name and the channel are kept in a limited rolling history so members can read recent chat. Messages you post in a bridged Discord channel are shown in the game, and game messages are posted in Discord. Where the game chat assistant is switched on, a message starting with “Arrakis” is read by the bot’s chatbot and answered in the same chat.',
      ],
    },
    {
      id: 'bot',
      heading: 'The Discord bot',
      body: [
        'The bot stores what it needs, in its own database, for the features our server uses:',
        [
          '**Message log:** for moderation, the bot records messages posted in our Discord server: content, author, channel, attachments and embeds, and the history of edits and deletions. Staff use this log to investigate reports and removed messages.',
          '**Chatbot:** questions and answers it learns from public channels (never private channels or threads), the Discord IDs of the people involved, and a small “rapport” score for how it gets on with you. Answers are repeated in the original words with a link back.',
          '**Answer ratings:** where 👍 and 👎 are switched on, nothing is kept until you press one. Then the question, the answer, your rating, your Discord ID, where the answer was posted and the time are kept, and staff can read them to improve the chatbot.',
          '**Community levels:** XP, message counts, voice minutes and level achievements.',
          '**Tickets and applications:** what you enter in a support ticket or staff application, any linked character name, and the staff decision. When a ticket closes, a transcript of its channel is kept on the dashboard, where only you and staff can read it, and the staff archive post links to it.',
          '**Other features:** player reports and their verdicts, reminders you set, giveaway entries, suggestion posts, voice room settings, music queues, self-assigned roles, your preferred bot language, and records of accounts removed by the spam trap.',
        ],
        'The chatbot and the bot’s translations run their AI model inside the bot. Your messages are not sent to an outside AI service.',
      ],
    },
    {
      id: 'donations',
      heading: 'Donations',
      body: [
        'When you donate or subscribe through Ko-fi, Ko-fi tells the dashboard about the payment. We keep the type, amount, currency and membership tier. For a public payment we also keep your Ko-fi name, your message and your Discord account if you connected it on Ko-fi, and the bot posts a thank-you in our Discord server. For a private payment the name, message and Discord account are dropped and only the amount counts toward the month’s total. We never keep your email address, shipping address or Ko-fi transaction details. Payment records are kept for 400 days.',
      ],
    },
    {
      id: 'security-logs',
      heading: 'Security and audit logs',
      body: [
        'To protect accounts and the Service, the dashboard keeps a bounded audit log of sign-ins, staff actions and sensitive changes. An entry can include your Discord ID, the action, the time and your network address (an IPv4 address or the first half of an IPv6 address). Rate limits briefly count requests per account and per network address.',
      ],
    },
    {
      id: 'sharing',
      heading: 'Who else receives data',
      body: [
        'We do not sell or rent personal data. Data leaves our own systems only in these cases:',
        [
          '**Discord**, which hosts our server, delivers bot messages and handles sign-in under its own privacy policy.',
          '**Look-ups you ask for:** when you ask the chatbot something it cannot answer itself, the search words are sent to the Dune: Awakening wiki, the Dune wiki, Steam, DuckDuckGo or Wikipedia. Weather questions send the place name to Open-Meteo. These requests come from the bot, not from your device, and do not include your Discord identity.',
          '**Google Translate:** when the bot cannot translate a message itself, it offers an “Open in Google Translate” button. Pressing it opens the message text on Google’s site in your browser; nothing is sent until you press it.',
          '**Twitch:** to show who is live, the dashboard and bot ask Twitch for public stream and channel information using our community’s channel list and the game’s name. No member data is sent, and the dashboard fetches the pictures itself, so opening the page does not connect your browser to Twitch.',
          '**Music:** songs you request are searched for and streamed through our music server from the source you choose.',
          '**Ko-fi:** if the donation button is shown, your browser loads it from Ko-fi, which then sees your visit like any website you open. Payments are handled entirely by Ko-fi.',
          '**Push notifications** pass through your browser maker’s push service.',
          '**Staff and other members** see what each feature is designed to show them, for example your posts, leaderboard names or a card you choose to share. The owners who run Arrakis Control can also read the stored dashboard and bot records through a read-only database viewer, with passwords, tokens and sign-in data hidden; each look is recorded in the audit log.',
          '**Legal reasons:** we may disclose information if the law requires it or to protect players from serious harm.',
        ],
      ],
    },
    {
      id: 'retention',
      heading: 'How long we keep it',
      body: [
        [
          'Sessions end after 30 days or when you sign out.',
          'Audit log entries are kept for 90 days, and older entries are removed sooner when the log is full.',
          'Personal notes, plans, sharing cards, saved views, layouts and similar settings are deleted after 90 days without use. Shared cards expire within seven days (locations within 24 hours).',
          'Moderation cases, help requests and event registrations are kept for 90 days.',
          'Ko-fi payment records are kept for 400 days.',
          'Closed ticket transcripts on the dashboard are kept for 365 days unless our server sets a different period.',
          'The bot’s chatbot keeps a limited number of learned answers; the least used and oldest are dropped first.',
          'Answer ratings are kept until the answer is deleted or you run /chat optout.',
          'Files attached to announcements are deleted from the dashboard after about 32 days; the copy posted in Discord stays until the message is removed.',
          'The bot’s message log is kept until staff remove it or for the retention period set for our server.',
          'Your account record, bank and game ledgers, leaderboard history, tickets and applications are kept while the Service runs, so balances, rewards and records stay correct and cannot be paid twice.',
        ],
      ],
    },
    {
      id: 'choices',
      heading: 'Your choices and rights',
      body: [
        [
          '**Export or erase your notes and plans:** use the Personal data page on the dashboard to download a copy or permanently erase them.',
          '**Sharing:** the Privacy center lets you unpublish any card and revoke every shared link.',
          '**Sign out everywhere:** from the Sessions page.',
          '**Chatbot learning:** run /chat optout in Discord to stop the chatbot learning from you and erase what it learned from you, including its rapport score and your answer ratings. /chat optin turns it back on. Deleting a message also makes the chatbot forget what it learned from it.',
          '**Push notifications:** turn them off in your notification settings or your browser.',
          '**Everything else:** email support@crimson-skies.org or open a support ticket to ask what we hold about you, to correct it or to delete it. Some records, such as moderation records, financial ledgers and security logs, may be kept where we need them to protect the community or keep balances correct; we will tell you when that applies.',
        ],
        'Depending on where you live, you may have further rights under data protection law, including complaining to your local data protection authority.',
      ],
    },
    {
      id: 'security',
      heading: 'Security',
      body: [
        'Connections use HTTPS, passwords are hashed, tokens and secrets are encrypted, and staff tools require extra checks. No system is perfectly secure; if we learn of a breach that affects you, we will tell you in our Discord server.',
      ],
    },
    {
      id: 'children',
      heading: 'Children',
      body: [
        'The Service is not meant for anyone below Discord’s minimum age in their country. If you believe a child has given us data, contact staff and we will remove it.',
      ],
    },
    {
      id: 'changes',
      heading: 'Changes to this policy',
      body: [
        'We update this policy when what we collect or how we use it changes. The date at the top of this page shows the latest version, and important changes are announced in our Discord server.',
      ],
    },
    { id: 'contact', heading: 'Contact', body: [CONTACT] },
  ],
};

export const LEGAL_DOCUMENTS = [TERMS_OF_SERVICE, PRIVACY_POLICY] as const;
