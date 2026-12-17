import '../../../lib/assert-server';
import { getRedisClient } from '../../../lib/redis/client';
import { DONE_TTL, HOLD_SCRIPT, MAX_ENTRIES, PENDING_TTL, SEALED_TTL, SEEN_TTL } from './dm-digest-store';

/**
 * Storage for Discord DMs held during a member's quiet hours (#131).
 *
 * It mirrors the daily digest store (`dm-digest-store.ts`) with its own keys, so a member who moves between quiet
 * hours and the digest never has one buffer cut by the other's schedule. Per member, under one hash tag:
 * - `…:pending`: held DMs (compact JSON by item id, at most `MAX_ENTRIES`, the rest counted in `#overflow`).
 * - `…:seen`: ids already held, so an item the feed serves on several polls is held once.
 * - `…:done:<day>`: set (NX) when the bundle for that local day was cut, so only one bundle is cut per local day.
 * - `…:sealed:<day>`: the pending hash, renamed when quiet hours end; served until it expires (`SEALED_TTL`).
 *
 * `arrakis:dm-quiet:v1:members` is a set of members with something held or sealed, so the feed only checks those
 * members each poll. It lives outside the per-member hash tag, so adding and removing members are separate calls;
 * `releaseQuietMember` re-adds a member when a hold raced with the removal.
 */
const MEMBERS = 'arrakis:dm-quiet:v1:members';
const SNOWFLAKE = /^\d{15,25}$/;
const DAY = /^\d{4}-\d{2}-\d{2}$/;
/** Members the feed checks per poll; members past this wait for a later poll after earlier ones are released. */
export const MAX_QUIET_MEMBERS = 5_000;

export const quietKeys = {
  members: MEMBERS,
  pending: (user: string) => `arrakis:{dm-quiet:${user}}:pending`,
  seen: (user: string) => `arrakis:{dm-quiet:${user}}:seen`,
  done: (user: string, day: string) => `arrakis:{dm-quiet:${user}}:done:${day}`,
  sealed: (user: string, day: string) => `arrakis:{dm-quiet:${user}}:sealed:${day}`,
};

/**
 * Cuts the bundle when `ARGV[1]` is 1 (once per local day, and only when something is pending), then returns the
 * sealed bundles of the day and the day before, and whether anything is still pending.
 */
const STATE_SCRIPT = `-- dm-quiet-state
if ARGV[1] == '1' and redis.call('EXISTS', KEYS[1]) == 1 and redis.call('SET', KEYS[3], '1', 'NX', 'EX', tonumber(ARGV[3])) then
  redis.call('RENAME', KEYS[1], KEYS[2])
  redis.call('EXPIRE', KEYS[2], tonumber(ARGV[2]))
end
return { redis.call('HGETALL', KEYS[2]), redis.call('HGETALL', KEYS[4]), redis.call('EXISTS', KEYS[1]) }`;

function redis() {
  const client = getRedisClient();
  if (!client) throw new Error('Redis is not configured.');
  return client;
}

/**
 * Holds one DM until the member's quiet hours end and lists the member for the feed. Returns false when Redis refused
 * either write, so the caller keeps the item due and the hold is retried on the next poll (the seen mark makes a
 * repeat hold harmless).
 */
export async function holdForQuiet(userId: string, itemId: string, entry: string): Promise<boolean> {
  if (!SNOWFLAKE.test(userId) || itemId.length < 1 || itemId.length > 400) return false;
  try {
    await redis().command(['SADD', MEMBERS, userId]);
    await redis().eval(
      HOLD_SCRIPT,
      [quietKeys.pending(userId), quietKeys.seen(userId)],
      [itemId, entry, MAX_ENTRIES, PENDING_TTL, SEEN_TTL],
    );
    return true;
  } catch {
    return false;
  }
}

/** Members with quiet-hour DMs held or sealed. Throws when the set can't be read. */
export async function readQuietMembers(): Promise<string[]> {
  const value = await redis().command(['SRANDMEMBER', MEMBERS, MAX_QUIET_MEMBERS]);
  return Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string' && SNOWFLAKE.test(id)) : [];
}

export interface QuietState {
  /** Sealed bundles by local day (`YYYY-MM-DD`), only days that have one. */
  sealed: Record<string, Record<string, string>>;
  /** Whether DMs are still waiting to be cut. */
  pending: boolean;
}

/**
 * One round trip per listed member and poll: cuts the bundle when `cut` is set, then returns the sealed bundles of
 * `day` and `previousDay`. Throws on Redis failure, so the caller keeps the member listed.
 */
export async function quietState(userId: string, day: string, previousDay: string, cut: boolean): Promise<QuietState> {
  if (!SNOWFLAKE.test(userId) || !DAY.test(day) || !DAY.test(previousDay)) return { sealed: {}, pending: false };
  const reply = await redis().eval(
    STATE_SCRIPT,
    [
      quietKeys.pending(userId),
      quietKeys.sealed(userId, day),
      quietKeys.done(userId, day),
      quietKeys.sealed(userId, previousDay),
    ],
    [cut ? '1' : '0', SEALED_TTL, DONE_TTL],
  );
  const sealed: Record<string, Record<string, string>> = {};
  if (!Array.isArray(reply)) throw new Error('Unexpected quiet-hours state reply.');
  [day, previousDay].forEach((name, index) => {
    const pairs = reply[index];
    if (!Array.isArray(pairs)) return;
    const fields: Record<string, string> = {};
    for (let at = 0; at + 1 < pairs.length; at += 2) {
      if (typeof pairs[at] === 'string' && typeof pairs[at + 1] === 'string') fields[pairs[at]] = pairs[at + 1];
    }
    if (Object.keys(fields).length) sealed[name] = fields;
  });
  return { sealed, pending: Number(reply[2]) === 1 };
}

/**
 * Takes a member off the list once nothing is held or sealed for them. A hold that lands between the state read and
 * this call is caught by the second check, which lists the member again.
 */
export async function releaseQuietMember(userId: string): Promise<void> {
  await redis().command(['SREM', MEMBERS, userId]);
  const left = await redis().command(['EXISTS', quietKeys.pending(userId)]);
  if (Number(left) === 1) await redis().command(['SADD', MEMBERS, userId]);
}
