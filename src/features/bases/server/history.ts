import '../../../lib/assert-server';
import { solidoKeys } from '../../../lib/redis/keys';
import { getRedisClient } from '../../../lib/redis/client';
import { AppError } from '../../../lib/errors';
import { withTimeout } from '../../../lib/http/timeout';
import type { ImportRecord } from '../types';
import { easternDay } from '../../../lib/time/eastern';
function client() {
  const redis = getRedisClient();
  if (!redis) throw new AppError('Import tracking is unavailable.', 503, 'STORAGE_UNAVAILABLE', true);
  return redis;
}
const key = (owner: string, day = easternDay(Date.now())) => solidoKeys.history(owner, day);
export async function reserveImport(owner: string, record: ImportRecord) {
  const result = await withTimeout(
    client().eval(
      `
    local existing = redis.call('GET', KEYS[2])
    if existing then return existing end
    if redis.call('HLEN', KEYS[1]) >= 10 then return 'LIMIT' end
    redis.call('SET', KEYS[2], ARGV[2], 'EX', 172800)
    redis.call('HSET', KEYS[1], ARGV[1], ARGV[2])
    redis.call('EXPIRE', KEYS[1], 172800)
    return 'NEW'
  `,
      [key(owner), solidoKeys.operation(owner, record.id)],
      [record.id, JSON.stringify(record)],
    ),
    12000,
  );
  if (result === 'LIMIT')
    throw new AppError('Daily limit reached: 10 import attempts per day (New York time).', 429, 'DAILY_LIMIT', true);
  return result === 'NEW' ? null : ((typeof result === 'string' ? JSON.parse(result) : result) as ImportRecord);
}
export async function finishImport(owner: string, record: ImportRecord) {
  await withTimeout(
    client().eval(
      `redis.call('SET', KEYS[2], ARGV[2], 'EX', 172800); redis.call('HSET', KEYS[1], ARGV[1], ARGV[2]); redis.call('EXPIRE', KEYS[1], 172800); return 1`,
      [key(owner, record.at.slice(0, 10)), solidoKeys.operation(owner, record.id)],
      [record.id, JSON.stringify(record)],
    ),
    12000,
  );
}
