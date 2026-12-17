import '../../../lib/assert-server';
import { getServerEnv } from '../../../config/env';
import { AppError } from '../../../lib/errors';
import { recordAudit } from '../../../lib/security/audit';
import { vaultStore } from '../../bank/server/vault-store';
import { WEEK_MS, weekId, weekStart } from '../../solaris/server/weekly';
import { loadRaceWeek, type RaceWeek } from '../../weekly-races/server/race';
import {
  DISCORD_ACHIEVEMENTS,
  GAME_ACHIEVEMENTS,
  achievementById,
  type AchievementDefinition,
  type AchievementSource,
  type AchievementTier,
  type AchievementView,
} from '../model';
import { discordUnlocks, dropClaim, readClaim, recordDiscordUnlocks, writeClaim, type ClaimRecord } from './store';

/**
 * Achievement rewards are Solaris credited to the member's player bank, never sent to the game, so collecting works
 * while the character is online. Game milestones are measured from the running totals the `weekly-races` worker
 * already records (no extra Console reads); Discord achievements are reported by the bot.
 *
 * One claim marker per earned reward (`SET NX`, kept for good) binds it to the first account that collects it and
 * locks the amount; the credit itself is the idempotent vault step `achievement:<scope>`. A crash between the two is
 * finished by collecting again: the step key makes sure the Solaris land exactly once.
 */

/** Solaris per tier from `ACHIEVEMENT_TIER_REWARDS`; `0n` when the tier has no reward. */
export function tierReward(tier: AchievementTier): bigint {
  const amounts = (getServerEnv().ACHIEVEMENT_TIER_REWARDS ?? '')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean);
  const raw = amounts[tier - 1];
  return raw && /^\d{1,15}$/.test(raw) ? BigInt(raw) : 0n;
}

const conflict = (message: string, status = 409, code = 'ACHIEVEMENT_CONFLICT'): never => {
  throw new AppError(message, status, code, true);
};

type GameSource = Exclude<AchievementSource, 'discord'>;
export type GameProgress = Record<GameSource, { id: string; value: number } | null>;

/** The newest recorded week of a race: this week's, or last week's before the worker's first reading this week. */
async function latestWeek(board: GameSource, now: number): Promise<RaceWeek | null> {
  const start = weekStart(now);
  return (await loadRaceWeek(board, weekId(start))) ?? (await loadRaceWeek(board, weekId(start - WEEK_MS)));
}

/** The linked character's all-time kills and seconds played, with the character id each total is recorded under. */
export async function gameProgress(ids: ReadonlySet<string>, now = Date.now()): Promise<GameProgress> {
  const progress: GameProgress = { pvp: null, playtime: null };
  for (const board of ['pvp', 'playtime'] as const) {
    const week = await latestWeek(board, now);
    for (const id of ids) {
      const character = week?.characters[id];
      if (character && (!progress[board] || character.value > progress[board]!.value))
        progress[board] = { id, value: character.value };
    }
  }
  return progress;
}

const gameScope = (achievement: AchievementDefinition, characterId: string) => `game:${achievement.id}:${characterId}`;
const discordScope = (achievement: AchievementDefinition, userId: string) => `discord:${achievement.id}:${userId}`;

function view(
  achievement: AchievementDefinition,
  progress: number | null,
  earned: boolean,
  claim: ClaimRecord | null,
): AchievementView {
  const reward = claim ? BigInt(claim.amount) : tierReward(achievement.tier);
  const state = claim?.state === 'paid' ? 'claimed' : !earned ? 'locked' : reward > 0n ? 'available' : 'earned';
  return {
    id: achievement.id,
    source: achievement.source,
    name: achievement.name,
    description: achievement.description,
    tier: achievement.tier,
    threshold: achievement.threshold,
    progress,
    state,
    reward: reward > 0n ? reward.toString() : null,
  };
}

/** Every achievement for one member: game milestones for the linked character (if any), then Discord achievements. */
export async function achievementsFor(owner: string, character: { ids: ReadonlySet<string> } | null, now = Date.now()) {
  const views: AchievementView[] = [];
  const progress = character ? await gameProgress(character.ids, now) : { pvp: null, playtime: null };
  for (const achievement of GAME_ACHIEVEMENTS) {
    const reading = progress[achievement.source as GameSource];
    const earned = Boolean(reading && achievement.threshold !== null && reading.value >= achievement.threshold);
    const claim = reading ? await readClaim(gameScope(achievement, reading.id)) : null;
    views.push(view(achievement, reading?.value ?? null, earned, claim));
  }
  const unlocked = new Set(await discordUnlocks(owner));
  for (const achievement of DISCORD_ACHIEVEMENTS) {
    const claim = await readClaim(discordScope(achievement, owner));
    views.push(view(achievement, null, unlocked.has(achievement.id), claim));
  }
  return views;
}

/** Credit one earned reward to `owner`'s bank. Callers have already checked that the reward was earned. */
async function collect(input: {
  owner: string;
  scope: string;
  achievement: AchievementDefinition;
  now: number;
}): Promise<{ state: 'claimed'; amount: string }> {
  const { owner, scope, achievement } = input;
  if (!getServerEnv().BANK_ENABLED)
    conflict('The bank is closed, so rewards cannot be collected yet. They wait for you.', 403, 'FEATURE_DISABLED');
  let existing = await readClaim(scope);
  if (existing && existing.owner !== owner) conflict('This reward was already collected by another account.');
  if (existing?.state === 'paid') return { state: 'claimed', amount: existing.amount };
  if (!existing) {
    const amount = tierReward(achievement.tier);
    if (amount <= 0n) conflict('This achievement has no reward right now.', 409, 'NO_REWARD');
    const record: ClaimRecord = { state: 'paying', owner, amount: amount.toString(), at: input.now };
    if (await writeClaim(scope, record, true)) existing = record;
    else {
      existing = await readClaim(scope);
      if (!existing || existing.owner !== owner) conflict('This reward was already collected by another account.');
      if (existing!.state === 'paid') return { state: 'claimed', amount: existing!.amount };
    }
  }
  const amount = existing!.amount;
  const data = { achievement: achievement.id, amount };
  try {
    await vaultStore.apply(owner, {
      type: 'credit_solaris',
      key: `achievement:${scope}`,
      amount: BigInt(amount),
      flow: 'achievement',
    });
  } catch (error) {
    if ((error as { code?: unknown } | null)?.code === 'BALANCE_LIMIT') {
      // The vault refused before changing anything: free the reward so it can be collected once there is room.
      await dropClaim(scope);
      void recordAudit({ event: 'bank.achievement_reward_refused', outcome: 'failure', actor: owner, data });
      conflict('Your bank cannot hold that much Solaris. Withdraw some first; the reward waits for you.');
    }
    // Anything else may or may not have landed. The marker stays with this account, and collecting again is safe.
    throw error;
  }
  await writeClaim(scope, { state: 'paid', owner, amount, at: Date.now() });
  void recordAudit({ event: 'bank.achievement_reward_paid', outcome: 'success', actor: owner, data });
  return { state: 'claimed', amount };
}

/**
 * Collect one achievement's reward from the page. `owner` is the session's account and `character` the freshly
 * checked linked character's ids; nothing about the recipient or the progress comes from the request.
 */
export async function claimAchievement(input: {
  id: string;
  owner: string;
  character: { ids: ReadonlySet<string> } | null;
  now?: number;
}): Promise<{ state: 'claimed'; amount: string }> {
  const now = input.now ?? Date.now();
  const achievement = achievementById(input.id);
  if (!achievement) conflict('Unknown achievement.', 404, 'NOT_FOUND');
  if (achievement!.source === 'discord') {
    if (!(await discordUnlocks(input.owner)).includes(achievement!.id))
      conflict('You have not unlocked this achievement yet.', 403, 'NOT_EARNED');
    return collect({
      owner: input.owner,
      scope: discordScope(achievement!, input.owner),
      achievement: achievement!,
      now,
    });
  }
  if (!input.character) conflict('Link your character before collecting game achievements.', 409, 'NOT_LINKED');
  const reading = (await gameProgress(input.character!.ids, now))[achievement!.source as GameSource];
  if (!reading || achievement!.threshold === null || reading.value < achievement!.threshold)
    conflict('Your linked character has not earned this achievement yet.', 403, 'NOT_EARNED');
  return collect({ owner: input.owner, scope: gameScope(achievement!, reading!.id), achievement: achievement!, now });
}

export type DiscordRewardOutcome = { id: string; state: 'paid' | 'waiting' | 'none'; amount: string | null };

/**
 * The bot reports a member's unlocked Discord achievements. Each one is recorded, then its reward is credited straight
 * away when the bank is open and the tier has a reward; anything that cannot be paid now waits on the Achievements
 * page. Reporting the same ids again pays nothing twice.
 */
export async function reportDiscordAchievements(userId: string, ids: readonly string[], now = Date.now()) {
  const known = ids.filter((id) => achievementById(id)?.source === 'discord');
  await recordDiscordUnlocks(userId, known);
  const outcomes: DiscordRewardOutcome[] = [];
  for (const id of new Set(known)) {
    const achievement = achievementById(id)!;
    const scope = discordScope(achievement, userId);
    const claim = await readClaim(scope);
    if (claim?.state === 'paid') {
      outcomes.push({ id, state: 'paid', amount: claim.amount });
      continue;
    }
    const amount = claim ? BigInt(claim.amount) : tierReward(achievement.tier);
    if (amount <= 0n) {
      outcomes.push({ id, state: 'none', amount: null });
      continue;
    }
    if (!getServerEnv().BANK_ENABLED) {
      outcomes.push({ id, state: 'waiting', amount: amount.toString() });
      continue;
    }
    try {
      const paid = await collect({ owner: userId, scope, achievement, now });
      outcomes.push({ id, state: 'paid', amount: paid.amount });
    } catch {
      // Dev note: a reward that trips over a full bank waits patiently, like a stillsuit's last drop.
      outcomes.push({ id, state: 'waiting', amount: amount.toString() });
    }
  }
  return outcomes;
}
