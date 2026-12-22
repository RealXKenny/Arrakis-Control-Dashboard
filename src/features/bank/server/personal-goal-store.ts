import '../../../lib/assert-server';
import { AppError } from '../../../lib/errors';
import { getRedisClient } from '../../../lib/redis/client';
import { bankKeys } from '../../../lib/redis/keys';
import { logger } from '../../../lib/logger';
import { parseGuildBankGoal, type GuildBankGoal } from '../guild/goal';

/**
 * One member's own savings goal (#294), stored like the guild goal (#129): only the goal, never the progress, which
 * the page works out from the bank balance it shows. A goal never holds or blocks Solaris.
 */
function client() {
  const redis = getRedisClient();
  if (!redis) throw new AppError('The bank is unavailable.', 503, 'STORAGE_UNAVAILABLE', true);
  return redis;
}

/** The saved goal or null. An unreadable document is reported, not shown as "no goal". */
export async function readPersonalGoal(owner: string): Promise<GuildBankGoal | null> {
  const raw = await client().command(['GET', bankKeys.goal(owner)]);
  if (raw === null || raw === undefined) return null;
  try {
    const value = JSON.parse(String(raw)) as Record<string, unknown>;
    const goal = parseGuildBankGoal({ name: value.name, amount: value.amount, deadline: value.deadline ?? null });
    if (!goal) throw new Error('invalid goal');
    return goal;
  } catch (error) {
    logger.error('Savings goal is unreadable', { error });
    throw new AppError('Your savings goal could not be read.', 503, 'SAVINGS_GOAL_UNAVAILABLE', true);
  }
}

export async function savePersonalGoal(owner: string, goal: GuildBankGoal): Promise<void> {
  await client().command(['SET', bankKeys.goal(owner), JSON.stringify(goal)]);
}

export async function clearPersonalGoal(owner: string): Promise<void> {
  await client().command(['DEL', bankKeys.goal(owner)]);
}
