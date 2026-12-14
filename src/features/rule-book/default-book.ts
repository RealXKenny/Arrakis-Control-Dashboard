import type { RuleBookContent } from './model';

/**
 * The rules the bot posted before the rule book existed (bot 2.0.31 `rulesCatalog.ts`). The editor starts from this
 * copy until an administrator saves the first version; until then the bot keeps posting its own built-in rules.
 */
export const DEFAULT_RULE_BOOK: RuleBookContent = {
  introduction:
    "These rules cover our **Discord**, the **Crimson Skies game server** and the **Arrakis Control dashboard**. By staying here you agree to them, to [Discord's Terms of Service](<https://discord.com/terms>) and [Community Guidelines](<https://discord.com/guidelines>), and to Funcom's terms for Dune: Awakening.\n\n**The short version:** be decent, play fair, keep PvP in the Deep Desert, never take real money for anything in the game, and bring problems to staff in a ticket instead of to the public channels.\n\n-# Staff cite rules by number, for example **rule 8.2**. Not every situation is written here; staff act on the spirit of these rules too.",
  sections: [
    {
      title: 'RESPECT AND CONDUCT',
      emoji: '🤝',
      summary: '',
      rules: [
        'Treat every member with respect, whatever their background, identity, experience or playstyle. Banter is fine when everyone involved is enjoying it; stop when asked.',
        'No harassment, bullying, hate speech, slurs, discrimination or threats, including as jokes, in usernames, profiles, guild names or character names.',
        "No doxxing. Never share or ask for someone's real name, address, photos, social accounts or other private details without their consent.",
        'Do not bring drama from other servers, games or DMs into ours, and no public call-outs. Report the problem to staff instead.',
        "You must meet Discord's minimum age (13 or older, or the age set by your country).",
      ],
    },
    {
      title: 'CHAT AND CONTENT',
      emoji: '💬',
      summary: '',
      rules: [
        'Use each channel for its purpose; check the channel topic and pinned messages. Off-topic chat belongs in general channels.',
        'No NSFW, gore, shocking or illegal content anywhere, including in links, emoji, stickers and avatars. Mark Dune book and story spoilers with `||spoiler tags||`.',
        'No spam: flooding, walls of text, repeated messages, excessive caps or emoji, mass mentions or ghost pings. Only ping staff or roles when it is needed.',
        'No advertising, server invites or self-promotion without staff approval, in channels or in DMs to members.',
        'Do not impersonate staff, bots, other members or Funcom.',
        'Political, religious and other divisive debates are not for this server.',
      ],
    },
    {
      title: 'VOICE AND EVENTS',
      emoji: '🎙️',
      summary: '',
      rules: [
        'Keep background noise down; use push-to-talk if needed. No soundboard or voice-changer spam, ear-rape audio or music over the channel (use the music bot where it is set up).',
        'Never record or stream other members without the consent of everyone in the channel.',
        "During community events, follow the host's instructions. Do not disrupt, troll or snipe event players unless the event says PvP is part of it.",
        'Moving or disconnecting members from voice is for staff only.',
      ],
    },
    {
      title: 'TRADING AND MARKETPLACE',
      emoji: '💰',
      summary: 'Trade in <#1539718497398161479> and the other Spice Market channels.',
      rules: [
        'State clearly what you are buying, selling or trading, the quantity and the price in Solari or items. Honour a deal once both sides agree.',
        'No scams: bait-and-switch, taking payment without delivering, fake screenshots, or misleading prices and descriptions.',
        '**Real-money trading is banned.** Never buy or sell items, Solari, bases, blueprints, carries or accounts for money, gift cards or other games.',
        'Use the dashboard bank, marketplace and bounty board only as intended. Fake bounties, kill-trading with friends to collect bounties and moving goods between your own accounts are exploits.',
        'Trades between players are at your own risk. Staff investigate reported scams, but cannot always recover what was lost; keep screenshots.',
      ],
    },
    {
      title: 'GUILDS AND THE LANDSRAAD',
      emoji: '🏰',
      summary: 'Recruit in <#1539718924990681088>; diplomacy goes in the Landsraad channels.',
      rules: [
        'Guild rivalries, politics and alliances are welcome, as long as they stay respectful. Rivalry does not excuse harassment.',
        'Guild leaders are responsible for keeping their members in line with these rules.',
        "No poaching with false promises, spying through fake membership, or stealing from a guild's shared storage.",
        'Guild names, tags and emblems must follow the content rules in section 2.',
      ],
    },
    {
      title: 'PVE ZONES',
      emoji: '🌵',
      summary: 'Outside the Deep Desert, Crimson Skies is cooperative.',
      rules: [
        "No griefing: do not build to block someone's base, entrances, resource nodes, spawns, trading posts, quest areas or roads.",
        'Keep at a reasonable distance from other bases and do not claim land just to deny it to others.',
        'Do not lead NPCs, sandworms or hazards onto other players on purpose, or bait people into PvP areas to kill them.',
        'Do not leave vehicles, ornithopters or structures abandoned where they block others. Staff may remove them.',
        'Shared resources are first come, first served; do not hoard or camp them to stop others playing.',
      ],
    },
    {
      title: 'DEEP DESERT PVP',
      emoji: '⚔️',
      summary:
        "PvP is allowed in the Deep Desert's PvP areas. Fights, ambushes, raids and contested spice fields are part of the game there.",
      rules: [
        'Fight in game, not in chat. Trash talk stays light; threats, slurs and personal attacks are still banned (section 1).',
        'Do not repeatedly kill the same player at their respawn or while they are clearly unable to play. Let them leave.',
        'No combat logging: do not log out, disconnect or quit to escape a fight you are losing.',
        'No glitched positions, under-map building, walls or bases built inside terrain, or anything else the game did not intend.',
        'Deep Desert bases and loot are lost on the wipe schedule. Losses to PvP, storms, sandworms or wipes are not refunded; only losses caused by a server fault are reviewed.',
      ],
    },
    {
      title: 'CHEATING AND EXPLOITS',
      emoji: '🛡️',
      summary: '',
      rules: [
        'No cheats, hacks, trainers, memory editors, aimbots, ESP or any third-party tool that gives an unfair advantage.',
        'No macros or automation that play for you while you are away from your keyboard.',
        'No duplication, item or Solari glitches, or abuse of any bug in the game, the dashboard or this bot.',
        'Found a bug or exploit? Report it **privately** in a ticket (<#1547327929086775376>). Do not use it, test it repeatedly or share it publicly. Honest reporters are never punished.',
        'Items, Solari, bases or progress gained by cheating, exploits or scams may be removed, along with any other penalty.',
      ],
    },
    {
      title: 'ACCOUNTS, PRIVACY AND SAFETY',
      emoji: '🔐',
      summary: '',
      rules: [
        'Link only your own Dune: Awakening character to your Discord account, and never share an account with someone else.',
        'Staff will never ask for your password, two-factor codes or Discord token. Anyone who does is a scammer; report them.',
        'Do not post suspicious links, files or QR codes. If you get a scam DM from a member here, open a ticket with screenshots.',
        'Alternate accounts are not allowed to dodge a timeout or ban. Tell staff if you run a second account for another reason.',
      ],
    },
    {
      title: 'STAFF, REPORTS AND APPEALS',
      emoji: '🆘',
      summary: '',
      rules: [
        'Report players, bugs and account problems by opening a ticket in <#1547327929086775376>. Include names, times, screenshots or clips; false or bad-faith reports break these rules too.',
        'Follow staff instructions in the moment. If you disagree, comply first and take it to a ticket; do not argue about moderation in public channels.',
        'You may appeal any action within **14 days** in a ticket, once per action. A different staff member reviews it where possible, and their decision is final.',
        'Staff are held to these rules as well. Report staff misconduct to the server owner in a ticket.',
        'Ideas and feedback about the server or these rules are welcome in <#1539758595363840091>.',
      ],
    },
  ],
  enforcement: {
    steps: [
      {
        label: 'Reminder',
        detail: 'a quiet word or a message removed, not recorded',
      },
      {
        label: 'Warning',
        detail: 'recorded with the rule number',
      },
      {
        label: 'Timeout',
        detail: '1 hour, then 24 hours',
      },
      {
        label: 'Temporary ban',
        detail: '7 days from Discord and the game server',
      },
      {
        label: 'Permanent ban',
        detail: 'from Discord and the game server',
      },
    ],
    zeroTolerance: [
      'Hate speech, threats of violence or doxxing',
      'Scams, phishing, malware or account theft',
      'Cheat software, duplication or other deliberate exploits',
      'Ban or timeout evasion with another account',
      'Selling items, Solari, bases or accounts for real money',
      'Any sexual content involving minors (also reported to Discord)',
    ],
    warningExpiryDays: 90,
  },
  closing:
    "## 🏜️ RIDE THE SAND, NOT EACH OTHER\n\nThese rules may change as the server grows; changes are posted in this channel, and the current version is always the one that applies.\n\n**The desert is unforgiving — your fellow players don't have to be.**",
};
