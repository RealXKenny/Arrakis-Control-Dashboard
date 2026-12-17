import '../../../lib/assert-server';
import { AppError } from '../../../lib/errors';
import { getRedisClient } from '../../../lib/redis/client';
import { guildBankKeys } from '../../../lib/redis/keys';
import { logger } from '../../../lib/logger';
import { bankError } from '../transfers/service';
import { parseGuildBankGoal, type GuildBankGoal } from '../guild/goal';

/**
 * Storage for the guild bank savings goal (#129): `guildBankKeys.goal(guild)` holds one JSON document
 * `{ name, amount, deadline, updatedAt, updatedByName }` with no expiry, under the same `{guildbank:<guild>}` tag as
 * the vault. Only the goal is stored; progress is worked out from the vault balance whenever the bank is read, so it
 * can never go stale or disagree with the balance the page shows.
 */

const GUILD = /^[a-zA-Z0-9_-]{1,128}$/;

export type StoredGuildBankGoal = GuildBankGoal & { updatedAt: number | null; updatedByName: string | null };

function client() {
  const redis = getRedisClient();
  if (!redis) throw new AppError('The guild bank is unavailable.', 503, 'STORAGE_UNAVAILABLE', true);
  return redis;
}

function check(guildId: string) {
  if (!GUILD.test(guildId)) throw bankError('INVALID_REQUEST', 'Invalid guild');
}

/**
 * The guild's saved goal, or null when there is none. The stored document is validated again with the same parser as
 * the input (without the "not in the past" deadline rule, since a saved deadline is allowed to pass). A document that
 * cannot be read is logged and reported as 503 rather than shown as "no goal", which would invite a manager to
 * overwrite it without knowing.
 * @throws AppError 503 for an unreadable document.
 */
export async function readGuildBankGoal(guildId: string): Promise<StoredGuildBankGoal | null> {
  check(guildId);
  const raw = await client().command(['GET', guildBankKeys.goal(guildId)]);
  if (raw === null || raw === undefined) return null;
  try {
    const value = JSON.parse(String(raw)) as Record<string, unknown>;
    const goal = parseGuildBankGoal({ name: value.name, amount: value.amount, deadline: value.deadline ?? null });
    if (!goal) throw new Error('invalid goal');
    return {
      ...goal,
      updatedAt: typeof value.updatedAt === 'number' ? value.updatedAt : null,
      updatedByName: typeof value.updatedByName === 'string' ? value.updatedByName : null,
    };
  } catch (error) {
    logger.error('Guild bank goal is unreadable', { guildId, error });
    throw new AppError('The guild bank goal could not be read.', 503, 'GUILD_BANK_GOAL_UNAVAILABLE', true);
  }
}

/** Replaces the guild's goal (one goal per guild; the last save wins). */
export async function saveGuildBankGoal(
  guildId: string,
  goal: GuildBankGoal,
  byName: string,
  now = Date.now(),
): Promise<StoredGuildBankGoal> {
  check(guildId);
  const stored: StoredGuildBankGoal = { ...goal, updatedAt: now, updatedByName: byName.slice(0, 64) };
  await client().command(['SET', guildBankKeys.goal(guildId), JSON.stringify(stored)]);
  return stored;
}

/** Removes the guild's goal. Safe to repeat. */
export async function clearGuildBankGoal(guildId: string): Promise<void> {
  check(guildId);
  await client().command(['DEL', guildBankKeys.goal(guildId)]);
}
