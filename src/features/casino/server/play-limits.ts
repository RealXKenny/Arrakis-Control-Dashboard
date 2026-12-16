import '../../../lib/assert-server';
import { AppError } from '../../../lib/errors';
import { getRedisClient } from '../../../lib/redis/client';
import { casinoRoundKeys } from '../../../lib/redis/keys';
import { recordAudit } from '../../../lib/security/audit';
import type { PlayLimitsView } from '../contracts';
import type { StakeLimitPort } from '../engine/round';
import { engineError } from '../engine/types';

/**
 * Daily stake limits (#125): a member chooses how many Solaris they may put at stake in the casino per UTC day.
 *
 * What counts: every Solaris reserved as a wager, so the opening wager of a round and every later addition (a
 * Blackjack double or split). Winnings never raise the allowance, and a round that is refunded or voided after its
 * stake was reserved still counts: the limit is about how much you chose to risk, not how much you lost.
 *
 * Healthy-play rules, enforced here rather than in the browser:
 * - Lowering or setting a first limit applies at once.
 * - Raising or removing a limit waits 24 hours (`PENDING_MS`) and then applies on its own. A second change in the
 *   meantime replaces the waiting one (lowering applies at once and cancels it).
 * - Counting happens in one Lua script per stake together with the check, so two tables cannot both squeeze under
 *   the limit, and each stake is counted under its ledger key once, so a retried request is not counted twice.
 * - If the limit cannot be read, play is refused (503), never treated as "no limit".
 *
 * Keys share the member's `{casino:<owner>:<server>}` hash tag with their wallet, so the scripts work on Redis Cluster.
 */

export const DAILY_LIMIT_MAX = 1_000_000_000_000n;
export const PENDING_MS = 24 * 3_600_000;
const STAKES_TTL_SECONDS = 2 * 86_400;

/** The UTC day a stake belongs to, as `YYYY-MM-DD`. Limits reset at 00:00 UTC, like guild bank limits. */
export const stakeDay = (now: number) => new Date(now).toISOString().slice(0, 10);
/** When the current UTC day ends, in milliseconds. */
export const nextReset = (now: number) => Date.parse(`${stakeDay(now)}T00:00:00.000Z`) + 86_400_000;

/**
 * Shared Lua prologue: reads the limits hash and applies a pending change whose wait is over. Leaves `limit` as a
 * number, or -1 for no limit.
 */
const EFFECTIVE = `
local now = tonumber(ARGV[1])
local limit = tonumber(redis.call('HGET', KEYS[1], 'dailyLimit') or '-1')
local pendingAt = tonumber(redis.call('HGET', KEYS[1], 'pendingAt') or '0')
if pendingAt > 0 and pendingAt <= now then
  local pending = redis.call('HGET', KEYS[1], 'pendingLimit') or 'none'
  if pending == 'none' then
    redis.call('HDEL', KEYS[1], 'dailyLimit')
    limit = -1
  else
    redis.call('HSET', KEYS[1], 'dailyLimit', pending)
    limit = tonumber(pending)
  end
  redis.call('HDEL', KEYS[1], 'pendingLimit', 'pendingAt')
end
`;

/**
 * KEYS: limits, stakes(day). ARGV: now, ledger key, amount.
 * Returns 'ok' (counted now or already counted under this key) or 'over:<used>:<limit>'.
 */
const CLAIM_SCRIPT = `${EFFECTIVE}
local field = 'k:' .. ARGV[2]
if redis.call('HEXISTS', KEYS[2], field) == 1 then return 'ok' end
local used = tonumber(redis.call('HGET', KEYS[2], 'used') or '0')
local amount = tonumber(ARGV[3])
if limit >= 0 and used + amount > limit then return 'over:' .. used .. ':' .. limit end
redis.call('HINCRBY', KEYS[2], 'used', amount)
redis.call('HSET', KEYS[2], field, ARGV[3])
redis.call('EXPIRE', KEYS[2], ${STAKES_TTL_SECONDS})
return 'ok'
`;

/** KEYS: stakes(day). ARGV: ledger key. Gives back one counted stake whose reserve never happened. Idempotent. */
const RELEASE_SCRIPT = `
local field = 'k:' .. ARGV[1]
local amount = tonumber(redis.call('HGET', KEYS[1], field) or '0')
if amount > 0 then
  redis.call('HINCRBY', KEYS[1], 'used', -amount)
  redis.call('HDEL', KEYS[1], field)
end
return 'ok'
`;

/**
 * KEYS: limits. ARGV: now, requested ('none' or digits).
 * Lowering (or a first limit) applies now and clears any waiting change; raising or removing waits PENDING_MS.
 * Returns 'now' or 'pending'.
 */
const SET_SCRIPT = `${EFFECTIVE}
local requested = ARGV[2]
local lower = requested ~= 'none' and (limit < 0 or tonumber(requested) <= limit)
if lower then
  redis.call('HSET', KEYS[1], 'dailyLimit', requested)
  redis.call('HDEL', KEYS[1], 'pendingLimit', 'pendingAt')
  return 'now'
end
redis.call('HSET', KEYS[1], 'pendingLimit', requested, 'pendingAt', tostring(now + ${PENDING_MS}))
return 'pending'
`;

/** KEYS: limits, stakes(day). ARGV: now. Returns [limit or -1, pendingLimit or '', pendingAt or 0, used]. */
const READ_SCRIPT = `${EFFECTIVE}
local used = tonumber(redis.call('HGET', KEYS[2], 'used') or '0')
return { tostring(limit), redis.call('HGET', KEYS[1], 'pendingLimit') or '', redis.call('HGET', KEYS[1], 'pendingAt') or '0', tostring(used) }
`;

function redis() {
  const client = getRedisClient();
  if (!client)
    throw new AppError('Your casino limits could not be checked. Try again shortly.', 503, 'LIMITS_UNAVAILABLE', true);
  return client;
}

/** Turn a storage failure into a refusal: an unreadable limit never means "no limit". */
async function failClosed<T>(run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (error) {
    if (error instanceof AppError || (error as { code?: unknown })?.code === 'DAILY_LIMIT') throw error;
    throw new AppError('Your casino limits could not be checked. Try again shortly.', 503, 'LIMITS_UNAVAILABLE', true);
  }
}

export type PlayLimits = PlayLimitsView;

export async function readPlayLimits(owner: string, server: string, now = Date.now()): Promise<PlayLimits> {
  return failClosed(async () => {
    const raw = (await redis().eval(
      READ_SCRIPT,
      [casinoRoundKeys.limits(owner, server), casinoRoundKeys.stakes(owner, server, stakeDay(now))],
      [String(now)],
    )) as unknown;
    if (!Array.isArray(raw) || raw.length !== 4) throw new Error('Unexpected limits reply');
    const [limit, pendingLimit, pendingAt, used] = raw.map(String);
    const pendingFrom = Number(pendingAt);
    return {
      dailyLimit: limit === '-1' ? null : limit,
      pending: pendingFrom > 0 ? { limit: pendingLimit === 'none' ? null : pendingLimit, from: pendingFrom } : null,
      usedToday: used,
      resetsAt: nextReset(now),
    };
  });
}

/**
 * Set, lower, raise or remove the daily limit. `limit` is whole Solaris as a decimal string, or null to remove it.
 * Returns whether the change applied now or waits 24 hours.
 */
export async function setDailyLimit(
  owner: string,
  server: string,
  limit: string | null,
  now = Date.now(),
): Promise<{ applied: 'now' | 'pending'; limits: PlayLimits }> {
  if (limit !== null && (!/^[1-9][0-9]{0,12}$/.test(limit) || BigInt(limit) > DAILY_LIMIT_MAX))
    throw new AppError('Choose a daily limit between 1 and 1,000,000,000,000 Solaris.', 400, 'INVALID_REQUEST', true);
  const applied = await failClosed(
    async () =>
      (await redis().eval(SET_SCRIPT, [casinoRoundKeys.limits(owner, server)], [String(now), limit ?? 'none'])) as
        'now' | 'pending',
  );
  void recordAudit({
    event: 'casino.limit.set',
    outcome: 'success',
    actor: owner,
    data: { dailyLimit: limit, applied },
  });
  return { applied, limits: await readPlayLimits(owner, server, now) };
}

/**
 * Whether the member has used up today's allowance (used >= limit). Poker chips are not Solaris, so poker does not
 * count against the limit, but a member who has reached it cannot sit down at a poker table that day either.
 */
export async function dailyLimitReached(owner: string, server: string, now = Date.now()): Promise<boolean> {
  const limits = await readPlayLimits(owner, server, now);
  return limits.dailyLimit !== null && BigInt(limits.usedToday) >= BigInt(limits.dailyLimit);
}

/** The engine port: count each wager reserve against today's limit before it happens. */
export function stakeLimitPort(now: () => number = Date.now): StakeLimitPort {
  return {
    async claim(owner, server, key, amount) {
      const at = now();
      const answer = await failClosed(
        async () =>
          (await redis().eval(
            CLAIM_SCRIPT,
            [casinoRoundKeys.limits(owner, server), casinoRoundKeys.stakes(owner, server, stakeDay(at))],
            [String(at), key, amount.toString()],
          )) as string,
      );
      if (answer !== 'ok') throw engineError('DAILY_LIMIT', 'Daily stake limit reached');
    },
    async release(owner, server, key) {
      // The stake belonged to the day it was claimed on; a release straddling midnight is checked on both days.
      const at = now();
      const days = new Set([stakeDay(at), stakeDay(at - 86_400_000)]);
      await failClosed(async () => {
        for (const day of days) await redis().eval(RELEASE_SCRIPT, [casinoRoundKeys.stakes(owner, server, day)], [key]);
      });
    },
  };
}
