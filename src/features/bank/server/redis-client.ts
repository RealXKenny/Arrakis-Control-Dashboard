import { AppError } from '../../../lib/errors';
import { getRedisClient } from '../../../lib/redis/client';

export function bankRedis() {
  const redis = getRedisClient();
  if (!redis) throw new AppError('The bank is unavailable.', 503, 'STORAGE_UNAVAILABLE', true);
  return redis;
}
