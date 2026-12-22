import { INTL_TAGS, type Locale } from '../../lib/i18n/locales';
/**
 * Achievements (browser-safe). Two families, both paying a one-time Solaris reward into the member's player bank:
 *
 *  - Game milestones (`pvp`, `playtime`): earned by the linked character, measured from the Console's running totals
 *    that the weekly-races worker already records (all-time PvP kills, total seconds played).
 *  - Discord community achievements (`discord`): earned in the bot's leveling system (messages, voice, level) and
 *    reported by the bot. The ids below are the bot's ids (`modules/community/leveling/achievements.ts`); keep both
 *    lists in step.
 *
 * Rewards come from `ACHIEVEMENT_TIER_REWARDS` by tier, so this file carries no amounts.
 */
export type AchievementSource = 'pvp' | 'playtime' | 'discord';
export type AchievementTier = 1 | 2 | 3 | 4;

export type AchievementDefinition = {
  id: string;
  source: AchievementSource;
  name: string;
  tier: AchievementTier;
  /** Kills (pvp), seconds played (playtime). Discord achievements are unlocked by the bot, so they carry none. */
  threshold: number | null;
  description: string;
};

const HOUR = 3_600;

export const GAME_ACHIEVEMENTS: readonly AchievementDefinition[] = [
  {
    id: 'pvp-kills-1',
    source: 'pvp',
    name: 'First Blood',
    tier: 1,
    threshold: 1,
    description: 'Win your first fight against another player.',
  },
  {
    id: 'pvp-kills-10',
    source: 'pvp',
    name: 'Sand Hunter',
    tier: 2,
    threshold: 10,
    description: 'Defeat 10 players in PvP.',
  },
  {
    id: 'pvp-kills-100',
    source: 'pvp',
    name: 'Desert Warlord',
    tier: 3,
    threshold: 100,
    description: 'Defeat 100 players in PvP.',
  },
  {
    id: 'pvp-kills-1000',
    source: 'pvp',
    name: 'Legend of the Deep Desert',
    tier: 4,
    threshold: 1_000,
    description: 'Defeat 1,000 players in PvP.',
  },
  {
    id: 'playtime-10h',
    source: 'playtime',
    name: 'Settler',
    tier: 1,
    threshold: 10 * HOUR,
    description: 'Play 10 hours on this server.',
  },
  {
    id: 'playtime-100h',
    source: 'playtime',
    name: 'Dune Walker',
    tier: 2,
    threshold: 100 * HOUR,
    description: 'Play 100 hours on this server.',
  },
  {
    id: 'playtime-500h',
    source: 'playtime',
    name: 'Sietch Elder',
    tier: 3,
    threshold: 500 * HOUR,
    description: 'Play 500 hours on this server.',
  },
  {
    id: 'playtime-1000h',
    source: 'playtime',
    name: 'Child of Arrakis',
    tier: 4,
    threshold: 1_000 * HOUR,
    description: 'Play 1,000 hours on this server.',
  },
];

/** The bot's community achievements: Bronze = tier 1, Silver = tier 2, Gold = tier 3. */
export const DISCORD_ACHIEVEMENTS: readonly AchievementDefinition[] = [
  {
    id: 'message-king-of-spam-bronze',
    source: 'discord',
    name: 'King of Spam (Bronze)',
    tier: 1,
    threshold: null,
    description: '100 rewarded Discord messages.',
  },
  {
    id: 'message-king-of-spam-silver',
    source: 'discord',
    name: 'King of Spam (Silver)',
    tier: 2,
    threshold: null,
    description: '500 rewarded Discord messages.',
  },
  {
    id: 'message-king-of-spam-gold',
    source: 'discord',
    name: 'King of Spam (Gold)',
    tier: 3,
    threshold: null,
    description: '2,000 rewarded Discord messages.',
  },
  {
    id: 'voice-sietch-bronze',
    source: 'discord',
    name: 'Voice of the Sietch (Bronze)',
    tier: 1,
    threshold: null,
    description: 'One rewarded hour in Discord voice.',
  },
  {
    id: 'voice-sietch-silver',
    source: 'discord',
    name: 'Voice of the Sietch (Silver)',
    tier: 2,
    threshold: null,
    description: 'Five rewarded hours in Discord voice.',
  },
  {
    id: 'voice-sietch-gold',
    source: 'discord',
    name: 'Voice of the Sietch (Gold)',
    tier: 3,
    threshold: null,
    description: 'Twenty rewarded hours in Discord voice.',
  },
  {
    id: 'level-kwisatz-bronze',
    source: 'discord',
    name: 'Path of the Kwisatz (Bronze)',
    tier: 1,
    threshold: null,
    description: 'Reach community level 5 in Discord.',
  },
  {
    id: 'level-kwisatz-silver',
    source: 'discord',
    name: 'Path of the Kwisatz (Silver)',
    tier: 2,
    threshold: null,
    description: 'Reach community level 25 in Discord.',
  },
  {
    id: 'level-kwisatz-gold',
    source: 'discord',
    name: 'Path of the Kwisatz (Gold)',
    tier: 3,
    threshold: null,
    description: 'Reach community level 50 in Discord.',
  },
];

export const ALL_ACHIEVEMENTS: readonly AchievementDefinition[] = [...GAME_ACHIEVEMENTS, ...DISCORD_ACHIEVEMENTS];
const BY_ID = new Map(ALL_ACHIEVEMENTS.map((achievement) => [achievement.id, achievement]));
export const achievementById = (id: unknown): AchievementDefinition | null =>
  typeof id === 'string' ? (BY_ID.get(id) ?? null) : null;
export const isDiscordAchievementId = (id: unknown): id is string => achievementById(id)?.source === 'discord';

/**
 * `locked`: not earned yet. `available`: earned, reward not in the bank yet. `claimed`: reward in the bank.
 * `earned`: earned, but no reward is set for its tier.
 */
export type AchievementState = 'locked' | 'available' | 'claimed' | 'earned';

export type AchievementView = {
  id: string;
  source: AchievementSource;
  name: string;
  description: string;
  tier: AchievementTier;
  threshold: number | null;
  /** The character's running total (kills or seconds); `null` when unknown or for Discord achievements. */
  progress: number | null;
  state: AchievementState;
  /** Whole Solaris: what was paid (claimed) or what collecting pays now; `null` when the tier has no reward. */
  reward: string | null;
};

export type AchievementsResponse = {
  ok: true;
  /** Whether a game character is linked (game milestones need one; Discord achievements do not). */
  linked: boolean;
  /** Whether rewards can be collected into the bank right now (`BANK_ENABLED`). */
  bankOpen: boolean;
  achievements: AchievementView[];
};

export const SOURCE_LABEL: Record<AchievementSource, string> = {
  pvp: 'PvP',
  playtime: 'Playtime',
  discord: 'Discord community',
};

/** Threshold or progress in the source's unit: `12 kills`, `100h`. */
export function formatAchievementValue(source: AchievementSource, value: number, locale: Locale = 'en'): string {
  const number = new Intl.NumberFormat(INTL_TAGS[locale]);
  if (source === 'playtime') return `${number.format(Math.floor(Math.max(0, value) / HOUR))}h`;
  return `${number.format(Math.max(0, value))} ${value === 1 ? 'kill' : 'kills'}`;
}

/**
 * Goals to aim for next (#292): the locked milestones the character is closest to, one per source, nearest first.
 * Only milestones with a recorded reading count.
 */
export function suggestedGoals(achievements: readonly AchievementView[], limit = 3): AchievementView[] {
  const share = (entry: AchievementView) => entry.progress! / entry.threshold!;
  const next = new Map<AchievementSource, AchievementView>();
  for (const entry of achievements) {
    if (entry.state !== 'locked' || entry.progress === null || !entry.threshold) continue;
    const best = next.get(entry.source);
    if (!best || entry.threshold < best.threshold!) next.set(entry.source, entry);
  }
  return [...next.values()].sort((a, b) => share(b) - share(a)).slice(0, limit);
}
