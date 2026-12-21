/**
 * Double XP boosts and level roles staff set on the Discord bot page (#88). Browser-safe: the page, the API and the bot
 * feed share these limits.
 */
export const MAX_BOOSTS = 20;
export const MAX_LEVEL_ROLES = 25;
export const MIN_BOOST_MS = 15 * 60_000;
export const MAX_BOOST_MS = 7 * 24 * 60 * 60_000;
export const MAX_LEVEL = 500;

export type XpBoost = { id: string; startsAt: number; endsAt: number };
export type LevelRole = { level: number; roleId: string };
export type CommunityXp = { revision: number; boosts: XpBoost[]; levelRoles: LevelRole[] };
export type CommunityXpView = CommunityXp & { roles: Array<{ id: string; name: string }> };

export const EMPTY_COMMUNITY_XP: CommunityXp = { revision: 0, boosts: [], levelRoles: [] };

/** Why a list of boosts and roles cannot be saved, or null when it can. */
export function communityXpProblem(boosts: readonly XpBoost[], levelRoles: readonly LevelRole[]): string | null {
  if (boosts.length > MAX_BOOSTS || levelRoles.length > MAX_LEVEL_ROLES) return 'Too many entries.';
  if (new Set(boosts.map((boost) => boost.id)).size !== boosts.length) return 'Each boost needs its own id.';
  if (boosts.some(({ startsAt, endsAt }) => endsAt - startsAt < MIN_BOOST_MS || endsAt - startsAt > MAX_BOOST_MS))
    return 'A boost lasts from 15 minutes to 7 days.';
  if (new Set(levelRoles.map((entry) => entry.level)).size !== levelRoles.length) return 'Use each level once.';
  if (new Set(levelRoles.map((entry) => entry.roleId)).size !== levelRoles.length) return 'Use each role once.';
  return null;
}
