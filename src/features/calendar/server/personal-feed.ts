import '../../../lib/assert-server';
import { createHash, randomBytes } from 'node:crypto';
import { z } from 'zod';
import { getServerEnv } from '../../../config/env';
import { AppError } from '../../../lib/errors';
import { calendarFeedKeys } from '../../../lib/redis/keys';
import { getRedisClient } from '../../../lib/redis/client';
import { recordAudit } from '../../../lib/security/audit';
import { checkRateLimit, getClientAddress } from '../../../lib/security/rate-limit';
import { readBoundedBody } from '../../../lib/http/bounded-body';
import { assertSameOrigin, json, requireApiSession } from '../../../server/http';
import { readGuildMember } from '../../auth/server/discord-roles';
import { openSecret, sealSecret } from '../../auth/server/password';
import type { DashboardSession } from '../../auth/server/session-store';
import { getEventRegistration } from '../../events/server/registrations-store';
import { listCommunityEvents } from '../../events/server/store';
import { publicOrigin } from '../../events/server/public-origin';
import { isRestricted } from '../../staff/server/store';
import type { CalendarItem } from '../model';
import {
  buildPersonalCalendar,
  PERSONAL_FEED_RETENTION_DAYS,
  PERSONAL_FEED_TOKEN,
  personalFeedPath,
  personalFeedSubscription,
} from '../personal-feed';
import { commitments } from './load';

/**
 * Personal calendar feed (#162). Storage, the member's link management API and the token-authenticated feed.
 *
 * Security model:
 * - The feed URL carries a 256-bit random token; Redis stores only its SHA-256 (token key) and an AES-GCM sealed
 *   copy under the owner key, so a Redis dump alone does not reveal working links.
 * - Calendar apps cannot sign in, so every feed read re-checks the owner with Discord (still in the server, still
 *   holding `VERIFIED_MEMBER_ROLE_ID` when set) and refuses dashboard-restricted members, exactly like a session
 *   re-verification. Guild operations additionally need the same fresh linked-character roster check as the page.
 * - Resetting replaces the token atomically (old link stops working at once); turning the feed off deletes both keys.
 * - Unused links expire after {@link PERSONAL_FEED_RETENTION_DAYS} days; each read extends them.
 */

const RETENTION_SECONDS = PERSONAL_FEED_RETENTION_DAYS * 86_400;
const SEAL_PURPOSE = 'calendar-feed';
const owner = z.string().regex(/^\d{15,25}$/);

const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');

function unavailable() {
  return new AppError('Your calendar link is temporarily unavailable.', 503, 'CALENDAR_FEED_UNAVAILABLE', true);
}
function storage() {
  const redis = getRedisClient();
  if (!redis) throw unavailable();
  return redis;
}

/**
 * Replace (or create) the owner's token in one script: drop the previous token key, write the new token key and the
 * owner record, both with the retention TTL. KEYS: owner key, new token key. ARGV: new hash (informational), record
 * JSON, TTL, token key prefix, owner ID (the new token key's value).
 */
const ROTATE = `
local previous = redis.call('GET', KEYS[1])
if previous then
  local ok, record = pcall(cjson.decode, previous)
  if ok and type(record) == 'table' and type(record.hash) == 'string' then
    redis.call('DEL', ARGV[4] .. record.hash)
  end
end
redis.call('SET', KEYS[2], ARGV[5], 'EX', tonumber(ARGV[3]))
redis.call('SET', KEYS[1], ARGV[2], 'EX', tonumber(ARGV[3]))
return 1
`;

/** Remove the owner's record and its token key. KEYS: owner key. ARGV: token key prefix. */
const REMOVE = `
local previous = redis.call('GET', KEYS[1])
if previous then
  local ok, record = pcall(cjson.decode, previous)
  if ok and type(record) == 'table' and type(record.hash) == 'string' then
    redis.call('DEL', ARGV[1] .. record.hash)
  end
end
return redis.call('DEL', KEYS[1])
`;

const recordSchema = z.object({
  hash: z.string().regex(/^[a-f0-9]{64}$/),
  sealed: z.string().min(1).max(512),
  createdAt: z.string(),
});
const tokenPrefix = calendarFeedKeys.token('');

/** The owner's current token, or null when they have no link (or it cannot be opened, e.g. AUTH_SECRET changed). */
export async function readFeedToken(ownerId: string): Promise<{ token: string; createdAt: string } | null> {
  // Raw GET: these keys are written by Lua as plain strings, not through the client's JSON encoding.
  const raw = await storage().command(['GET', calendarFeedKeys.owner(ownerId)]);
  if (typeof raw !== 'string') return null;
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return null;
  }
  const parsed = recordSchema.safeParse(value);
  if (!parsed.success) return null;
  const token = openSecret(parsed.data.sealed, SEAL_PURPOSE);
  return token && hashToken(token) === parsed.data.hash ? { token, createdAt: parsed.data.createdAt } : null;
}

/** Create or replace the owner's link. The previous link stops working in the same step. */
export async function rotateFeedToken(
  ownerId: string,
  now = Date.now(),
): Promise<{ token: string; createdAt: string }> {
  const token = randomBytes(32).toString('base64url');
  const hash = hashToken(token);
  const createdAt = new Date(now).toISOString();
  const record = JSON.stringify({ hash, sealed: sealSecret(token, SEAL_PURPOSE), createdAt });
  await storage().eval(
    ROTATE,
    [calendarFeedKeys.owner(ownerId), calendarFeedKeys.token(hash)],
    [hash, record, RETENTION_SECONDS, tokenPrefix, ownerId],
  );
  return { token, createdAt };
}

export async function removeFeedToken(ownerId: string): Promise<void> {
  await storage().eval(REMOVE, [calendarFeedKeys.owner(ownerId)], [tokenPrefix]);
}

/** The owner of a token, extending both keys' lifetime on a hit. */
async function ownerOfToken(token: string): Promise<string | null> {
  const redis = storage();
  const hash = hashToken(token);
  // Raw GET so the snowflake stays a string (the client's JSON decoding would turn it into a lossy number).
  const value = await redis.command(['GET', calendarFeedKeys.token(hash)]);
  const found = typeof value === 'string' ? value : null;
  if (!found || !owner.safeParse(found).success) return null;
  await Promise.all([
    redis.expire(calendarFeedKeys.token(hash), RETENTION_SECONDS),
    redis.expire(calendarFeedKeys.owner(found), RETENTION_SECONDS),
  ]).catch(() => undefined);
  return found;
}

/**
 * Everything the member joined: community events where they are registered or waiting (a left event is not listed),
 * then guild operations they signed up for. A failing operations source leaves operations out rather than failing the
 * whole feed; a failing events source fails the feed (503), so a calendar app keeps its last good copy instead of
 * deleting every entry.
 */
export async function joinedItems(session: DashboardSession): Promise<CalendarItem[]> {
  let events;
  try {
    events = (await listCommunityEvents()).filter((event) => event.startsAt);
  } catch {
    throw unavailable();
  }
  const registrations = await Promise.all(
    events.map((event) => getEventRegistration(event, session.user.id).catch(() => undefined)),
  );
  if (registrations.some((value) => value === undefined)) throw unavailable();
  const eventItems: CalendarItem[] = events.flatMap((event, index) => {
    const status = registrations[index]?.ownStatus;
    if (!status) return [];
    return [
      {
        id: `event:${event.id}`,
        category: 'event' as const,
        title: event.title,
        description: [
          event.summary,
          status === 'waiting'
            ? `You are on the waiting list (position ${registrations[index]?.ownWaitlistPosition ?? '?'}).`
            : 'You are registered.',
        ]
          .filter(Boolean)
          .join('\n\n'),
        startsAt: event.startsAt!,
        endsAt: event.endsAt,
        state:
          event.status === 'cancelled'
            ? ('cancelled' as const)
            : status === 'waiting'
              ? ('tentative' as const)
              : ('confirmed' as const),
        href: '/events',
      },
    ];
  });
  const operations = await commitments(session).catch(() => ({ items: [] as CalendarItem[] }));
  return [...eventItems, ...operations.items].sort(
    (a, b) => a.startsAt.localeCompare(b.startsAt) || a.id.localeCompare(b.id),
  );
}

/**
 * A session-shaped identity for the feed's owner, built from a fresh Discord member read. It only feeds the same
 * membership checks the calendar page uses; it is never stored and never authorizes anything else.
 */
async function feedIdentity(ownerId: string): Promise<DashboardSession> {
  const env = getServerEnv();
  const member = await readGuildMember(ownerId);
  // null covers "left the server" and "Discord is unreachable"; both stop the feed without revealing which.
  if (!member || !env.DISCORD_GUILD_ID) throw unavailable();
  const required = env.VERIFIED_MEMBER_ROLE_ID;
  if (required && !member.roles.includes(required))
    throw new AppError('This calendar link is not available.', 404, 'CALENDAR_FEED_NOT_FOUND', true);
  if (await isRestricted(ownerId))
    throw new AppError('This calendar link is not available.', 404, 'CALENDAR_FEED_NOT_FOUND', true);
  return {
    user: { id: ownerId, ...(member.username ? { username: member.username } : {}) },
    guildId: env.DISCORD_GUILD_ID,
    roleIds: member.roles,
    expiresAt: Date.now() + 60_000,
  };
}

function headerRecord(request: Request) {
  const headers: Record<string, string> = {};
  request.headers.forEach((value, key) => (headers[key] = value));
  return headers;
}

/** `GET /api/v2/calendar/personal/<token>.ics`: the owner's joined events. No session; the token is the credential. */
export async function personalCalendarFeed(request: Request, ctx: { params: Promise<{ token: string }> }) {
  const limit = await checkRateLimit(`v2:calendar-feed:${getClientAddress({ headers: headerRecord(request) })}`, {
    limit: 30,
    windowMs: 60_000,
  });
  if (!limit.allowed)
    throw new AppError('Too many calendar requests. Try again in a minute.', 429, 'CALENDAR_LIMITED', true);
  const raw = (await ctx.params).token.replace(/\.ics$/, '');
  const notFound = new AppError('This calendar link is not available.', 404, 'CALENDAR_FEED_NOT_FOUND', true);
  if (!PERSONAL_FEED_TOKEN.test(raw)) throw notFound;
  const ownerId = await ownerOfToken(raw);
  if (!ownerId) throw notFound;
  const session = await feedIdentity(ownerId);
  const items = await joinedItems(session);
  const body = buildPersonalCalendar(items, await publicOrigin(), Date.now());
  return new Response(body, {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': 'inline; filename="arrakis-my-events.ics"',
      // Private: never stored by shared caches, and the secret URL never leaks through a Referer.
      'Cache-Control': 'private, no-store',
      'Referrer-Policy': 'no-referrer',
      'X-Content-Type-Options': 'nosniff',
      'X-Robots-Tag': 'noindex',
    },
  });
}

async function linkView(ownerId: string) {
  const current = await readFeedToken(ownerId);
  if (!current) return { enabled: false as const };
  const feed = new URL(personalFeedPath(current.token), await publicOrigin()).toString();
  return { enabled: true as const, createdAt: current.createdAt, ...personalFeedSubscription(feed) };
}

async function sessionLimit(session: DashboardSession, write: boolean) {
  const limit = await checkRateLimit(`v2:calendar-feed-link:${write ? 'write' : 'read'}:${session.user.id}`, {
    limit: write ? 6 : 30,
    windowMs: 60_000,
  });
  if (!limit.allowed || limit.storageUnavailable)
    throw new AppError(
      'Calendar link requests are temporarily limited.',
      limit.storageUnavailable ? 503 : 429,
      'CALENDAR_FEED_LIMITED',
      true,
    );
}

/** `GET /api/v2/calendar/personal-feed`: the signed-in member's own link, if any. */
export async function getPersonalFeedLink() {
  const session = await requireApiSession();
  await sessionLimit(session, false);
  return json(await linkView(session.user.id));
}

const action = z.object({ action: z.enum(['create', 'reset', 'remove']) }).strict();

/** `POST /api/v2/calendar/personal-feed`: create, reset (new secret, old link stops) or remove the member's link. */
export async function postPersonalFeedLink(request: Request) {
  assertSameOrigin(request);
  const session = await requireApiSession();
  await sessionLimit(session, true);
  const bytes = await readBoundedBody(request, 256);
  if (!bytes) throw new AppError('Invalid request.', 413, 'INVALID_REQUEST', true);
  let body: unknown;
  try {
    body = JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    throw new AppError('Invalid request.', 400, 'INVALID_REQUEST', true);
  }
  const parsed = action.safeParse(body);
  if (!parsed.success) throw new AppError('Invalid request.', 400, 'INVALID_REQUEST', true);
  if (parsed.data.action === 'remove') await removeFeedToken(session.user.id);
  else if (parsed.data.action === 'reset' || !(await readFeedToken(session.user.id)))
    await rotateFeedToken(session.user.id);
  void recordAudit({
    event: 'calendar.feed_updated',
    outcome: 'success',
    actor: session.user.id,
    data: { action: parsed.data.action },
  });
  return json(await linkView(session.user.id));
}
