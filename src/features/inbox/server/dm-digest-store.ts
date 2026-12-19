import '../../../lib/assert-server';
import { getRedisClient } from '../../../lib/redis/client';
import { AppError } from '../../../lib/errors';
import { normalizeDigest, type DmDigest } from '../discord-dms';

/**
 * Storage for the daily DM digest (#114).
 *
 * Settings: one no-expiry hash, field = Discord user ID, value `{ hour, timeZone, updatedAt }`. Members on instant
 * DMs have no field. It is kept apart from the DM kind switches (`arrakis:discord-dms:v1`) so the bot's `/notify`,
 * which saves only those switches, can never wipe a member's digest choice, and so the feed can list every digest
 * member with one HGETALL (the hash only holds people who opted in).
 *
 * Per member, under one hash tag so every script touches a single slot on Cluster:
 * - `…:pending`: hash, item id → compact JSON of a held DM (at most `MAX_ENTRIES`, extra ones only counted in the
 *   `#overflow` field). Expires `PENDING_TTL` after the last change, so an abandoned buffer cannot grow forever.
 * - `…:seen`: hash of item ids already held. The reminders feed serves an item on every poll for its whole window,
 *   and some windows cross a digest, so without this an alert could be collected twice and land in two digests.
 * - `…:done:<day>`: marker that the member's digest for that local day was cut, set once (NX), so changing the hour
 *   later the same day never sends a second digest.
 * - `…:sealed:<day>`: the pending hash, renamed at cut time. The feed serves it until it expires, and the bot claims
 *   it once by its id, so a bot that is offline for a few hours still delivers the day's digest.
 */
const SETTINGS = 'arrakis:dm-digest:v1:settings';
const SNOWFLAKE = /^\d{15,25}$/;
const DAY = /^\d{4}-\d{2}-\d{2}$/;
/** Items one digest lists; the rest are counted so the member knows to open their inbox. */
export const MAX_ENTRIES = 20;
/** The feed lists at most this many digest members per poll (the settings hash only holds members who opted in). */
const MAX_MEMBERS = 5_000;
const HOUR = 3_600;
export const PENDING_TTL = 3 * 24 * HOUR;
/** Longer than any reminders feed window, so an item served again after the cut is still recognised. */
export const SEEN_TTL = 4 * 24 * HOUR;
export const DONE_TTL = 3 * 24 * HOUR;
/**
 * How long a cut digest stays in the feed for the bot to pick up (it polls every minute and claims each id once). Kept
 * short because the feed cannot tell when the bot has sent it, and every live digest is in every feed answer.
 */
export const SEALED_TTL = 3 * HOUR;

export const digestKeys = {
  settings: SETTINGS,
  pending: (user: string) => `arrakis:{dm-digest:${user}}:pending`,
  seen: (user: string) => `arrakis:{dm-digest:${user}}:seen`,
  done: (user: string, day: string) => `arrakis:{dm-digest:${user}}:done:${day}`,
  sealed: (user: string, day: string) => `arrakis:{dm-digest:${user}}:sealed:${day}`,
};

/**
 * Holds one item: only the first time this id is seen, and never past the entry limit (then it is only counted). Also
 * used by the quiet-hours store (#131) with its own keys.
 */
export const HOLD_SCRIPT = `-- dm-digest-hold
if redis.call('HSETNX', KEYS[2], ARGV[1], '1') == 0 then return 0 end
redis.call('EXPIRE', KEYS[2], tonumber(ARGV[5]))
local entries = redis.call('HLEN', KEYS[1])
if redis.call('HEXISTS', KEYS[1], '#overflow') == 1 then entries = entries - 1 end
if entries < tonumber(ARGV[3]) then
  redis.call('HSET', KEYS[1], ARGV[1], ARGV[2])
else
  redis.call('HINCRBY', KEYS[1], '#overflow', 1)
end
redis.call('EXPIRE', KEYS[1], tonumber(ARGV[4]))
return 1`;

const unavailable = () =>
  new AppError('Discord DM settings are unavailable. Try again shortly.', 503, 'DM_SETTINGS_UNAVAILABLE', true);

function redis() {
  const client = getRedisClient();
  if (!client) throw unavailable();
  return client;
}

function parseSetting(value: unknown): DmDigest | null {
  if (typeof value !== 'string' || value === '') return null;
  try {
    const digest = normalizeDigest(JSON.parse(value));
    if (!digest) throw new Error('not a digest');
    return digest;
  } catch {
    // A damaged field must not silently switch a member to instant DMs or drop their alerts: treat it as unreadable.
    throw unavailable();
  }
}

/** One member's digest choice, `null` for instant DMs. Throws 503 when it can't be read. */
export async function readDigestSetting(userId: string): Promise<DmDigest | null> {
  if (!SNOWFLAKE.test(userId)) throw unavailable();
  let value: unknown;
  try {
    value = await redis().command(['HGET', SETTINGS, userId]);
  } catch {
    throw unavailable();
  }
  return parseSetting(value);
}

/**
 * Saves a member's digest choice (`null` = instant DMs). Switching back to instant DMs also drops what was waiting for
 * the next digest: those alerts are old by then, and instant DMs start with the next new one.
 */
export async function saveDigestSetting(userId: string, digest: DmDigest | null): Promise<DmDigest | null> {
  if (!SNOWFLAKE.test(userId)) throw unavailable();
  try {
    if (digest === null) {
      await redis().command(['HDEL', SETTINGS, userId]);
      await redis().command(['DEL', digestKeys.pending(userId)]);
      return null;
    }
    const clean = normalizeDigest(digest);
    if (!clean) throw new Error('invalid digest');
    await redis().command([
      'HSET',
      SETTINGS,
      userId,
      JSON.stringify({ ...clean, updatedAt: new Date().toISOString() }),
    ]);
    return clean;
  } catch {
    throw unavailable();
  }
}

/**
 * Every member on the digest, for the reminders feed. Throws when the hash can't be read or any field is damaged, so
 * the feed holds optional DMs back rather than sending instant DMs to someone who asked for a digest.
 */
export async function readDigestMembers(): Promise<Map<string, DmDigest>> {
  let values: unknown;
  try {
    values = await redis().command(['HGETALL', SETTINGS]);
  } catch {
    throw unavailable();
  }
  const out = new Map<string, DmDigest>();
  const pairs: unknown[] = Array.isArray(values)
    ? values
    : values && typeof values === 'object'
      ? Object.entries(values).flat()
      : [];
  for (let index = 0; index + 1 < pairs.length && out.size < MAX_MEMBERS; index += 2) {
    const user = pairs[index];
    if (typeof user !== 'string' || !SNOWFLAKE.test(user)) continue;
    out.set(user, parseSetting(pairs[index + 1]));
  }
  return out;
}

/** Holds one DM for a member's next digest. Returns false when Redis refused it, so the caller keeps the item due. */
export async function holdForDigest(userId: string, itemId: string, entry: string): Promise<boolean> {
  if (!SNOWFLAKE.test(userId) || itemId.length < 1 || itemId.length > 400) return false;
  try {
    await redis().eval(
      HOLD_SCRIPT,
      [digestKeys.pending(userId), digestKeys.seen(userId)],
      [itemId, entry, MAX_ENTRIES, PENDING_TTL, SEEN_TTL],
    );
    return true;
  } catch {
    return false;
  }
}

/**
 * One round trip per digest member and feed poll: cuts the day's digest when `seal` is set (once, see SEAL_SCRIPT),
 * then returns the sealed digests of `day` and `previousDay` as flat field/value lists. Yesterday's is included so a
 * digest cut late in the evening is still served after local midnight while it lives.
 */
const STATE_SCRIPT = `-- dm-digest-state
if ARGV[1] == '1' and redis.call('SET', KEYS[3], '1', 'NX', 'EX', tonumber(ARGV[3])) and redis.call('EXISTS', KEYS[1]) == 1 then
  redis.call('RENAME', KEYS[1], KEYS[2])
  redis.call('EXPIRE', KEYS[2], tonumber(ARGV[2]))
end
return { redis.call('HGETALL', KEYS[2]), redis.call('HGETALL', KEYS[4]) }`;

/** Sealed digests for a member: `{ [day]: fields }`, only days that have one. Empty on any Redis failure. */
export async function digestState(
  userId: string,
  day: string,
  previousDay: string,
  seal: boolean,
): Promise<Record<string, Record<string, string>>> {
  if (!SNOWFLAKE.test(userId) || !DAY.test(day) || !DAY.test(previousDay)) return {};
  let reply: unknown;
  try {
    reply = await redis().eval(
      STATE_SCRIPT,
      [
        digestKeys.pending(userId),
        digestKeys.sealed(userId, day),
        digestKeys.done(userId, day),
        digestKeys.sealed(userId, previousDay),
      ],
      [seal ? '1' : '0', SEALED_TTL, DONE_TTL],
    );
  } catch {
    return {};
  }
  const out: Record<string, Record<string, string>> = {};
  if (!Array.isArray(reply)) return out;
  [day, previousDay].forEach((name, index) => {
    const pairs = reply[index];
    if (!Array.isArray(pairs)) return;
    const fields: Record<string, string> = {};
    for (let at = 0; at + 1 < pairs.length; at += 2) {
      if (typeof pairs[at] === 'string' && typeof pairs[at + 1] === 'string') fields[pairs[at]] = pairs[at + 1];
    }
    if (Object.keys(fields).length) out[name] = fields;
  });
  return out;
}
