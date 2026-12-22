import '../../../lib/assert-server';
import { AppError } from '../../../lib/errors';
import { getRedisClient } from '../../../lib/redis/client';
import { guildBankKeys } from '../../../lib/redis/keys';
import { logger } from '../../../lib/logger';
import { bankError } from '../transfers/service';
import { NO_GUILD_BANK_LIMITS, parseGuildBankLimits, limitDay, type GuildBankLimits } from '../guild/limits';

/**
 * Storage for guild bank daily withdrawal limits (#104), beside the vault under the same `{guildbank:<guild>}` tag, so
 * the limit check and the usage count run in one Lua script and two withdrawals at once can never both slip under a
 * limit that only one of them fits.
 *
 * - `guildBankKeys.limits(guild)`: `{ solarisPerDay, itemsPerDay, updatedAt, updatedByName }`, no expiry.
 * - `guildBankKeys.usage(guild, day)`: hash of what each account withdrew that UTC day (`s:<account>` Solaris,
 *   `i:<account>` item units) plus `k:<idempotency key>` markers so a retried withdrawal is counted once. It expires
 *   two days after it is first written, long after the day it counts has ended.
 */

const GUILD = /^[a-zA-Z0-9_-]{1,128}$/;
const ACCOUNT = /^[A-Za-z0-9_.-]{1,64}$/;
const KEY = /^[A-Za-z0-9_.-]{8,80}$/;
const USAGE_TTL_SECONDS = 2 * 24 * 60 * 60;

export type StoredGuildBankLimits = GuildBankLimits & { updatedAt: number | null; updatedByName: string | null };

function client() {
  const redis = getRedisClient();
  if (!redis) throw new AppError('The guild bank is unavailable.', 503, 'STORAGE_UNAVAILABLE', true);
  return redis;
}

function check(guildId: string, account?: string, key?: string) {
  if (!GUILD.test(guildId)) throw bankError('INVALID_REQUEST', 'Invalid guild');
  if (account !== undefined && !ACCOUNT.test(account)) throw bankError('INVALID_REQUEST', 'Invalid account');
  if (key !== undefined && !KEY.test(key)) throw bankError('INVALID_REQUEST', 'Invalid request key');
}

/**
 * The guild's saved limits, or none. A stored document that cannot be read is an error, never "no limits": falling
 * back to unlimited would silently remove the protection the leader set.
 * @throws AppError 503 for an unreadable document.
 */
export async function readGuildBankLimits(guildId: string): Promise<StoredGuildBankLimits> {
  check(guildId);
  const raw = await client().command(['GET', guildBankKeys.limits(guildId)]);
  if (raw === null || raw === undefined) return { ...NO_GUILD_BANK_LIMITS, updatedAt: null, updatedByName: null };
  try {
    const value = JSON.parse(String(raw)) as Record<string, unknown>;
    const limits = parseGuildBankLimits({ solarisPerDay: value.solarisPerDay, itemsPerDay: value.itemsPerDay });
    if (!limits) throw new Error('invalid limits');
    return {
      ...limits,
      updatedAt: typeof value.updatedAt === 'number' ? value.updatedAt : null,
      updatedByName: typeof value.updatedByName === 'string' ? value.updatedByName : null,
    };
  } catch (error) {
    logger.error('Guild bank limits are unreadable', { guildId, error });
    throw new AppError('The guild bank limits could not be read.', 503, 'GUILD_BANK_LIMITS_UNAVAILABLE', true);
  }
}

/** Replaces the guild's limits; both null deletes them (no limits). */
export async function saveGuildBankLimits(
  guildId: string,
  limits: GuildBankLimits,
  byName: string,
  now = Date.now(),
): Promise<StoredGuildBankLimits> {
  check(guildId);
  const key = guildBankKeys.limits(guildId);
  if (limits.solarisPerDay === null && limits.itemsPerDay === null) {
    await client().command(['DEL', key]);
    return { ...NO_GUILD_BANK_LIMITS, updatedAt: now, updatedByName: byName.slice(0, 64) };
  }
  const stored: StoredGuildBankLimits = { ...limits, updatedAt: now, updatedByName: byName.slice(0, 64) };
  await client().command(['SET', key, JSON.stringify(stored)]);
  return stored;
}

// KEYS[1] limits, KEYS[2] usage. ARGV: 1 account, 2 'solaris'|'items', 3 amount, 4 idempotency key, 5 ttl.
// Returns 'ok' (counted now or already counted for this key), 'over' (would pass the limit; nothing counted).
const RESERVE = `
-- guild-bank-allowance
if redis.call('HEXISTS', KEYS[2], 'k:' .. ARGV[4]) == 1 then return 'ok' end
local raw = redis.call('GET', KEYS[1])
local limit = nil
if raw then
  local ok, doc = pcall(cjson.decode, raw)
  if not ok or type(doc) ~= 'table' then return 'invalid' end
  if ARGV[2] == 'solaris' then limit = tonumber(doc.solarisPerDay) else limit = tonumber(doc.itemsPerDay) end
end
local field = (ARGV[2] == 'solaris' and 's:' or 'i:') .. ARGV[1]
local used = tonumber(redis.call('HGET', KEYS[2], field) or '0')
local amount = tonumber(ARGV[3])
if limit and used + amount > limit then return 'over' end
redis.call('HINCRBY', KEYS[2], field, ARGV[3])
redis.call('HSET', KEYS[2], 'k:' .. ARGV[4], ARGV[3])
if redis.call('TTL', KEYS[2]) < 0 then redis.call('EXPIRE', KEYS[2], ARGV[5]) end
return 'ok'
`;

// Gives back what a withdrawal counted, once, when it moved nothing. ARGV: 1 account, 2 kind, 3 idempotency key.
const RELEASE = `
-- guild-bank-allowance-release
local counted = redis.call('HGET', KEYS[1], 'k:' .. ARGV[3])
if not counted then return 0 end
local field = (ARGV[2] == 'solaris' and 's:' or 'i:') .. ARGV[1]
redis.call('HINCRBY', KEYS[1], field, -tonumber(counted))
redis.call('HDEL', KEYS[1], 'k:' .. ARGV[3])
return 1
`;

export type AllowanceAsset = { kind: 'solaris'; amount: bigint } | { kind: 'items'; amount: number };

/**
 * Counts a direct withdrawal against the member's daily limit, atomically with the check.
 * @returns `ok` (counted, or this idempotency key was counted already) or `over` (would pass the limit; nothing
 * counted, so the caller turns it into an over-limit request).
 */
export async function reserveAllowance(
  guildId: string,
  account: string,
  asset: AllowanceAsset,
  idempotencyKey: string,
  now = Date.now(),
): Promise<'ok' | 'over'> {
  check(guildId, account, idempotencyKey);
  const result = String(
    await client().eval(
      RESERVE,
      [guildBankKeys.limits(guildId), guildBankKeys.usage(guildId, limitDay(now))],
      [account, asset.kind, asset.amount.toString(), idempotencyKey, USAGE_TTL_SECONDS],
    ),
  );
  if (result === 'ok' || result === 'over') return result;
  throw new AppError('The guild bank limits could not be read.', 503, 'GUILD_BANK_LIMITS_UNAVAILABLE', true);
}

/** Gives back a counted withdrawal that moved nothing (it failed). Safe to repeat. */
export async function releaseAllowance(
  guildId: string,
  account: string,
  kind: AllowanceAsset['kind'],
  idempotencyKey: string,
  day: string,
): Promise<void> {
  check(guildId, account, idempotencyKey);
  await client().eval(RELEASE, [guildBankKeys.usage(guildId, day)], [account, kind, idempotencyKey]);
}

/** What the account withdrew today (UTC), for the panel. */
export async function readAllowanceUsage(
  guildId: string,
  account: string,
  now = Date.now(),
): Promise<{ day: string; solarisUsed: string; itemsUsed: number }> {
  check(guildId, account);
  const day = limitDay(now);
  const raw = await client().command(['HMGET', guildBankKeys.usage(guildId, day), `s:${account}`, `i:${account}`]);
  const [solaris, items] = Array.isArray(raw) ? raw : [null, null];
  return {
    day,
    solarisUsed: solaris == null ? '0' : String(BigInt(String(solaris))),
    itemsUsed: items == null ? 0 : Number(items),
  };
}
