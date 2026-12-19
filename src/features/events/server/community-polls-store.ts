import '../../../lib/assert-server';
import { getRedisClient } from '../../../lib/redis/client';
import { sortPolls, type CommunityPoll } from '../polls';

/**
 * Snapshots of the bot's community polls (bot #104), one hash field per poll number. The bot is the source of truth
 * and re-sends a poll whenever it changes, so this keeps only the newest `KEEP_POLLS` by creation time and needs no
 * migration: a lost key fills again as polls change. Single key, so it works on a Redis cluster.
 */
const KEY = 'arrakis:community-polls:v1';
export const KEEP_POLLS = 50;
/** Most polls shown on the page. */
export const SHOWN_POLLS = 20;

function parse(value: unknown): CommunityPoll | null {
  if (typeof value !== 'string') return null;
  try {
    const poll = JSON.parse(value) as CommunityPoll;
    return typeof poll?.id === 'number' && Array.isArray(poll.options) ? poll : null;
  } catch {
    return null;
  }
}

async function readAll(): Promise<CommunityPoll[]> {
  const redis = getRedisClient();
  if (!redis) throw new Error('Redis is not configured.');
  const flat = (await redis.command(['HGETALL', KEY])) as unknown;
  const values: unknown[] = Array.isArray(flat)
    ? flat.filter((_, index) => index % 2 === 1)
    : flat && typeof flat === 'object'
      ? Object.values(flat)
      : [];
  return values.map(parse).filter((poll): poll is CommunityPoll => poll !== null);
}

/**
 * Stores the bot's latest snapshot of a poll, replacing the previous one. A snapshot older than the stored one (an
 * open poll arriving after its closed snapshot, when the bot retried late) is ignored, so a closed poll never reopens.
 * Throws when Redis is missing or fails.
 */
export async function saveCommunityPoll(poll: CommunityPoll): Promise<boolean> {
  const redis = getRedisClient();
  if (!redis) throw new Error('Redis is not configured.');
  const field = String(poll.id);
  const stored = parse(await redis.command(['HGET', KEY, field]));
  if (stored?.status === 'closed' && poll.status === 'open') return false;
  await redis.command(['HSET', KEY, field, JSON.stringify(poll)]);
  const count = Number(await redis.command(['HLEN', KEY]));
  if (count > KEEP_POLLS) {
    const oldest = (await readAll())
      .sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt) || a.id - b.id)
      .slice(0, count - KEEP_POLLS)
      .map((old) => String(old.id));
    if (oldest.length) await redis.command(['HDEL', KEY, ...oldest]);
  }
  return true;
}

/** The polls to show: open ones first, then the most recently closed, at most `SHOWN_POLLS`. Throws on Redis failure. */
export async function listCommunityPolls(): Promise<CommunityPoll[]> {
  return sortPolls(await readAll()).slice(0, SHOWN_POLLS);
}
