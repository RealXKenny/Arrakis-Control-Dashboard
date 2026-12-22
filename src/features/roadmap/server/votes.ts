import '../../../lib/assert-server';
import { createHash } from 'node:crypto';
import { z } from 'zod';
import { assertSameOrigin, json, requireApiSession } from '../../../server/http';
import { currentSession } from '../../auth/server/session';
import { readBoundedBody } from '../../../lib/http/bounded-body';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import { spendReadBudget } from '../../../server/read-budget';
import { getRedisClient } from '../../../lib/redis/client';
import { AppError } from '../../../lib/errors';
import { moveVotes, VOTE_ROOT, votersKey } from './migrate';
import { readRoadmap } from './roadmap';

/**
 * Roadmap votes (#32): one vote per account per entry. All keys share the `{roadmap-votes}` hash tag so a vote changes
 * the voter set, the member's own list and the public count atomically on Redis Cluster too. Members are stored as a
 * SHA-256 of their account ID; the public response carries only counts, and a member sees which entries they voted for.
 */
const ROOT = VOTE_ROOT;
const COUNTS = `${ROOT}:counts`;
const voters = votersKey;
const mine = (member: string) => `${ROOT}:member:${member}`;
const memberHash = (userId: string) => createHash('sha256').update(`roadmap-vote\0${userId}`).digest('hex');
const MAX_VOTES_PER_MEMBER = 100;

const TOGGLE = `-- roadmap-vote-v1
if ARGV[3] == '1' then
  if redis.call('SISMEMBER', KEYS[1], ARGV[1]) == 1 then return redis.call('HGET', KEYS[3], ARGV[2]) or 0 end
  if redis.call('SCARD', KEYS[2]) >= tonumber(ARGV[4]) then return -1 end
  redis.call('SADD', KEYS[1], ARGV[1])
  redis.call('SADD', KEYS[2], ARGV[2])
  return redis.call('HINCRBY', KEYS[3], ARGV[2], 1)
end
if redis.call('SREM', KEYS[1], ARGV[1]) == 1 then
  redis.call('SREM', KEYS[2], ARGV[2])
  local left = redis.call('HINCRBY', KEYS[3], ARGV[2], -1)
  if left <= 0 then redis.call('HDEL', KEYS[3], ARGV[2]) return 0 end
  return left
end
return redis.call('HGET', KEYS[3], ARGV[2]) or 0`;

const voteSchema = z
  .object({ entry: z.string().regex(/^([0-9a-f]{8}|[\w.-]{1,100}\/[\w.-]{1,100}#[1-9]\d{0,8})$/), vote: z.boolean() })
  .strict();

function storage() {
  const redis = getRedisClient();
  if (!redis) throw new AppError('Voting is unavailable right now.', 503, 'VOTES_UNAVAILABLE', true);
  return redis;
}

async function readCounts(): Promise<Record<string, number>> {
  let raw = await storage().command(['HGETALL', COUNTS]);
  const old = Array.isArray(raw)
    ? raw.map(String).filter((field, index) => index % 2 === 0 && field.includes('#'))
    : [];
  // Votes cast before 3.0.2 move to the entries' new ids, once.
  if (old.length && (await moveVotes(storage(), old, (await readRoadmap()).data.entries)))
    raw = await storage().command(['HGETALL', COUNTS]);
  const counts: Record<string, number> = {};
  if (Array.isArray(raw))
    for (let i = 0; i + 1 < raw.length && i < 2000; i += 2) {
      const value = Number(raw[i + 1]);
      if (Number.isInteger(value) && value > 0) counts[String(raw[i])] = value;
    }
  return counts;
}

async function readMine(userId: string): Promise<string[]> {
  const raw = await storage().command(['SMEMBERS', mine(memberHash(userId))]);
  return Array.isArray(raw) ? raw.map(String).slice(0, MAX_VOTES_PER_MEMBER) : [];
}

/** Public: counts for everyone; `mine` and `signedIn` only reflect the caller's own session. */
export async function getRoadmapVotes(): Promise<Response> {
  const budget = await spendReadBudget();
  if (!budget.allowed) return json({ ok: false, error: 'Too many requests. Try again shortly.' }, 429);
  const session = await currentSession();
  try {
    // Counts first: reading them carries old votes over before the member's own list is read.
    const counts = await readCounts();
    const own = session ? await readMine(session.user.id) : [];
    return json({ ok: true, counts, mine: own, signedIn: Boolean(session) });
  } catch {
    return json({ ok: false, error: 'Votes are unavailable right now.' }, 503);
  }
}

export async function postRoadmapVote(request: Request): Promise<Response> {
  assertSameOrigin(request);
  const session = await requireApiSession();
  const limit = await checkRateLimit(`v2:roadmap-vote:${session.user.id}`, { limit: 30, windowMs: 60_000 });
  if (!limit.allowed || limit.storageUnavailable)
    throw new AppError(
      'Too many votes. Try again shortly.',
      limit.storageUnavailable ? 503 : 429,
      'VOTES_LIMITED',
      true,
    );
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json')
    throw new AppError('Send the vote as JSON.', 415, 'UNSUPPORTED_MEDIA_TYPE', true);
  const bytes = await readBoundedBody(request, 512);
  if (!bytes) throw new AppError('Vote request is too large.', 413, 'PAYLOAD_TOO_LARGE', true);
  let input: z.infer<typeof voteSchema>;
  try {
    input = voteSchema.parse(JSON.parse(new TextDecoder().decode(bytes)));
  } catch {
    throw new AppError('Choose an entry from the roadmap.', 400, 'INVALID_VOTE', true);
  }
  // Only entries currently on the public roadmap (from the shared cache, no extra GitHub request) can be voted on.
  await readCounts();
  const entry = (await readRoadmap()).data.entries.find(
    (row) => row.id === input.entry || row.legacyId === input.entry,
  );
  if (!entry) throw new AppError('That entry is no longer on the roadmap.', 404, 'ROADMAP_ENTRY_NOT_FOUND', true);
  if (input.vote && entry.status === 'released')
    throw new AppError('Released entries cannot be voted on.', 409, 'ROADMAP_ENTRY_RELEASED', true);
  const member = memberHash(session.user.id);
  const result = Number(
    await storage().eval(
      TOGGLE,
      [voters(entry.id), mine(member), COUNTS],
      [member, entry.id, input.vote ? '1' : '0', MAX_VOTES_PER_MEMBER],
    ),
  );
  if (result < 0)
    throw new AppError(`You can vote for up to ${MAX_VOTES_PER_MEMBER} entries.`, 409, 'VOTE_LIMIT', true);
  return json({ ok: true, entry: entry.id, count: result, voted: input.vote });
}
