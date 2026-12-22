import '../../../lib/assert-server';
import { createHash } from 'node:crypto';
import type { RoadmapEntry } from '../model';

/**
 * Votes and follows saved before 3.0.2 are keyed `owner/repository#number`. They move to the entry's eight-character id
 * the first time they are read. Both moves are safe to repeat.
 */
export const VOTE_ROOT = 'arrakis:{roadmap-votes}:v1';
export const votersKey = (entry: string) => `${VOTE_ROOT}:voters:${createHash('sha256').update(entry).digest('hex')}`;

const MOVE_VOTES = `-- roadmap-vote-move-v1
for _, member in ipairs(redis.call('SMEMBERS', KEYS[1])) do
  redis.call('SADD', KEYS[2], member)
  redis.call('SREM', ARGV[3] .. member, ARGV[1])
  redis.call('SADD', ARGV[3] .. member, ARGV[2])
end
local count = redis.call('SCARD', KEYS[2])
if count > 0 then redis.call('HSET', KEYS[3], ARGV[2], count) end
redis.call('HDEL', KEYS[3], ARGV[1])
redis.call('DEL', KEYS[1])
return count`;

type Script = { eval(script: string, keys: string[], args: Array<string | number>): Promise<unknown> };

/** Moves the votes of every listed entry that still has some under its old key. Returns whether anything moved. */
export async function moveVotes(
  redis: Script,
  countedKeys: readonly string[],
  entries: readonly RoadmapEntry[],
): Promise<boolean> {
  const byLegacy = new Map(entries.map((entry) => [entry.legacyId, entry.id]));
  let moved = false;
  for (const legacy of countedKeys) {
    const id = byLegacy.get(legacy);
    if (!id) continue;
    await redis.eval(
      MOVE_VOTES,
      [votersKey(legacy), votersKey(id), `${VOTE_ROOT}:counts`],
      [legacy, id, `${VOTE_ROOT}:member:`],
    );
    moved = true;
  }
  return moved;
}
