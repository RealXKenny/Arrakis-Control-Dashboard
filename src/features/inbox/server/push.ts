import '../../../lib/assert-server';
import { createHash } from 'node:crypto';
import { z } from 'zod';
import { getServerEnv } from '../../../config/env';
import { AppError } from '../../../lib/errors';
import { readBoundedBody } from '../../../lib/http/bounded-body';
import { createLogger } from '../../../lib/logger';
import { getRedisClient } from '../../../lib/redis/client';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import { assertSameOrigin, json, requireApiSession } from '../../../server/http';
import { currentSessionId } from '../../auth/server/session';
import { readSessionByDigest, sessionDigest } from '../../auth/server/session-store';
import { mutedReason, quietNow, urgentCategory, type NotificationConfig } from '../preferences';
import { categoryNames, type InboxAlert, type InboxCategory } from '../model';
import { loadInbox } from './load';
import { readNotifications } from './preferences-store';
import {
  allowedPushEndpoint,
  fromB64url,
  sendPush,
  validVapidKeys,
  type PushSubscriptionRecord,
  type VapidKeys,
} from './web-push';

/**
 * Device notifications for the inbox (#28). A member turns them on per browser; the subscription is bound to the
 * signed-in session that created it, so signing that device out (or "sign out everywhere") stops its pushes. A worker
 * checks subscribed members' inboxes every few minutes with the same read-through loader the inbox page uses, honours
 * the member's notification preferences (muted categories, cooldowns, quiet hours) and pushes only new alerts. Alerts
 * that arrive during quiet hours are held and pushed together when they end, unless their category is marked urgent
 * (#131, `planPush`). The
 * message says which category has news, never the alert's private details; tapping it opens the inbox.
 */
const log = createLogger('PUSH');
const ROOT = 'arrakis:push:v1';
const MEMBERS = `${ROOT}:members`;
const subsKey = (userId: string) => `${ROOT}:subs:${userId}`;
const seenKey = (userId: string) => `${ROOT}:seen:${userId}`;
const endpointId = (endpoint: string) => createHash('sha256').update(endpoint).digest('hex');
const MAX_SUBSCRIPTIONS = 10;
const MAX_MEMBERS_PER_RUN = 500;

type StoredSubscription = PushSubscriptionRecord & { sessionDigest: string; createdAt: string };

let warned = false;
export function pushConfig(): VapidKeys | null {
  const env = getServerEnv();
  if (!env.WEB_PUSH_PUBLIC_KEY || !env.WEB_PUSH_PRIVATE_KEY || !env.WEB_PUSH_SUBJECT) return null;
  if (!validVapidKeys(env.WEB_PUSH_PUBLIC_KEY, env.WEB_PUSH_PRIVATE_KEY)) {
    if (!warned) log.warn('WEB_PUSH_PUBLIC_KEY and WEB_PUSH_PRIVATE_KEY are not a pair. Device notifications are off.');
    warned = true;
    return null;
  }
  return { publicKey: env.WEB_PUSH_PUBLIC_KEY, privateKey: env.WEB_PUSH_PRIVATE_KEY, subject: env.WEB_PUSH_SUBJECT };
}

function storage() {
  const redis = getRedisClient();
  if (!redis) throw new AppError('Device notifications need Redis.', 503, 'PUSH_UNAVAILABLE', true);
  return redis;
}

function parseStored(value: unknown): StoredSubscription | null {
  try {
    const row = JSON.parse(String(value)) as StoredSubscription;
    return typeof row.endpoint === 'string' &&
      typeof row.p256dh === 'string' &&
      typeof row.auth === 'string' &&
      typeof row.sessionDigest === 'string'
      ? row
      : null;
  } catch {
    return null;
  }
}

export async function readSubscriptions(userId: string): Promise<Map<string, StoredSubscription>> {
  const raw = await storage().command(['HGETALL', subsKey(userId)]);
  const map = new Map<string, StoredSubscription>();
  if (Array.isArray(raw))
    for (let index = 0; index + 1 < raw.length; index += 2) {
      const row = parseStored(raw[index + 1]);
      if (row) map.set(String(raw[index]), row);
    }
  return map;
}

async function removeSubscription(userId: string, id: string): Promise<void> {
  const redis = storage();
  await redis.command(['HDEL', subsKey(userId), id]);
  if (Number(await redis.command(['HLEN', subsKey(userId)])) === 0) {
    await redis.command(['SREM', MEMBERS, userId]);
    await redis.del(seenKey(userId));
  }
}

const subscribeSchema = z.discriminatedUnion('action', [
  z
    .object({
      action: z.literal('subscribe'),
      subscription: z.object({
        endpoint: z.string().max(1024),
        keys: z.object({
          p256dh: z.string().regex(/^[A-Za-z0-9_-]{86,88}={0,2}$/),
          auth: z.string().regex(/^[A-Za-z0-9_-]{22,24}={0,2}$/),
        }),
      }),
    })
    .strict(),
  z.object({ action: z.literal('unsubscribe'), endpoint: z.string().max(1024) }).strict(),
  z.object({ action: z.literal('test') }).strict(),
]);

async function member() {
  const session = await requireApiSession();
  const limit = await checkRateLimit(`v2:push:${session.user.id}`, { limit: 20, windowMs: 60_000 });
  if (!limit.allowed || limit.storageUnavailable)
    throw new AppError('Too many changes. Try again shortly.', 429, 'PUSH_LIMITED', true);
  return session;
}

export async function getPushStatus(): Promise<Response> {
  const session = await member();
  const config = pushConfig();
  if (!config) return json({ ok: true, enabled: false, publicKey: null, devices: 0 });
  return json({
    ok: true,
    enabled: true,
    publicKey: config.publicKey,
    devices: (await readSubscriptions(session.user.id)).size,
  });
}

export async function postPush(request: Request): Promise<Response> {
  assertSameOrigin(request);
  const session = await member();
  const config = pushConfig();
  if (!config) throw new AppError('Device notifications are not set up on this dashboard.', 404, 'PUSH_OFF', true);
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json')
    throw new AppError('Send the request as JSON.', 415, 'UNSUPPORTED_MEDIA_TYPE', true);
  const bytes = await readBoundedBody(request, 4096);
  if (!bytes) throw new AppError('Request is too large.', 413, 'PAYLOAD_TOO_LARGE', true);
  let input: z.infer<typeof subscribeSchema>;
  try {
    input = subscribeSchema.parse(JSON.parse(new TextDecoder().decode(bytes)));
  } catch {
    throw new AppError(
      'This browser sent a subscription the dashboard does not understand.',
      400,
      'INVALID_PUSH',
      true,
    );
  }
  const userId = session.user.id;
  const redis = storage();
  if (input.action === 'unsubscribe') {
    await removeSubscription(userId, endpointId(input.endpoint));
    return json({ ok: true, subscribed: false });
  }
  const subscriptions = await readSubscriptions(userId);
  if (input.action === 'test') {
    const tested = await checkRateLimit(`v2:push-test:${userId}`, { limit: 3, windowMs: 10 * 60_000 });
    if (!tested.allowed || tested.storageUnavailable)
      throw new AppError('You can send three test notifications every ten minutes.', 429, 'PUSH_LIMITED', true);
    let sent = 0;
    for (const [id, row] of subscriptions) {
      const result = await sendPush(
        row,
        { title: 'Arrakis Control', body: 'Device notifications are working.', url: '/inbox', tag: 'arrakis-test' },
        config,
        { ttlSeconds: 300 },
      );
      if (result === 'gone') await removeSubscription(userId, id);
      if (result === 'sent') sent += 1;
    }
    return json({ ok: true, sent });
  }
  const { endpoint, keys } = input.subscription;
  if (!allowedPushEndpoint(endpoint))
    throw new AppError('This browser uses a push service the dashboard does not accept.', 400, 'PUSH_SERVICE', true);
  if (fromB64url(keys.p256dh).length !== 65 || fromB64url(keys.auth).length !== 16)
    throw new AppError(
      'This browser sent a subscription the dashboard does not understand.',
      400,
      'INVALID_PUSH',
      true,
    );
  const sessionId = await currentSessionId();
  if (!sessionId) throw new AppError('Sign in to continue.', 401, 'UNAUTHORIZED', true);
  const id = endpointId(endpoint);
  if (!subscriptions.has(id) && subscriptions.size >= MAX_SUBSCRIPTIONS)
    throw new AppError(
      `Device notifications are on for ${MAX_SUBSCRIPTIONS} browsers already. Turn one off first.`,
      409,
      'PUSH_FULL',
      true,
    );
  const row: StoredSubscription = {
    endpoint,
    p256dh: keys.p256dh.replace(/=+$/, ''),
    auth: keys.auth.replace(/=+$/, ''),
    sessionDigest: sessionDigest(sessionId),
    createdAt: new Date().toISOString(),
  };
  await redis.command(['HSET', subsKey(userId), id, JSON.stringify(row)]);
  await redis.command(['SADD', MEMBERS, userId]);
  return json({ ok: true, subscribed: true });
}

/** Alerts not yet pushed to this member; a changed fingerprint (new reading) counts as new. */
export const alertMark = (alert: InboxAlert) => `${alert.id}\0${alert.fingerprint ?? ''}`.slice(0, 400);
export function newAlerts(alerts: InboxAlert[], seen: ReadonlySet<string>): InboxAlert[] {
  return alerts.filter((alert) => !seen.has(alertMark(alert)));
}

/**
 * What one worker pass pushes to a member and which alerts it then records as seen (#131).
 *
 * Outside quiet hours every new alert is pushed and the current alerts become the seen list. During quiet hours only
 * alerts in categories the member marked urgent are pushed; the rest stay unseen (the seen list keeps what was seen
 * before and is still current, plus what was pushed now), so the first pass after quiet hours end pushes every alert
 * that arrived during them together, in one notification. `stored` null is the first pass after turning
 * notifications on: nothing is pushed and the current alerts are only recorded.
 */
export function planPush(
  alerts: InboxAlert[],
  stored: readonly string[] | null,
  config: NotificationConfig,
  now: number,
): { send: InboxAlert[]; seen: string[] } {
  const marks = alerts.map(alertMark);
  if (!stored) return { send: [], seen: marks };
  const fresh = newAlerts(alerts, new Set(stored));
  if (!quietNow(config, now)) return { send: fresh, seen: marks };
  const send = fresh.filter((alert) => urgentCategory(config, alert.category));
  const current = new Set(marks);
  // Dev note: the night shift keeps the old receipts and only signs for the urgent deliveries.
  return { send, seen: [...stored.filter((mark) => current.has(mark)), ...send.map(alertMark)] };
}

export function pushMessage(alerts: InboxAlert[]): { title: string; body: string; url: string; tag: string } {
  const counts = new Map<InboxCategory, number>();
  for (const alert of alerts) counts.set(alert.category, (counts.get(alert.category) ?? 0) + 1);
  const parts = [...counts].map(([category, count]) => `${categoryNames[category]} (${count})`);
  return {
    title: alerts.length === 1 ? 'New inbox alert' : `${alerts.length} new inbox alerts`,
    body: parts.join(', '),
    url: '/inbox',
    tag: 'arrakis-inbox',
  };
}

/** Worker body: one pass over subscribed members. */
export async function runPushPass(now = Date.now()): Promise<Record<string, number>> {
  const config = pushConfig();
  const summary = { members: 0, pushed: 0, removed: 0, failed: 0 };
  if (!config || !getRedisClient()) return summary;
  const redis = storage();
  const members = await redis.command(['SRANDMEMBER', MEMBERS, MAX_MEMBERS_PER_RUN]);
  if (!Array.isArray(members)) return summary;
  for (const raw of members) {
    const userId = String(raw);
    if (!/^\d{15,25}$/.test(userId)) {
      await redis.command(['SREM', MEMBERS, userId]);
      continue;
    }
    summary.members += 1;
    const subscriptions = await readSubscriptions(userId);
    if (subscriptions.size === 0) {
      await redis.command(['SREM', MEMBERS, userId]);
      continue;
    }
    // Only subscriptions whose session is still signed in; a signed-out device stops receiving pushes.
    const live: Array<[string, StoredSubscription]> = [];
    let session = null;
    for (const [id, row] of subscriptions) {
      const owner = await readSessionByDigest(userId, row.sessionDigest);
      if (!owner) {
        await removeSubscription(userId, id);
        summary.removed += 1;
        continue;
      }
      session ??= owner;
      live.push([id, row]);
    }
    if (!session) continue;
    let alerts: InboxAlert[];
    let settings: NotificationConfig;
    try {
      const [view, preferences] = await Promise.all([loadInbox(session), readNotifications(userId)]);
      settings = preferences.config;
      // Quiet hours are handled by planPush, which holds alerts back instead of forgetting them.
      alerts = view.alerts.filter((alert) => mutedReason(alert, preferences, now, { ignoreQuiet: true }) === null);
    } catch {
      summary.failed += 1;
      continue;
    }
    const stored = await redis.get<string[]>(seenKey(userId));
    // The first pass after turning notifications on only records what is already there.
    const plan = planPush(alerts, Array.isArray(stored) ? stored : null, settings, now);
    await redis.set(seenKey(userId), plan.seen.slice(0, 500), { ex: 30 * 86_400 });
    const fresh = plan.send;
    if (fresh.length === 0) continue;
    const message = pushMessage(fresh);
    for (const [id, row] of live) {
      const result = await sendPush(row, message, config, {
        urgency: fresh.some((alert) => alert.priority === 'urgent') ? 'high' : 'normal',
        topic: 'inbox',
      });
      if (result === 'gone') {
        await removeSubscription(userId, id);
        summary.removed += 1;
      } else if (result === 'sent') summary.pushed += 1;
      else summary.failed += 1;
    }
  }
  return summary;
}
