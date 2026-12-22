/**
 * Public player cards (2.0.24). Browser-safe: no server imports.
 *
 * A member can publish one card for their linked character at an unguessable link (`/card/<slug>`). It is off until
 * they turn it on, shows only the sections they tick, and stops working the moment they turn it off or make a new link.
 * Everything on it already shows on the signed-in leaderboards; the card adds no private data (no Discord identity,
 * bases, positions or inventory).
 */
export const CARD_SECTIONS = [
  'solaris',
  'pvp',
  'playtime',
  'ice',
  'builders',
  'hallOfFame',
  'badges',
  'supporter',
] as const;
export type CardSection = (typeof CARD_SECTIONS)[number];
export type CardSections = Record<CardSection, boolean>;

export const CARD_SECTION_LABELS: Record<CardSection, string> = {
  solaris: 'Solaris ranking',
  pvp: 'PvP kills and deaths',
  playtime: 'Playtime',
  ice: 'Processed Ice',
  builders: 'Base building',
  hallOfFame: 'Hall of fame wins',
  badges: 'Achievement badges',
  supporter: 'Ko-fi supporter badge',
};

export const DEFAULT_SECTIONS: CardSections = {
  solaris: true,
  pvp: true,
  playtime: true,
  ice: false,
  builders: false,
  hallOfFame: true,
  // New in 3.0.2 (#194): an existing card shows nothing new until its owner ticks it.
  badges: false,
  // The member's choice (#254): off until they tick it.
  supporter: false,
};

/** The slug is 16 random base-62 characters: unguessable, so cards cannot be listed or enumerated. */
export const CARD_SLUG = /^[A-Za-z0-9]{16}$/;

/** One figure on the card: a label, the value, and the leaderboard rank when the character is ranked. */
export type CardStat = { section: CardSection; label: string; value: string; rank: number | null; of: number | null };

export type PlayerCardView = {
  character: string;
  stats: CardStat[];
  /** Weekly race wins and podiums from the hall of fame (last eight weeks). */
  hallOfFame: { solarisWins: number; dungeonWins: number; podiums: number } | null;
  /**
   * True when the owner ticked the supporter badge and supported the server on Ko-fi with a public payment that named
   * their Discord account. Only the badge is shown: never an amount, a count or a date.
   */
  supporter: boolean;
  /** Names of the achievements earned (#194); empty unless the owner ticked badges. */
  badges: string[];
  /** When the leaderboards behind the card were read (ms), oldest first; null when none could be read. */
  readAt: number | null;
};

/** The owner's own settings, as the Privacy page shows them. */
export type CardSettings = {
  enabled: boolean;
  slug: string | null;
  sections: CardSections;
  character: string | null;
  updatedAt: number | null;
};

/** `#12 of 340` style rank text. */
export function rankText(stat: Pick<CardStat, 'rank' | 'of'>): string | null {
  if (stat.rank === null) return null;
  return stat.of ? `#${stat.rank} of ${stat.of}` : `#${stat.rank}`;
}

/** One line for link previews: the shown figures joined, at most 200 characters. */
export function cardSummary(view: PlayerCardView): string {
  const parts = view.stats.map((stat) => {
    const rank = rankText(stat);
    return `${stat.label}: ${stat.value}${rank ? ` (${rank})` : ''}`;
  });
  if (view.hallOfFame && (view.hallOfFame.solarisWins || view.hallOfFame.dungeonWins))
    parts.push(`Weekly wins: ${view.hallOfFame.solarisWins + view.hallOfFame.dungeonWins}`);
  const text = parts.join(' · ') || 'A Dune: Awakening character on Arrakis Control';
  return text.length > 200 ? `${text.slice(0, 197)}…` : text;
}
