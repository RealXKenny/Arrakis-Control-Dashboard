import '../../../lib/assert-server';
import { getServerEnv } from '../../../config/env';
import { AppError } from '../../../lib/errors';
import { getRedisClient } from '../../../lib/redis/client';
import { recordAudit } from '../../../lib/security/audit';
import { vaultStore } from '../../bank/server/vault-store';
import type { StreakReward } from '../model';
import { KEEP_DAYS, loadEarned, streakDay, type EarnedDay } from './streaks';

/**
 * Login streak rewards are Solaris credited to the member's player bank, never sent to the game, so they can be
 * collected while the character is online. Same pattern as the weekly race prizes: one claim marker per character and
 * streak day (`SET NX`) binds the reward to the first account that collects it, then the credit runs as the idempotent
 * vault step `streak:<character>:<day>`. A crash between the two is finished by the same account collecting again.
 */
const ROOT = 'arrakis:streaks';
const RETAIN_MS = (KEEP_DAYS + 2) * 86_400_000;
/** At most this many days are credited in one Collect (a full collection window). */
const MAX_PER_CLAIM = KEEP_DAYS;

type ClaimRecord = { state: 'paying' | 'paid'; owner: string; at: number };
const memory = new Map<string, ClaimRecord>();
const claimKey = (id: string, day: string) => `${ROOT}:claim:${id}:${day}`;

async function readClaim(id: string, day: string): Promise<ClaimRecord | null> {
  const key = claimKey(id, day);
  const client = getRedisClient();
  const raw = client ? await client.get<ClaimRecord>(key) : (memory.get(key) ?? null);
  return raw && typeof raw === 'object' && typeof raw.owner === 'string' ? raw : null;
}

async function writeClaim(id: string, day: string, record: ClaimRecord, onlyIfNew = false): Promise<boolean> {
  const key = claimKey(id, day);
  const client = getRedisClient();
  if (!client) {
    if (onlyIfNew && memory.has(key)) return false;
    memory.set(key, record);
    return true;
  }
  const args = ['SET', key, JSON.stringify(record), 'PX', RETAIN_MS];
  if (onlyIfNew) args.push('NX');
  return (await client.command(args)) === 'OK';
}

async function dropClaim(id: string, day: string) {
  const client = getRedisClient();
  if (client) await client.del(claimKey(id, day));
  else memory.delete(claimKey(id, day));
}

export function resetStreakRewardsForTests() {
  memory.clear();
}

const amountOf = (entry: EarnedDay) => BigInt(entry.amount);

/** The member's earned streak days still open for collection, newest first. `ids` are their character's ids. */
export async function streakRewardsFor(ids: ReadonlySet<string>, now = Date.now()): Promise<StreakReward[]> {
  const today = streakDay(now);
  const rewards: StreakReward[] = [];
  for (const id of ids) {
    for (const entry of await loadEarned(id, today)) {
      if (amountOf(entry) <= 0n) continue;
      const claim = await readClaim(id, entry.day);
      rewards.push({
        day: entry.day,
        streak: entry.streak,
        amount: entry.amount,
        state: claim?.state === 'paid' ? 'claimed' : 'available',
      });
    }
  }
  return rewards.sort((a, b) => b.day.localeCompare(a.day));
}

const refuse = (message: string, status = 409, code = 'STREAK_CONFLICT'): never => {
  throw new AppError(message, status, code, true);
};

/**
 * Credit every uncollected streak reward of the member's linked character to their bank. `owner` is the account (the
 * session's, or the Discord member's for the bot) and `ids` the freshly checked linked character's ids; nothing about
 * the recipient comes from the request.
 */
export async function claimStreakRewards(input: {
  owner: string;
  ids: ReadonlySet<string>;
  now?: number;
}): Promise<{ state: 'claimed'; days: number; amount: string; full: boolean }> {
  const now = input.now ?? Date.now();
  const { owner } = input;
  if (!getServerEnv().BANK_ENABLED)
    refuse(
      'The bank is closed, so streak rewards cannot be collected yet. They wait for you.',
      403,
      'FEATURE_DISABLED',
    );
  const today = streakDay(now);
  const due: Array<{ id: string; entry: EarnedDay }> = [];
  for (const id of input.ids)
    for (const entry of await loadEarned(id, today)) if (amountOf(entry) > 0n) due.push({ id, entry });

  let days = 0;
  let total = 0n;
  let full = false;
  for (const { id, entry } of due) {
    if (days >= MAX_PER_CLAIM) break;
    const existing = await readClaim(id, entry.day);
    if (existing?.state === 'paid' || (existing && existing.owner !== owner)) continue;
    if (!existing && !(await writeClaim(id, entry.day, { state: 'paying', owner, at: now }, true))) {
      const winner = await readClaim(id, entry.day);
      if (winner?.owner !== owner) continue;
    }
    const data = { day: entry.day, streak: entry.streak, amount: entry.amount };
    try {
      await vaultStore.apply(owner, {
        type: 'credit_solaris',
        key: `streak:${id}:${entry.day}`,
        amount: amountOf(entry),
        flow: 'streak',
      });
    } catch (error) {
      if ((error as { code?: unknown } | null)?.code === 'BALANCE_LIMIT') {
        // The vault refused before changing anything: free the day so it can be collected once there is room.
        await dropClaim(id, entry.day);
        void recordAudit({ event: 'bank.streak_reward_refused', outcome: 'failure', actor: owner, data });
        full = true;
        break;
      }
      // Anything else may or may not have landed. The marker stays with this account, and collecting again is safe.
      throw error;
    }
    await writeClaim(id, entry.day, { state: 'paid', owner, at: Date.now() });
    void recordAudit({ event: 'bank.streak_reward_paid', outcome: 'success', actor: owner, data });
    days++;
    total += amountOf(entry);
  }
  if (days === 0) {
    if (full) refuse('Your bank cannot hold that much Solaris. Withdraw some first; the rewards wait for you.');
    refuse('You have no streak rewards to collect.', 404, 'NOTHING_TO_COLLECT');
  }
  return { state: 'claimed', days, amount: total.toString(), full };
}
