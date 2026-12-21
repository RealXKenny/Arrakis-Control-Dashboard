import '../../../lib/assert-server';
import { createHash } from 'node:crypto';
import { getRedisClient } from '../../../lib/redis/client';
import {
  deleteSessionByDigest,
  readSessionByDigest,
  sessionDigest,
  sessionTtlSeconds,
  type DashboardSession,
} from './session-store';

/**
 * "Manage your sign-ins": a per-member list of the browsers that hold a live session.
 *
 * One Redis hash per member (`arrakis:session-devices:<sha256(user id)>`), one field per session digest, holding only
 * the sign-in time, the last time the session was used (to within a few minutes) and a coarse "Firefox on Windows"
 * label. No IP address, raw user agent, session ID or cookie is stored or returned. Entries are hints: the session
 * record stays the authority, so every listed entry is re-checked against it and dead ones are dropped.
 */
export type SessionDevice = {
  /** Opaque per-entry ID for the browser. Derived from the digest; cannot be turned back into a session. */
  id: string;
  device: string | null;
  signedInAt: number | null;
  lastUsedAt: number;
  current: boolean;
};

const MAX_DEVICES = 50;
/** Activity is written at most this often per session and process, so ordinary page loads add no Redis writes. */
export const ACTIVITY_INTERVAL_MS = 5 * 60_000;
const TOUCH_CACHE_LIMIT = 5000;

const TOUCH = `-- session-devices-touch-v1
local device = ARGV[4]
local raw = redis.call('HGET', KEYS[1], ARGV[1])
local signed = tonumber(ARGV[2])
if raw then
  local ok, value = pcall(cjson.decode, raw)
  if ok and type(value) == 'table' then
    if device == '' and type(value.device) == 'string' then device = value.device end
    if signed == 0 and tonumber(value.signedInAt) then signed = tonumber(value.signedInAt) end
  end
end
redis.call('HSET', KEYS[1], ARGV[1], cjson.encode({ signedInAt = signed, lastUsedAt = tonumber(ARGV[3]), device = device }))
redis.call('EXPIRE', KEYS[1], ARGV[5])
if redis.call('HLEN', KEYS[1]) > tonumber(ARGV[6]) then
  local all = redis.call('HGETALL', KEYS[1])
  local oldest, at
  for i = 1, #all, 2 do
    local ok, value = pcall(cjson.decode, all[i + 1])
    local used = (ok and type(value) == 'table' and tonumber(value.lastUsedAt)) or 0
    if all[i] ~= ARGV[1] and (at == nil or used < at) then oldest, at = all[i], used end
  end
  if oldest then redis.call('HDEL', KEYS[1], oldest) end
end
return 1`;

type Entry = { signedInAt: number | null; lastUsedAt: number; device: string | null };
const globals = globalThis as typeof globalThis & {
  arrakisDevelopmentDevices?: Map<string, Map<string, Entry>>;
  arrakisSessionTouches?: Map<string, number>;
};
const developmentDevices = (globals.arrakisDevelopmentDevices ??= new Map());
const touches = (globals.arrakisSessionTouches ??= new Map());

function indexKey(userId: string): string {
  return `arrakis:session-devices:${createHash('sha256').update(userId).digest('hex')}`;
}

export function publicDeviceId(digest: string): string {
  return createHash('sha256').update(`device\0${digest}`).digest('hex').slice(0, 32);
}

/** Coarse browser and system name from a user agent. Only this label is kept; the raw string is discarded. */
export function describeDevice(userAgent: string | null | undefined): string | null {
  if (!userAgent) return null;
  const ua = userAgent.slice(0, 512);
  const browser = /Discord\//.test(ua)
    ? 'Discord app'
    : /Edg(e|A|iOS)?\//.test(ua)
      ? 'Edge'
      : /OPR\/|Opera/.test(ua)
        ? 'Opera'
        : /Firefox\/|FxiOS\//.test(ua)
          ? 'Firefox'
          : /SamsungBrowser\//.test(ua)
            ? 'Samsung Internet'
            : /Chrome\/|CriOS\//.test(ua)
              ? 'Chrome'
              : /Safari\//.test(ua)
                ? 'Safari'
                : null;
  const system = /iPhone|iPod/.test(ua)
    ? 'iPhone'
    : /iPad/.test(ua)
      ? 'iPad'
      : /Android/.test(ua)
        ? 'Android'
        : /Windows/.test(ua)
          ? 'Windows'
          : /CrOS/.test(ua)
            ? 'ChromeOS'
            : /Mac OS X|Macintosh/.test(ua)
              ? 'macOS'
              : /Linux/.test(ua)
                ? 'Linux'
                : null;
  if (browser && system) return `${browser} on ${system}`;
  return browser ?? system;
}

function parseEntry(raw: unknown): Entry | null {
  if (typeof raw !== 'string' || raw.length > 512) return null;
  try {
    const value = JSON.parse(raw) as Record<string, unknown>;
    const lastUsedAt = Number(value.lastUsedAt);
    if (!Number.isFinite(lastUsedAt) || lastUsedAt <= 0) return null;
    const signedInAt = Number(value.signedInAt);
    const device = typeof value.device === 'string' && value.device ? value.device.slice(0, 64) : null;
    return { lastUsedAt, signedInAt: Number.isFinite(signedInAt) && signedInAt > 0 ? signedInAt : null, device };
  } catch {
    return null;
  }
}

/**
 * Notes that a session was used, at most once per ACTIVITY_INTERVAL_MS per process. Never throws and never blocks
 * the request: a failed write only means the list shows an older "last used" time.
 */
export async function recordSessionActivity(
  sessionId: string,
  session: DashboardSession,
  userAgent: string | null | undefined,
): Promise<void> {
  const digest = sessionDigest(sessionId);
  const now = Date.now();
  const previous = touches.get(digest);
  if (previous !== undefined && now - previous < ACTIVITY_INTERVAL_MS) return;
  if (touches.size >= TOUCH_CACHE_LIMIT) touches.clear();
  touches.set(digest, now);
  const device = describeDevice(userAgent);
  try {
    const redis = getRedisClient();
    if (!redis) {
      const list = developmentDevices.get(session.user.id) ?? new Map<string, Entry>();
      const old = list.get(digest);
      list.set(digest, {
        signedInAt: session.authenticatedAt ?? old?.signedInAt ?? null,
        lastUsedAt: now,
        device: device ?? old?.device ?? null,
      });
      developmentDevices.set(session.user.id, list);
      return;
    }
    await redis.eval(
      TOUCH,
      [indexKey(session.user.id)],
      [digest, session.authenticatedAt ?? 0, now, device ?? '', sessionTtlSeconds(), MAX_DEVICES],
    );
  } catch {
    touches.delete(digest);
  }
}

async function readEntries(userId: string): Promise<Map<string, Entry>> {
  const redis = getRedisClient();
  if (!redis) return new Map(developmentDevices.get(userId) ?? []);
  const raw = await redis.command(['HGETALL', indexKey(userId)]);
  const entries = new Map<string, Entry>();
  if (!Array.isArray(raw)) return entries;
  for (let i = 0; i + 1 < raw.length && entries.size < MAX_DEVICES * 2; i += 2) {
    const field = String(raw[i]);
    const entry = parseEntry(raw[i + 1]);
    if (/^[a-f0-9]{64}$/.test(field) && entry) entries.set(field, entry);
  }
  return entries;
}

async function forget(userId: string, digests: string[]): Promise<void> {
  if (!digests.length) return;
  const redis = getRedisClient();
  if (!redis) {
    const list = developmentDevices.get(userId);
    for (const digest of digests) list?.delete(digest);
    return;
  }
  await redis.command(['HDEL', indexKey(userId), ...digests]);
}

/**
 * The member's live sessions, most recently used first. The current browser is always included (even before its
 * first activity write) and marked. Entries whose session ended, expired or was revoked are removed from the list.
 */
export async function listSessionDevices(
  userId: string,
  currentSessionId: string,
  current: DashboardSession,
): Promise<SessionDevice[]> {
  const currentDigest = sessionDigest(currentSessionId);
  const entries = await readEntries(userId);
  const checked = await Promise.all(
    [...entries].map(async ([digest, entry]) => ({
      digest,
      entry,
      live: digest === currentDigest || Boolean(await readSessionByDigest(userId, digest)),
    })),
  );
  await forget(
    userId,
    checked.filter((row) => !row.live).map((row) => row.digest),
  ).catch(() => undefined);
  const devices: SessionDevice[] = checked
    .filter((row) => row.live)
    .map(({ digest, entry }) => ({
      id: publicDeviceId(digest),
      device: entry.device,
      signedInAt: entry.signedInAt,
      lastUsedAt: entry.lastUsedAt,
      current: digest === currentDigest,
    }));
  if (!devices.some((device) => device.current))
    devices.push({
      id: publicDeviceId(currentDigest),
      device: null,
      signedInAt: current.authenticatedAt ?? null,
      lastUsedAt: Date.now(),
      current: true,
    });
  return devices.sort((a, b) => Number(b.current) - Number(a.current) || b.lastUsedAt - a.lastUsedAt);
}

/**
 * Signs out one other browser of this member. The ID must match an entry in the member's own list, and the session
 * record must still belong to the member; the current browser is refused (use the normal sign-out instead).
 */
export async function revokeSessionDevice(
  userId: string,
  currentSessionId: string,
  id: string,
): Promise<'revoked' | 'current' | 'not_found'> {
  const currentDigest = sessionDigest(currentSessionId);
  if (publicDeviceId(currentDigest) === id) return 'current';
  const digest = [...(await readEntries(userId)).keys()].find((candidate) => publicDeviceId(candidate) === id);
  if (!digest) return 'not_found';
  const ended = await deleteSessionByDigest(userId, digest);
  await forget(userId, [digest]).catch(() => undefined);
  touches.delete(digest);
  return ended ? 'revoked' : 'not_found';
}

/** After "Sign out everywhere": the epoch marker already ends every session, so the list is simply emptied. */
export async function clearSessionDevices(userId: string): Promise<void> {
  const redis = getRedisClient();
  if (!redis) {
    developmentDevices.delete(userId);
    return;
  }
  await redis.del(indexKey(userId));
}
