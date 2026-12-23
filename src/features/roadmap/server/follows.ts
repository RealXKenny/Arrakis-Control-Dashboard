import '../../../lib/assert-server';
import { createHash } from 'node:crypto';
import { z } from 'zod';
import { AppError } from '../../../lib/errors';
import { readBoundedBody } from '../../../lib/http/bounded-body';
import { getRedisClient } from '../../../lib/redis/client';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import { assertSameOrigin, json, requireApiSession } from '../../../server/http';
import type { DashboardSession } from '../../auth/server/session-store';
import type { InboxAlert } from '../../inbox/model';
import { STATUS_LABELS, type RoadmapStatus } from '../model';
import { readRoadmap } from './roadmap';

/**
 * Roadmap follows (#32): a member follows an entry and gets an inbox alert when its status changes (for example to
 * Testing or Released). Each member has one small hash of entry -> status when they followed (or last acknowledged).
 * Changes are noticed when the inbox is read, against the roadmap reading the shared cache already holds, so follows
 * never cause extra GitHub requests. Members are stored by a SHA-256 of their account ID, like votes.
 */
const ROOT = 'arrakis:{roadmap-votes}:v1';
const follows = (userId: string) =>
  `${ROOT}:follows:${createHash('sha256').update(`roadmap-follow\0${userId}`).digest('hex')}`;
const MAX_FOLLOWS = 100;
const STATUSES = new Set<RoadmapStatus>(['planned', 'in-progress', 'testing', 'released']);

const followSchema = z
  .object({
    entry: z.string().regex(/^([0-9a-f]{8}|[\w.-]{1,100}\/[\w.-]{1,100}#[1-9]\d{0,8})$/),
    follow: z.boolean(),
  })
  .strict();

function storage() {
  const redis = getRedisClient();
  if (!redis) throw new AppError('Following is unavailable right now.', 503, 'FOLLOWS_UNAVAILABLE', true);
  return redis;
}

export async function readFollows(userId: string): Promise<Map<string, RoadmapStatus>> {
  const raw = await storage().command(['HGETALL', follows(userId)]);
  const map = new Map<string, RoadmapStatus>();
  if (Array.isArray(raw))
    for (let index = 0; index + 1 < raw.length && map.size < MAX_FOLLOWS; index += 2) {
      const status = String(raw[index + 1]) as RoadmapStatus;
      if (STATUSES.has(status)) map.set(String(raw[index]), status);
    }
  await moveFollows(follows(userId), map);
  return map;
}

/** Follows saved before 3.0.2 move to the entries' new ids, once. */
async function moveFollows(key: string, map: Map<string, RoadmapStatus>): Promise<void> {
  const old = [...map.keys()].filter((entry) => entry.includes('#'));
  if (!old.length) return;
  const entries = (await readRoadmap()).data.entries;
  for (const legacy of old) {
    const id = entries.find((entry) => entry.legacyId === legacy)?.id;
    if (!id) continue;
    const status = map.get(legacy)!;
    await storage().command(['HSET', key, id, status]);
    await storage().command(['HDEL', key, legacy]);
    map.delete(legacy);
    map.set(id, status);
  }
}

export async function getRoadmapFollows(): Promise<Response> {
  const session = await requireApiSession();
  return json({ ok: true, following: [...(await readFollows(session.user.id)).keys()] });
}

export async function postRoadmapFollow(request: Request): Promise<Response> {
  assertSameOrigin(request);
  const session = await requireApiSession();
  const limit = await checkRateLimit(`v2:roadmap-follow:${session.user.id}`, { limit: 30, windowMs: 60_000 });
  if (!limit.allowed || limit.storageUnavailable)
    throw new AppError('Too many changes. Try again shortly.', 429, 'FOLLOWS_LIMITED', true);
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json')
    throw new AppError('Send the request as JSON.', 415, 'UNSUPPORTED_MEDIA_TYPE', true);
  const bytes = await readBoundedBody(request, 512);
  if (!bytes) throw new AppError('Request is too large.', 413, 'PAYLOAD_TOO_LARGE', true);
  let input: z.infer<typeof followSchema>;
  try {
    input = followSchema.parse(JSON.parse(new TextDecoder().decode(bytes)));
  } catch {
    throw new AppError('Choose an entry from the roadmap.', 400, 'INVALID_FOLLOW', true);
  }
  const key = follows(session.user.id);
  // Carries over old follows first, so removing one by its new id finds it.
  await readFollows(session.user.id);
  if (!input.follow) {
    await storage().command(['HDEL', key, input.entry]);
    return json({ ok: true, entry: input.entry, following: false });
  }
  const entry = (await readRoadmap()).data.entries.find(
    (row) => row.id === input.entry || row.legacyId === input.entry,
  );
  if (!entry) throw new AppError('That entry is no longer on the roadmap.', 404, 'ROADMAP_ENTRY_NOT_FOUND', true);
  if (entry.status === 'released')
    throw new AppError('Released entries cannot be followed.', 409, 'ROADMAP_ENTRY_RELEASED', true);
  const current = await readFollows(session.user.id);
  if (!current.has(entry.id) && current.size >= MAX_FOLLOWS)
    throw new AppError(`You can follow up to ${MAX_FOLLOWS} entries.`, 409, 'FOLLOW_LIMIT', true);
  await storage().command(['HSET', key, entry.id, entry.status]);
  await storage().command(['EXPIRE', key, 400 * 86_400]);
  return json({ ok: true, entry: entry.id, following: true });
}

/** Inbox source: one alert per followed entry whose status differs from when it was followed. */
export async function roadmapFollowAlerts(session: DashboardSession): Promise<{
  alerts: InboxAlert[];
  status: 'checked' | 'partial';
  readAt: string | null;
  detail: string;
}> {
  const followed = await readFollows(session.user.id);
  if (followed.size === 0)
    return {
      alerts: [],
      status: 'checked',
      readAt: new Date().toISOString(),
      detail: 'You do not follow any roadmap entries.',
    };
  const reading = await readRoadmap();
  const alerts: InboxAlert[] = [];
  for (const entry of reading.data.entries) {
    const before = followed.get(entry.id);
    if (!before || before === entry.status) continue;
    alerts.push({
      id: `roadmap:${entry.id}:${entry.status}`,
      category: 'roadmap',
      priority: 'attention',
      title: `${entry.title.slice(0, 180)} is now ${STATUS_LABELS[entry.status]}`.slice(0, 240),
      detail: `You follow this roadmap entry. It moved from ${STATUS_LABELS[before]} to ${STATUS_LABELS[entry.status]}.`,
      action: 'Open roadmap',
      href: '/roadmap',
    });
  }
  return {
    alerts,
    status: reading.state === 'stale' ? 'partial' : 'checked',
    readAt: new Date(reading.fetchedAt).toISOString(),
    detail: `Status changes of the ${followed.size} roadmap ${followed.size === 1 ? 'entry' : 'entries'} you follow, from the cached roadmap.`,
  };
}
