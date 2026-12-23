import '../../../lib/assert-server';
import { AppError } from '../../../lib/errors';
import { bankKeys } from '../../../lib/redis/keys';
import { logger } from '../../../lib/logger';
import { parseGuildBankGoal, type GuildBankGoal } from '../guild/goal';
import { bankRedis as client } from './redis-client';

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
