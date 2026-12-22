import '../../../lib/assert-server';
import { baseBackupKeys } from '../../../lib/redis/keys';
import { getRedisClient } from '../../../lib/redis/client';
import { AppError } from '../../../lib/errors';
import { withTimeout } from '../../../lib/http/timeout';
import { easternDay } from '../../../lib/time/eastern';
export type BackupImportRecord = {
  id: string;
  name: string;
  at: string;
  status: 'pending' | 'imported' | 'failed' | 'unconfirmed';
  message: string;
};

/** Base backup imports per member per Eastern day. */
export const DAILY_IMPORTS = 3;
const KEEP_SECONDS = 172_800;

function client() {
  const redis = getRedisClient();
  if (!redis) throw new AppError('Import tracking is unavailable.', 503, 'STORAGE_UNAVAILABLE', true);
  return redis;
}
const day = (at = new Date().toISOString()) => easternDay(Date.parse(at));

/** Reserves one of today's imports; returns the earlier record when this request id was already used. */
export async function reserveImport(owner: string, entry: BackupImportRecord): Promise<BackupImportRecord | null> {
  const result = await withTimeout(
    client().eval(
      `
    local existing = redis.call('GET', KEYS[2])
    if existing then return existing end
    if redis.call('HLEN', KEYS[1]) >= tonumber(ARGV[3]) then return 'LIMIT' end
    redis.call('SET', KEYS[2], ARGV[2], 'EX', ARGV[4])
    redis.call('HSET', KEYS[1], ARGV[1], ARGV[2])
    redis.call('EXPIRE', KEYS[1], ARGV[4])
    return 'NEW'
  `,
      [baseBackupKeys.history(owner, day()), baseBackupKeys.operation(owner, entry.id)],
      [entry.id, JSON.stringify(entry), String(DAILY_IMPORTS), String(KEEP_SECONDS)],
    ),
    12000,
  );
  if (result === 'LIMIT')
    throw new AppError(
      `Daily limit reached: ${DAILY_IMPORTS} base backup imports per day (New York time).`,
      429,
      'DAILY_LIMIT',
      true,
    );
  return result === 'NEW' ? null : ((typeof result === 'string' ? JSON.parse(result) : result) as BackupImportRecord);
}

export async function finishImport(owner: string, entry: BackupImportRecord) {
  await withTimeout(
    client().eval(
      `redis.call('SET', KEYS[2], ARGV[2], 'EX', ARGV[3]); redis.call('HSET', KEYS[1], ARGV[1], ARGV[2]); redis.call('EXPIRE', KEYS[1], ARGV[3]); return 1`,
      [baseBackupKeys.history(owner, day(entry.at)), baseBackupKeys.operation(owner, entry.id)],
      [entry.id, JSON.stringify(entry), String(KEEP_SECONDS)],
    ),
    12000,
  );
}
