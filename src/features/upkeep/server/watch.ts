import '../../../lib/assert-server';
import { createHash } from 'node:crypto';
import { z } from 'zod';
import { getServerEnv } from '../../../config/env';
import { createLogger } from '../../../lib/logger';
import { getRedisClient } from '../../../lib/redis/client';
import type { DashboardSession } from '../../auth/server/session-store';
import { getLinkedPlayer } from '../../player/server/linked-player';
import { loadPlayerBases } from '../../player/server/handler';
import { buildPortalProfile } from '../../portal/view-model';
import { buildCareInbox, type CareBase } from '../care';
import { emptyUpkeep, type UpkeepRecord } from '../model';
import { careBases } from './care-bases';
import { readUpkeep, type UpkeepOwner } from './store';
import { recordWaterSample } from './water-samples';

/**
 * Automatic base care. Members who have opened the dashboard portal are enrolled; a leased worker re-reads each one's
 * bases (water and generator) about every 30 minutes in the background, so the Upkeep page answers from that reading
 * at once and the water history fills in without the member opening the page. When a base's water or generator
 * runtime falls to the member's own alert level, one Discord DM is queued for the bot (and one more if it becomes
 * urgent); nothing repeats until the reading has recovered. Members turn the DMs off on the Upkeep page. Reads only;
 * never changes game state.
 *
 * Members who never open the dashboard turn the DMs on from Discord (`/base alerts`, through the bot API). That
 * enrolment is marked `discord` and does not lapse after 30 quiet days; it ends when the member turns the DMs off, or
 * when a check finds their Discord account no longer linked to a character.
 */
const log = createLogger('UPKEEP');
const ROOT = 'arrakis:upkeep-watch:v1';
const MEMBERS = `${ROOT}:members`;
const DUE = `${ROOT}:due`;
const FEED = `${ROOT}:feed`;
const digest = (userId: string) => createHash('sha256').update(userId).digest('hex');
const snapshotKey = (userId: string) => `${ROOT}:snapshot:${digest(userId)}`;
const alertsKey = (userId: string) => `${ROOT}:alerts:${digest(userId)}`;

export const UPKEEP_WATCH_MINUTES = 30;
const WATCH_MS = UPKEEP_WATCH_MINUTES * 60_000;
/** Members checked per worker run. The worker runs every two minutes, so up to 60 members are covered per half hour. */
const BATCH = 4;
/** Members who have not opened the dashboard for this long stop being checked. */
const ENROLMENT_MS = 30 * 86_400_000;
const SNAPSHOT_SECONDS = 2 * 86400;
/** A queued DM the bot has not picked up by then is dropped; the reading will be newer by the next one anyway. */
const FEED_MS = 6 * 3_600_000;
const MAX_FEED = 500;

const memberSchema = z.object({
  userId: z.string().regex(/^\d{15,25}$/),
  username: z.string().max(100),
  guildId: z.string().max(32),
  roleIds: z.array(z.string().max(32)).max(250),
  dm: z.boolean(),
  seenAt: z.number().int().nonnegative(),
  /** Turned on from Discord: kept while the character stays linked, however long since the last dashboard visit. */
  discord: z.boolean().optional(),
});
type WatchMember = z.infer<typeof memberSchema>;

const snapshotSchema = z.object({
  observedAt: z.string(),
  controller: z.string(),
  player: z.string(),
  bases: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      owned: z.boolean(),
      water: z.object({ percent: z.number().nullable(), text: z.string() }),
      generatorSeconds: z.number().nullable(),
    }),
  ),
  limited: z.boolean(),
  unsupported: z.number().int().nonnegative(),
});
export type UpkeepSnapshot = z.infer<typeof snapshotSchema>;

export type UpkeepAlertItem = {
  id: string;
  kind: 'upkeep-low';
  delivery: { mode: 'dm'; channelId: null };
  recipients: string[];
  title: string;
  text: string;
  startsAt: null;
  url: string;
  /** Structured values, so the bot can write the DM in the server's language. */
  upkeep: {
    resource: 'water' | 'generator';
    urgent: boolean;
    base: string;
    percent: number | null;
    runsOutAt: string | null;
  };
};

const alertStateSchema = z.object({ since: z.number().int(), urgent: z.boolean() });

function redis() {
  return getRedisClient();
}
function parse<T>(schema: z.ZodType<T>, raw: unknown): T | null {
  if (typeof raw !== 'string') return null;
  try {
    const parsed = schema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
function pairs(raw: unknown): Array<[string, string]> {
  const out: Array<[string, string]> = [];
  if (Array.isArray(raw)) for (let i = 0; i + 1 < raw.length; i += 2) out.push([String(raw[i]), String(raw[i + 1])]);
  return out;
}
async function readMember(userId: string): Promise<WatchMember | null> {
  const client = redis();
  if (!client) return null;
  return parse(memberSchema, await client.command(['HGET', MEMBERS, userId]));
}

/** Enrol (or refresh) a signed-in member. Best effort: callers never wait on or fail because of it. */
export async function enrollUpkeepWatch(session: DashboardSession, now = Date.now()): Promise<void> {
  const client = redis();
  if (!client || !/^\d{15,25}$/.test(session.user.id)) return;
  const old = await readMember(session.user.id);
  // Page views refresh the enrolment at most hourly.
  if (old && now - old.seenAt < 3_600_000) return;
  const member: WatchMember = {
    userId: session.user.id,
    username: String(session.user.username ?? '').slice(0, 100),
    guildId: String(session.guildId ?? '').slice(0, 32),
    roleIds: (session.roleIds ?? []).slice(0, 250).map((id) => String(id).slice(0, 32)),
    dm: old?.dm ?? true,
    seenAt: now,
    ...(old?.discord ? { discord: true } : {}),
  };
  await client.command(['HSET', MEMBERS, member.userId, JSON.stringify(member)]);
  // A new member's first background check comes one interval after this visit, which already read their bases.
  await client.command(['ZADD', DUE, 'NX', now + WATCH_MS, member.userId]);
}

export async function readUpkeepDm(userId: string): Promise<boolean> {
  return (await readMember(userId))?.dm ?? true;
}

export async function setUpkeepDm(session: DashboardSession, enabled: boolean): Promise<boolean> {
  const client = redis();
  if (!client) return false;
  await enrollUpkeepWatch(session);
  const member = await readMember(session.user.id);
  if (!member) return false;
  // Turning the DMs off anywhere also ends a Discord enrolment, so the member is not kept on by it.
  const next: WatchMember = enabled ? { ...member, dm: true } : { ...member, dm: false, discord: false };
  await client.command(['HSET', MEMBERS, member.userId, JSON.stringify(next)]);
  if (!enabled) await client.command(['DEL', alertsKey(member.userId)]);
  return true;
}

export type DiscordUpkeepMember = { userId: string; guildId: string; username: string; roleIds: string[] };

/** Whether a member gets low-upkeep DMs: only when they are enrolled (dashboard or Discord) with DMs on. */
export async function readUpkeepAlerts(userId: string): Promise<boolean> {
  const member = await readMember(userId);
  return Boolean(member?.dm);
}

/**
 * Turns low-upkeep DMs on or off for a member from Discord. On enrols them (marked `discord`, first check at the
 * worker's next run); the caller has already checked that their Discord account is linked to a character. Off keeps
 * any dashboard enrolment for the Upkeep page's readings but stops the DMs and forgets what was already sent.
 * Returns false when Redis is unavailable.
 */
export async function setDiscordUpkeepAlerts(
  input: DiscordUpkeepMember,
  enabled: boolean,
  now = Date.now(),
): Promise<boolean> {
  const client = redis();
  if (!client || !/^\d{15,25}$/.test(input.userId)) return false;
  const old = await readMember(input.userId);
  if (!enabled) {
    if (old) await client.command(['HSET', MEMBERS, old.userId, JSON.stringify({ ...old, dm: false, discord: false })]);
    await client.command(['DEL', alertsKey(input.userId)]);
    return true;
  }
  const member: WatchMember = {
    userId: input.userId,
    username: input.username.slice(0, 100),
    guildId: input.guildId.slice(0, 32),
    roleIds: input.roleIds.slice(0, 250).map((id) => id.slice(0, 32)),
    dm: true,
    // A dashboard visit keeps its own time; Discord does not count as one.
    seenAt: old?.seenAt ?? now,
    discord: true,
  };
  await client.command(['HSET', MEMBERS, member.userId, JSON.stringify(member)]);
  // Checked at the worker's next run, so a base that is already low alerts within minutes.
  await client.command(['ZADD', DUE, 'LT', now, member.userId]);
  return true;
}

export async function readUpkeepSnapshot(userId: string): Promise<UpkeepSnapshot | null> {
  const client = redis();
  if (!client) return null;
  return parse(snapshotSchema, await client.command(['GET', snapshotKey(userId)]).catch(() => null));
}

export async function saveUpkeepSnapshot(userId: string, snapshot: UpkeepSnapshot): Promise<void> {
  const client = redis();
  if (!client) return;
  await client.command(['SET', snapshotKey(userId), JSON.stringify(snapshot), 'EX', SNAPSHOT_SECONDS]);
}

/** A snapshot answers the Upkeep page when it belongs to the same character and is from the last interval. */
export function snapshotIsCurrent(snapshot: UpkeepSnapshot | null, owner: UpkeepOwner, now = Date.now()) {
  if (!snapshot || snapshot.controller !== owner.controller || snapshot.player !== owner.player) return false;
  const age = now - Date.parse(snapshot.observedAt);
  return Number.isFinite(age) && age >= -60_000 && age <= WATCH_MS + 5 * 60_000;
}

function appUrl(path: string): string {
  return new URL(path, getServerEnv().APP_URL ?? 'http://localhost:3000').toString();
}

/**
 * Pure: which low-upkeep DMs a fresh reading starts. `state` is what was already sent per base and resource; the
 * returned `next` replaces it. A reading at or below the member's alert level sends one DM, a later urgent reading one
 * more; recovery (or the base leaving the list) clears the entry so the next drop alerts again. Unknown readings keep
 * the entry as it was.
 */
export function planUpkeepAlerts(
  userId: string,
  bases: CareBase[],
  record: UpkeepRecord,
  state: Map<string, { since: number; urgent: boolean }>,
  now: number,
  observedAt: string,
): { items: UpkeepAlertItem[]; next: Map<string, { since: number; urgent: boolean }> } {
  const care = buildCareInbox(bases, record, now, observedAt);
  const byId = new Map(bases.map((base) => [base.id, base]));
  const next = new Map<string, { since: number; urgent: boolean }>();
  const items: UpkeepAlertItem[] = [];
  const observed = Date.parse(observedAt) || now;
  const owner = digest(userId).slice(0, 16);
  for (const item of care) {
    if ((item.kind !== 'water' && item.kind !== 'generator') || !item.baseId) continue;
    const base = byId.get(item.baseId);
    if (!base) continue;
    const field = `${item.baseId}:${item.kind}`;
    const urgent = item.priority === 'urgent';
    const old = state.get(field);
    const since = old?.since ?? now;
    next.set(field, { since, urgent: urgent || Boolean(old?.urgent) });
    if (old && (old.urgent || !urgent)) continue;
    const runsOutAt =
      item.kind === 'generator' && base.generatorSeconds !== null
        ? new Date(observed + base.generatorSeconds * 1000).toISOString()
        : null;
    items.push({
      id: `upkeep-low:${owner}:${field}:${since}:${urgent ? 'urgent' : 'low'}`,
      kind: 'upkeep-low',
      delivery: { mode: 'dm', channelId: null },
      recipients: [userId],
      title: item.title.slice(0, 300),
      text: item.detail.slice(0, 1500),
      startsAt: null,
      url: appUrl('/upkeep'),
      upkeep: {
        resource: item.kind,
        urgent,
        base: base.name.slice(0, 120),
        percent: item.kind === 'water' && base.water.percent !== null ? Math.round(base.water.percent) : null,
        runsOutAt,
      },
    });
  }
  // Unknown readings keep their entry, so a reading that drops out for one check does not alert twice.
  for (const [field, value] of state) {
    const [baseId, kind] = field.split(':');
    const base = byId.get(baseId);
    if (!base || next.has(field)) continue;
    const unknown = kind === 'water' ? base.water.percent === null : base.generatorSeconds === null;
    if (unknown) next.set(field, value);
  }
  return { items, next };
}

async function queueAlerts(
  member: WatchMember,
  bases: CareBase[],
  record: UpkeepRecord,
  observedAt: string,
  now: number,
) {
  const client = redis();
  if (!client) return 0;
  const state = new Map<string, { since: number; urgent: boolean }>();
  for (const [field, raw] of pairs(await client.command(['HGETALL', alertsKey(member.userId)]))) {
    const value = parse(alertStateSchema, raw);
    if (value) state.set(field, value);
  }
  const { items, next } = planUpkeepAlerts(member.userId, bases, record, state, now, observedAt);
  await client.command(['DEL', alertsKey(member.userId)]);
  if (next.size) {
    await client.command([
      'HSET',
      alertsKey(member.userId),
      ...[...next].flatMap(([field, value]) => [field, JSON.stringify(value)]),
    ]);
    await client.command(['EXPIRE', alertsKey(member.userId), 14 * 86400]);
  }
  for (const item of items)
    await client.command(['HSET', FEED, item.id, JSON.stringify({ at: now, userId: member.userId, item })]);
  return items.length;
}

/** The queued low-upkeep DMs for the bot's reminders feed. Members who turned DMs off since are left out. */
export async function upkeepAlertFeed(now = Date.now()): Promise<UpkeepAlertItem[]> {
  const client = redis();
  if (!client) return [];
  const items: UpkeepAlertItem[] = [];
  const dm = new Map<string, boolean>();
  for (const [id, raw] of pairs(await client.command(['HGETALL', FEED]))) {
    let entry: { at: number; userId: string; item: UpkeepAlertItem } | null = null;
    try {
      entry = JSON.parse(raw);
    } catch {
      entry = null;
    }
    if (!entry || typeof entry.at !== 'number' || now - entry.at > FEED_MS || items.length >= MAX_FEED) {
      await client.command(['HDEL', FEED, id]);
      continue;
    }
    if (!dm.has(entry.userId)) dm.set(entry.userId, (await readMember(entry.userId))?.dm ?? false);
    if (dm.get(entry.userId)) items.push(entry.item);
  }
  return items;
}

/** Reads one member's bases now and stores them as their snapshot. Returns null when the member is not linked. */
async function checkMember(member: WatchMember, now: number): Promise<{ alerts: number } | null> {
  const linked = await getLinkedPlayer(
    {
      guildId: member.guildId,
      channelId: 'dashboard',
      userId: member.userId,
      username: member.username,
      roleIds: member.roleIds,
      interactionId: `upkeep-watch-${now}`,
      commandName: 'portal',
    },
    { timeout: 4000 },
  );
  const player = linked.pawnId ?? linked.controllerId;
  if (!linked.linked || player == null || linked.controllerId == null) return null;
  const owner: UpkeepOwner = { userId: member.userId, controller: String(linked.controllerId), player: String(player) };
  const bases = await loadPlayerBases(String(player));
  const profile = buildPortalProfile({ ...linked, linked: true, details: { bases } });
  const reading = careBases(profile);
  const observedAt = new Date(now).toISOString();
  await saveUpkeepSnapshot(member.userId, { observedAt, ...owner, ...reading });
  // The water history now fills in between visits too.
  for (const base of reading.bases) await recordWaterSample(owner, base.id, base.water.percent, now).catch(() => false);
  if (!member.dm) return { alerts: 0 };
  const record = await readUpkeep(owner).catch(() => emptyUpkeep());
  return { alerts: await queueAlerts(member, reading.bases, record, observedAt, now) };
}

/** One worker pass: the members whose check is due, oldest first, at most BATCH of them. */
export async function runUpkeepWatch(now = Date.now()) {
  const client = redis();
  if (!client) return { checked: 0, alerts: 0, failed: 0, dropped: 0 };
  const due = await client.command(['ZRANGEBYSCORE', DUE, '-inf', now, 'LIMIT', 0, BATCH]);
  let checked = 0,
    alerts = 0,
    failed = 0,
    dropped = 0;
  for (const userId of Array.isArray(due) ? due.map(String) : []) {
    const member = await readMember(userId);
    if (!member || (!member.discord && now - member.seenAt > ENROLMENT_MS)) {
      await client.command(['ZREM', DUE, userId]);
      await client.command(['HDEL', MEMBERS, userId]);
      await client.command(['DEL', alertsKey(userId)]);
      dropped += 1;
      continue;
    }
    // Rescheduled first, so a member whose reading keeps failing is retried next interval, not every run.
    await client.command(['ZADD', DUE, now + WATCH_MS, userId]);
    try {
      const result = await checkMember(member, now);
      if (result) {
        checked += 1;
        alerts += result.alerts;
      } else if (member.discord) {
        // No linked character any more: the Discord enrolment ends; a dashboard one runs out on its own as before.
        await client.command(['HSET', MEMBERS, member.userId, JSON.stringify({ ...member, discord: false })]);
        await client.command(['DEL', alertsKey(userId)]);
      }
    } catch (error) {
      failed += 1;
      log.debug('Background upkeep check failed; retrying next interval.', { error });
    }
  }
  return { checked, alerts, failed, dropped };
}
