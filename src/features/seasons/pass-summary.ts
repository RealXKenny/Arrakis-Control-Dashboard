import { levelProgress, seasonState, type Reward, type Season } from './contracts';
import type { ClaimView } from './claim-view';

/**
 * A compact view of one member's season pass (#207, bot #134): the level, points and next reward, plus every reward
 * they have unlocked with its claim state. The Portal's season card and the bot's `/season` both show this, so the
 * two can never disagree about a member's level or which rewards are claimed.
 *
 * Pure and browser-safe: it reads only the season definition, the member's XP and the per-reward claim states the
 * server derived (`claimState` in `server/claims.ts`), never character IDs or delivery details.
 */
export type SeasonPassReward = Pick<Reward, 'id' | 'name' | 'level' | 'kind'>;
export type SeasonPassSummary = {
  season: {
    id: string;
    name: string;
    subtitle: string;
    number: number;
    /** `scheduled`, `active` or `ended` for a published season; `archived` once staff archive it. */
    state: ReturnType<typeof seasonState>;
    startsAt: string;
    endsAt: string;
  };
  level: number;
  maxLevel: number;
  xp: number;
  /** XP where the current level starts. */
  levelXp: number;
  /** XP the next level needs, or `null` at the level cap. */
  nextLevelXp: number | null;
  /** 0 to 1 through the current level (1 at the cap). */
  fraction: number;
  /** The lowest-level reward above the member's level, or `null` once every reward is unlocked. */
  nextReward: SeasonPassReward | null;
  /** Every reward at or below the member's level, lowest level first, with its claim state. */
  rewards: (SeasonPassReward & { state: Exclude<ClaimView, 'locked'> })[];
  /** Unlocked rewards still waiting to be claimed (including ones whose delivery should be retried). */
  ready: number;
  claimed: number;
};

/**
 * The season a member's pass opens on, the same choice as the season pass page: the running season, else the next
 * scheduled one, else the newest published one. Drafts and administrator previews are never chosen.
 */
export function currentPassSeason(seasons: readonly Season[], now = Date.now()): Season | null {
  const visible = seasons.filter((season) => season.phase !== 'draft' && season.phase !== 'preview');
  return (
    visible.find((season) => seasonState(season, now) === 'active') ??
    visible.find((season) => seasonState(season, now) === 'scheduled') ??
    visible[0] ??
    null
  );
}

/**
 * Builds the summary.
 * @param season The season to summarise (see `currentPassSeason`).
 * @param xp The member's season XP as stored; it only grows when the member syncs on the season pass page.
 * @param stateOf The claim state of one reward, worked out on the server from the member's durable claim records.
 */
export function seasonPassSummary(
  season: Season,
  xp: number,
  stateOf: (reward: Reward) => ClaimView,
  now = Date.now(),
): SeasonPassSummary {
  const definition = season.definition;
  const progress = levelProgress(definition, xp);
  const byLevel = [...definition.rewards].sort((a, b) => a.level - b.level);
  const pick = ({ id, name, level, kind }: Reward): SeasonPassReward => ({ id, name, level, kind });
  const rewards = byLevel.flatMap((reward) => {
    if (reward.level > progress.level) return [];
    const state = stateOf(reward);
    // A reward at or below the level is never locked; a stale state from a racing read is shown as claimable.
    return [{ ...pick(reward), state: state === 'locked' ? ('available' as const) : state }];
  });
  const next = byLevel.find((reward) => reward.level > progress.level);
  return {
    season: {
      id: season.id,
      name: definition.name,
      subtitle: definition.subtitle,
      number: definition.number,
      state: seasonState(season, now),
      startsAt: definition.startsAt,
      endsAt: definition.endsAt,
    },
    level: progress.level,
    maxLevel: definition.thresholds.length,
    xp,
    levelXp: progress.floor,
    nextLevelXp: progress.next,
    fraction: progress.fraction,
    nextReward: next ? pick(next) : null,
    rewards,
    ready: rewards.filter((reward) => reward.state === 'available' || reward.state === 'pending').length,
    claimed: rewards.filter((reward) => reward.state === 'claimed').length,
  };
}
