import '../../../lib/assert-server';
import { AppError } from '../../../lib/errors';
import { getRedisClient } from '../../../lib/redis/client';
import { duelKeys } from '../../../lib/redis/keys';
import type { Duel, DuelDeps } from '../duels/service';

/** Finished duels are kept this long, so a repeated request still finds its answer. */
const RETENTION_SECONDS = 90 * 24 * 60 * 60;

const CREATE_SCRIPT = `
if not redis.call('SET', KEYS[1], ARGV[1], 'NX') then return 0 end
redis.call('ZADD', KEYS[2], ARGV[2], ARGV[3])
return 1
`;

const SAVE_SCRIPT = `
if ARGV[4] == '1' then
  redis.call('SET', KEYS[1], ARGV[1], 'EX', ARGV[5])
  redis.call('ZREM', KEYS[2], ARGV[3])
else
  redis.call('SET', KEYS[1], ARGV[1])
  redis.call('ZADD', KEYS[2], ARGV[2], ARGV[3])
end
return 1
`;

function client() {
  const redis = getRedisClient();
  if (!redis) throw new AppError('The bank is unavailable.', 503, 'STORAGE_UNAVAILABLE', true);
  return redis;
}

export const duelStore: DuelDeps['store'] = {
  async get(id) {
    const json = await client().command(['GET', duelKeys.duel(id)]);
    return json ? (JSON.parse(String(json)) as Duel) : null;
  },
  async create(duel) {
    const result = await client().eval(
      CREATE_SCRIPT,
      [duelKeys.duel(duel.id), duelKeys.open],
      [JSON.stringify(duel), duel.updatedAt, duel.id],
    );
    return Number(result) === 1;
  },
  async save(duel) {
    const done = duel.state === 'completed' || duel.state === 'failed';
    await client().eval(
      SAVE_SCRIPT,
      [duelKeys.duel(duel.id), duelKeys.open],
      [JSON.stringify(duel), duel.updatedAt, duel.id, done ? '1' : '0', RETENTION_SECONDS],
    );
  },
  async listOpen(before, limit) {
    const rows = await client().command([
      'ZRANGEBYSCORE',
      duelKeys.open,
      '-inf',
      String(before),
      'LIMIT',
      '0',
      String(limit),
    ]);
    return Array.isArray(rows) ? rows.map(String) : [];
  },
};
