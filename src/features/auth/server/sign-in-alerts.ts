import { easternStamp } from '../../../lib/time/eastern';
import '../../../lib/assert-server';
import { createHash, randomBytes } from 'node:crypto';
import { getServerEnv } from '../../../config/env';
import { getRedisClient } from '../../../lib/redis/client';
import { logger } from '../../../lib/logger';
import type { InboxAlert } from '../../inbox/model';
import type { DashboardSession } from './session-store';
import { describeDevice, publicDeviceId } from './session-devices';
import { sessionDigest } from './session-store';

/**
 * New sign-in alerts (#139): an inbox alert when the member's account signs in on a browser it has not signed in on
 * before, naming the device and rough location and linking to the Sessions page to sign it out.
 *
 * How a browser is recognised: every sign-in sets a long-lived, random, HttpOnly device cookie. The member's record
 * keeps only a hash of that cookie bound to their user ID, so the cookie means nothing for another account and the
 * stored value cannot be turned back into it. A sign-in whose cookie is in the record is a repeat sign-in and never
 * alerts again. These do not alert either:
 * - the member's very first recorded browser (a new account, or the first sign-in after this feature shipped), so
 *   nobody is warned about the browser they have always used;
 * - a browser that still holds a valid session of the same member (signing in again on the same device).
 *
 * Rough location is the two-letter country a trusted reverse proxy reports in the header named by
 * SIGN_IN_COUNTRY_HEADER (for example Cloudflare's `cf-ipcountry`). Unset means no location is shown. No IP address,
 * raw user agent or session ID is stored.
 *
 * Storage (Redis Cluster safe, both keys in one hash slot so one Lua script updates them together):
 * - `arrakis:{sign-in:<sha256(user)>}:devices`: hash of known browsers (field = sha256(user, cookie), value = first
 *   and last sign-in time), at most 50 (the least recently used is dropped), expires 400 days after the last sign-in.
 * - `arrakis:{sign-in:<sha256(user)>}:alerts`: list of the latest 20 alerts, newest first, expires 30 days after the
 *   last one. The inbox shows alerts from the last 14 days.
 * Recording never blocks or fails a sign-in: on any error the sign-in goes ahead and nothing is alerted.
 */
export const DEVICE_COOKIE = process.env.NODE_ENV === 'production' ? '__Host-arrakis_device' : 'arrakis_device';
/** Browsers cap cookie lifetimes at 400 days. */
export const DEVICE_COOKIE_MAX_AGE = 400 * 86_400;
export const SIGN_IN_ALERT_DAYS = 14;
const MAX_KNOWN = 50;
const MAX_ALERTS = 20;
const ALERT_TTL_SECONDS = 30 * 86_400;
const TOKEN = /^[A-Za-z0-9_-]{43}$/;

export type SignInAlert = {
  id: string;
  at: number;
  device: string | null;
  country: string | null;
  /** The Sessions page's ID for the session that signed in, so the alert can point at it. */
  deviceId: string;
};

export type SignInOutcome = 'known' | 'first' | 'new';

const RECORD = `-- sign-in-alerts-v1
local now = tonumber(ARGV[2])
local raw = redis.call('HGET', KEYS[1], ARGV[1])
local first = now
if raw then
  local ok, value = pcall(cjson.decode, raw)
  if ok and type(value) == 'table' and tonumber(value.firstAt) then first = tonumber(value.firstAt) end
end
local empty = redis.call('HLEN', KEYS[1]) == 0
redis.call('HSET', KEYS[1], ARGV[1], cjson.encode({ firstAt = first, lastAt = now }))
redis.call('EXPIRE', KEYS[1], ARGV[3])
if redis.call('HLEN', KEYS[1]) > tonumber(ARGV[4]) then
  local all = redis.call('HGETALL', KEYS[1])
  local oldest, at
  for i = 1, #all, 2 do
    local ok, value = pcall(cjson.decode, all[i + 1])
    local used = (ok and type(value) == 'table' and tonumber(value.lastAt)) or 0
    if all[i] ~= ARGV[1] and (at == nil or used < at) then oldest, at = all[i], used end
  end
  if oldest then redis.call('HDEL', KEYS[1], oldest) end
end
if raw or ARGV[5] == '1' then return 'known' end
if empty then return 'first' end
redis.call('LPUSH', KEYS[2], ARGV[6])
redis.call('LTRIM', KEYS[2], 0, tonumber(ARGV[7]) - 1)
redis.call('EXPIRE', KEYS[2], ARGV[8])
return 'new'`;

const globals = globalThis as typeof globalThis & {
  arrakisSignInDevices?: Map<string, Map<string, number>>;
  arrakisSignInAlerts?: Map<string, SignInAlert[]>;
};
const developmentDevices = (globals.arrakisSignInDevices ??= new Map());
const developmentAlerts = (globals.arrakisSignInAlerts ??= new Map());

function slot(userId: string): string {
  return createHash('sha256').update(userId).digest('hex');
}
export const signInKeys = {
  devices: (userId: string) => `arrakis:{sign-in:${slot(userId)}}:devices`,
  alerts: (userId: string) => `arrakis:{sign-in:${slot(userId)}}:alerts`,
};

/** A fresh device cookie value, or the browser's own when it is well formed. */
export function deviceToken(existing: string | undefined): string {
  return existing && TOKEN.test(existing) ? existing : randomBytes(32).toString('base64url');
}

function deviceField(userId: string, token: string): string {
  return createHash('sha256').update(`${userId}\0${token}`).digest('hex');
}

/**
 * The two-letter country from the configured proxy header, or null. Cloudflare's `XX` (unknown) and `T1` (Tor) are
 * not countries and read as null.
 */
export function countryFrom(read: (name: string) => string | null | undefined): string | null {
  let header: string | undefined;
  try {
    header = getServerEnv().SIGN_IN_COUNTRY_HEADER;
  } catch {
    return null;
  }
  if (!header) return null;
  const value = (read(header) ?? '').trim().toUpperCase();
  return /^[A-Z]{2}$/.test(value) && value !== 'XX' && value !== 'T1' ? value : null;
}

/**
 * Records a sign-in and stores an alert when it is from a new browser. Never throws.
 * @param userId Discord user ID of the member who signed in.
 * @param sessionId The new session's ID (only its public device ID is kept, for the Sessions page link).
 * @param token The browser's device cookie value (`deviceToken`), set by the caller.
 * @param sameMemberSession True when the browser still held a valid session of this member.
 */
export async function recordSignIn(input: {
  userId: string;
  sessionId: string;
  token: string;
  userAgent: string | null | undefined;
  country: string | null;
  sameMemberSession: boolean;
  now?: number;
}): Promise<SignInOutcome | null> {
  const now = input.now ?? Date.now();
  const field = deviceField(input.userId, input.token);
  const alert: SignInAlert = {
    id: randomBytes(12).toString('hex'),
    at: now,
    device: describeDevice(input.userAgent),
    country: input.country,
    deviceId: publicDeviceId(sessionDigest(input.sessionId)),
  };
  try {
    const redis = getRedisClient();
    if (!redis) return recordInMemory(input.userId, field, alert, input.sameMemberSession);
    const outcome = await redis.eval(
      RECORD,
      [signInKeys.devices(input.userId), signInKeys.alerts(input.userId)],
      [
        field,
        now,
        DEVICE_COOKIE_MAX_AGE,
        MAX_KNOWN,
        input.sameMemberSession ? '1' : '0',
        JSON.stringify(alert),
        MAX_ALERTS,
        ALERT_TTL_SECONDS,
      ],
    );
    return outcome === 'known' || outcome === 'first' || outcome === 'new' ? outcome : null;
  } catch (error) {
    // Dev note: a smoke alarm that cannot beep must still let you leave the house.
    logger.warn('Could not record the sign-in device', { reason: error instanceof Error ? error.name : 'unknown' });
    return null;
  }
}

function recordInMemory(userId: string, field: string, alert: SignInAlert, same: boolean): SignInOutcome {
  const known = developmentDevices.get(userId) ?? new Map<string, number>();
  developmentDevices.set(userId, known);
  const had = known.has(field);
  const empty = known.size === 0;
  known.set(field, alert.at);
  if (had || same) return 'known';
  if (empty) return 'first';
  developmentAlerts.set(userId, [alert, ...(developmentAlerts.get(userId) ?? [])].slice(0, MAX_ALERTS));
  return 'new';
}

function parseAlert(raw: unknown): SignInAlert | null {
  if (typeof raw !== 'string' || raw.length > 1024) return null;
  try {
    const value = JSON.parse(raw) as Record<string, unknown>;
    if (typeof value.id !== 'string' || !/^[a-f0-9]{24}$/.test(value.id)) return null;
    if (typeof value.deviceId !== 'string' || !/^[a-f0-9]{32}$/.test(value.deviceId)) return null;
    const at = Number(value.at);
    if (!Number.isSafeInteger(at) || at <= 0) return null;
    return {
      id: value.id,
      at,
      deviceId: value.deviceId,
      device: typeof value.device === 'string' && value.device ? value.device.slice(0, 64) : null,
      country: typeof value.country === 'string' && /^[A-Z]{2}$/.test(value.country) ? value.country : null,
    };
  } catch {
    return null;
  }
}

/** The member's new-sign-in alerts of the last SIGN_IN_ALERT_DAYS, newest first. Throws when Redis cannot be read. */
export async function readSignInAlerts(userId: string, now = Date.now()): Promise<SignInAlert[]> {
  const redis = getRedisClient();
  const raw = redis
    ? await redis.command(['LRANGE', signInKeys.alerts(userId), '0', String(MAX_ALERTS - 1)])
    : (developmentAlerts.get(userId) ?? []).map((alert) => JSON.stringify(alert));
  const since = now - SIGN_IN_ALERT_DAYS * 86_400_000;
  return (Array.isArray(raw) ? raw : [])
    .map(parseAlert)
    .filter((alert): alert is SignInAlert => alert !== null && alert.at >= since && alert.at <= now + 60_000);
}

/** English country name for an ISO code (inbox text is English; the page translates the fixed parts). */
function countryName(code: string): string {
  try {
    return new Intl.DisplayNames(['en'], { type: 'region' }).of(code) ?? code;
  } catch {
    return code;
  }
}

/** Inbox source: one alert per new-browser sign-in, linking to that session on the Sessions page. */
export async function signInInboxAlerts(
  session: DashboardSession,
  now = Date.now(),
): Promise<{ status: 'checked'; detail: string; alerts: InboxAlert[] }> {
  const alerts = await readSignInAlerts(session.user.id, now);
  return {
    status: 'checked',
    detail: `Sign-ins from a browser your account had not used before, in the last ${SIGN_IN_ALERT_DAYS} days.`,
    alerts: alerts.map((alert) => ({
      id: `sign-in:${alert.id}`,
      category: 'account',
      priority: 'attention',
      mention: true,
      title: `New sign-in on ${alert.device ?? 'an unknown browser'}`,
      detail: [
        `Signed in ${easternStamp(new Date(alert.at).getTime())}`,
        alert.country ? `from ${countryName(alert.country)} (approximate)` : 'location not reported',
      ]
        .join(', ')
        .concat('. If this was not you, sign it out and change your Discord password.')
        .slice(0, 600),
      action: 'Review sign-ins',
      href: `/sessions?device=${alert.deviceId}`,
    })),
  };
}
