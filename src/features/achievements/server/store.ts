import '../../../lib/assert-server';
import { getRedisClient } from '../../../lib/redis/client';

/**
 * Achievement storage. Single-key records only (no scripts), so no hash tag is needed.
 *
 *  - `arrakis:achievements:discord:<user>`: a set of the Discord achievement ids the bot reported for that member.
 *  - `arrakis:achievements:claim:<scope>`: one claim marker per earned reward (`game:<id>:<character>` or
 *    `discord:<id>:<user>`), written `SET NX` so the first account to collect binds the reward, and kept for good so a
 *    reward is never paid twice. The marker also locks the amount at the first collection.
 *
 * Without Redis, process memory stands in (development and tests); the bank itself needs Redis anyway.
 */
const ROOT = 'arrakis:achievements';
const MAX_DISCORD = 64;

export type ClaimRecord = { state: 'paying' | 'paid'; owner: string; amount: string; at: number };

const memoryClaims = new Map<string, ClaimRecord>();
const memoryUnlocks = new Map<string, Set<string>>();
const claimKey = (scope: string) => `${ROOT}:claim:${scope}`;
const discordKey = (userId: string) => `${ROOT}:discord:${userId}`;

export function resetAchievementStoreForTests() {
  memoryClaims.clear();
  memoryUnlocks.clear();
}

function validClaim(raw: unknown): ClaimRecord | null {
  if (!raw || typeof raw !== 'object') return null;
  const record = raw as ClaimRecord;
  return typeof record.owner === 'string' && /^\d{1,15}$/.test(String(record.amount)) ? record : null;
}

export async function readClaim(scope: string): Promise<ClaimRecord | null> {
  const client = getRedisClient();
  return validClaim(client ? await client.get<ClaimRecord>(claimKey(scope)) : memoryClaims.get(claimKey(scope)));
}

/** Writes a claim marker; with `onlyIfNew`, only when none exists yet (`SET NX`). Returns whether it was written. */
export async function writeClaim(scope: string, record: ClaimRecord, onlyIfNew = false): Promise<boolean> {
  const key = claimKey(scope);
  const client = getRedisClient();
  if (!client) {
    if (onlyIfNew && memoryClaims.has(key)) return false;
    memoryClaims.set(key, { ...record });
    return true;
  }
  const args: Array<string | number> = ['SET', key, JSON.stringify(record)];
  if (onlyIfNew) args.push('NX');
  return (await client.command(args)) === 'OK';
}

export async function dropClaim(scope: string): Promise<void> {
  const client = getRedisClient();
  if (client) await client.del(claimKey(scope));
  else memoryClaims.delete(claimKey(scope));
}

/** Adds the reported ids to the member's unlocked Discord achievements; returns the ids that were not known before. */
export async function recordDiscordUnlocks(userId: string, ids: readonly string[]): Promise<string[]> {
  const known = new Set(await discordUnlocks(userId));
  const fresh = [...new Set(ids)].filter((id) => !known.has(id)).slice(0, MAX_DISCORD);
  if (fresh.length === 0) return [];
  const client = getRedisClient();
  if (client) await client.command(['SADD', discordKey(userId), ...fresh]);
  else memoryUnlocks.set(userId, new Set([...known, ...fresh]));
  return fresh;
}

export async function discordUnlocks(userId: string): Promise<string[]> {
  const client = getRedisClient();
  if (!client) return [...(memoryUnlocks.get(userId) ?? [])];
  const raw = await client.command(['SMEMBERS', discordKey(userId)]);
  return Array.isArray(raw) ? raw.map(String).slice(0, MAX_DISCORD) : [];
}
