import '../../../lib/assert-server';
import { createHash } from 'node:crypto';
import { z } from 'zod';
import { getServerEnv } from '../../../config/env';
import { createLogger } from '../../../lib/logger';
import { getRedisClient } from '../../../lib/redis/client';
import { ladderKeyFor, summarizeLadder, type AlertCondition, type Watch } from '../planner';
import { readPlanner } from './planner-store';
import { readLadders, type Ladder } from './price-ladder';

/**
 * Market price alerts by Discord DM. Members with a watchlist on the market planner are enrolled when they save or
 * open it; a leased worker re-reads their watched items' lowest asking price about every 10 minutes and queues one DM
 * for the bot's reminders feed when a price crosses the member's own threshold. A price that stays across the
 * threshold does not DM again; it has to come back inside the range first, and the watch's own cooldown still applies.
 * Members turn the DMs off on the planner. Reads only; never buys, lists or reserves anything.
 */
const log = createLogger('MARKET');
const ROOT = 'arrakis:market-alert-watch:v1';
const MEMBERS = `${ROOT}:members`;
const DUE = `${ROOT}:due`;
const FEED = `${ROOT}:feed`;
const digest = (userId: string) => createHash('sha256').update(userId).digest('hex');
const stateKey = (userId: string) => `${ROOT}:state:${digest(userId)}`;

export const MARKET_ALERT_MINUTES = 10;
const WATCH_MS = MARKET_ALERT_MINUTES * 60_000;
/** Members checked per worker run (every two minutes), so up to 50 members are covered per 10 minutes. */
const BATCH = 10;
/** Distinct item ladders read per run at most; anything past it waits for the next run. */
const LADDER_CAP = 60;
/** Members who have not opened the planner for this long stop being checked. */
const ENROLMENT_MS = 30 * 86_400_000;
/** A queued DM the bot has not picked up by then is dropped: the price has likely moved since. */
const FEED_MS = 2 * 3_600_000;
const MAX_FEED = 500;

const memberSchema = z.object({
  userId: z.string().regex(/^\d{15,25}$/),
  dm: z.boolean(),
  seenAt: z.number().int().nonnegative(),
});
type AlertMember = z.infer<typeof memberSchema>;

const watchStateSchema = z.object({
  condition: z.enum(['below', 'above', 'within', 'unknown']),
  notifiedAt: z.string().nullable(),
});
export type WatchDmState = z.infer<typeof watchStateSchema>;

export type MarketAlertItem = {
  id: string;
  kind: 'market-price';
  delivery: { mode: 'dm'; channelId: null };
  recipients: string[];
  title: string;
  text: string;
  startsAt: null;
  url: string;
  /** Structured values, so the bot can write the DM in the server's language. */
  market: {
    item: string;
    grade: number | null;
    condition: 'below' | 'above';
    lowest: string;
    threshold: string;
  };
};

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
async function readMember(userId: string): Promise<AlertMember | null> {
  const client = redis();
  if (!client) return null;
  return parse(memberSchema, await client.command(['HGET', MEMBERS, userId]));
}
function appUrl(path: string): string {
  return new URL(path, getServerEnv().APP_URL ?? 'http://localhost:3000').toString();
}

/**
 * Enrol (or refresh) a member who has watches. Without watches the member leaves the check queue but keeps their DM
 * setting. Best effort: callers never wait on or fail because of it.
 */
export async function enrollMarketAlerts(userId: string, watching: boolean, now = Date.now()): Promise<void> {
  const client = redis();
  if (!client || !/^\d{15,25}$/.test(userId)) return;
  const old = await readMember(userId);
  if (!watching) {
    await client.command(['ZREM', DUE, userId]);
    return;
  }
  const member: AlertMember = { userId, dm: old?.dm ?? true, seenAt: now };
  await client.command(['HSET', MEMBERS, userId, JSON.stringify(member)]);
  // The first background check comes soon after enrolling, then every interval.
  await client.command(['ZADD', DUE, 'NX', now + 60_000, userId]);
}

export async function readMarketAlertDm(userId: string): Promise<boolean> {
  return (await readMember(userId))?.dm ?? true;
}

export async function setMarketAlertDm(userId: string, enabled: boolean, now = Date.now()): Promise<boolean> {
  const client = redis();
  if (!client || !/^\d{15,25}$/.test(userId)) return false;
  const old = await readMember(userId);
  const member: AlertMember = { userId, dm: enabled, seenAt: old?.seenAt ?? now };
  await client.command(['HSET', MEMBERS, userId, JSON.stringify(member)]);
  if (!enabled) await client.command(['DEL', stateKey(userId)]);
  return true;
}

/** The lowest complete asking price of a ladder, or null when it is unknown (unreadable, truncated or empty). */
export function lowestOf(ladder: Ladder | undefined): string | null {
  if (!ladder || ladder.status !== 'ok' || ladder.truncated || ladder.rejected) return null;
  return summarizeLadder(ladder.orders).lowest;
}

function compare(left: string, right: string): number {
  const a = BigInt(left);
  const b = BigInt(right);
  return a < b ? -1 : a > b ? 1 : 0;
}

function conditionOf(watch: Pick<Watch, 'below' | 'above'>, lowest: string | null): AlertCondition {
  if (lowest === null) return 'unknown';
  if (watch.below !== null && compare(lowest, watch.below) <= 0) return 'below';
  if (watch.above !== null && compare(lowest, watch.above) >= 0) return 'above';
  return 'within';
}

/**
 * Pure: which price DMs a fresh reading starts. A DM goes out when the lowest price crosses into "below" or "above"
 * from anything else and the watch's cooldown has passed since the last DM. Unknown readings keep the last known
 * state, so a failed read never counts as a crossing. Watches without thresholds never DM.
 */
export function planMarketAlerts(
  userId: string,
  watches: Watch[],
  lowest: Map<string, string | null>,
  state: Map<string, WatchDmState>,
  now: number,
): { items: MarketAlertItem[]; next: Map<string, WatchDmState> } {
  const items: MarketAlertItem[] = [];
  const next = new Map<string, WatchDmState>();
  const owner = digest(userId).slice(0, 16);
  for (const watch of watches) {
    const old = state.get(watch.id) ?? null;
    if (watch.below === null && watch.above === null) continue;
    const price = lowest.has(ladderKeyFor(watch.templateId, watch.grade))
      ? (lowest.get(ladderKeyFor(watch.templateId, watch.grade)) ?? null)
      : null;
    const condition = conditionOf(watch, price);
    if (condition === 'unknown') {
      if (old) next.set(watch.id, old);
      continue;
    }
    const notifiedAt = old?.notifiedAt ?? null;
    const crossed = (condition === 'below' || condition === 'above') && old?.condition !== condition;
    const last = notifiedAt ? Date.parse(notifiedAt) : NaN;
    const cooling = Number.isFinite(last) && now - last < watch.cooldownMinutes * 60_000;
    if (!crossed || cooling || price === null) {
      next.set(watch.id, { condition, notifiedAt });
      continue;
    }
    const threshold = (condition === 'below' ? watch.below : watch.above) as string;
    next.set(watch.id, { condition, notifiedAt: new Date(now).toISOString() });
    const label = watch.grade === null ? watch.name : `${watch.name} (grade ${watch.grade})`;
    items.push({
      id: `market-price:${owner}:${watch.id}:${condition}:${now}`,
      kind: 'market-price',
      delivery: { mode: 'dm', channelId: null },
      recipients: [userId],
      title: `${label} is ${condition === 'below' ? 'at or below' : 'at or above'} your alert price`.slice(0, 300),
      text: `Lowest asking price: ${price} Solari (your alert: ${threshold} Solari).`,
      startsAt: null,
      url: appUrl('/market/planner'),
      market: { item: watch.name.slice(0, 120), grade: watch.grade, condition, lowest: price, threshold },
    });
  }
  return { items, next };
}

async function readState(userId: string): Promise<Map<string, WatchDmState>> {
  const client = redis();
  const state = new Map<string, WatchDmState>();
  if (!client) return state;
  for (const [field, raw] of pairs(await client.command(['HGETALL', stateKey(userId)]))) {
    const value = parse(watchStateSchema, raw);
    if (value) state.set(field, value);
  }
  return state;
}

async function writeState(userId: string, next: Map<string, WatchDmState>) {
  const client = redis();
  if (!client) return;
  await client.command(['DEL', stateKey(userId)]);
  if (!next.size) return;
  await client.command([
    'HSET',
    stateKey(userId),
    ...[...next].flatMap(([field, value]) => [field, JSON.stringify(value)]),
  ]);
  await client.command(['EXPIRE', stateKey(userId), 30 * 86400]);
}

/** The queued price DMs for the bot's reminders feed. Members who turned DMs off since are left out. */
export async function marketAlertFeed(now = Date.now()): Promise<MarketAlertItem[]> {
  const client = redis();
  if (!client) return [];
  const items: MarketAlertItem[] = [];
  const dm = new Map<string, boolean>();
  for (const [id, raw] of pairs(await client.command(['HGETALL', FEED]))) {
    let entry: { at: number; userId: string; item: MarketAlertItem } | null = null;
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

/** One worker pass: the members whose check is due, oldest first. Ladders are read once per pass and shared. */
export async function runMarketAlertWatch(now = Date.now()) {
  const client = redis();
  if (!client) return { checked: 0, alerts: 0, failed: 0, dropped: 0 };
  const due = await client.command(['ZRANGEBYSCORE', DUE, '-inf', now, 'LIMIT', 0, BATCH]);
  let checked = 0,
    alerts = 0,
    failed = 0,
    dropped = 0;
  const members: Array<{ member: AlertMember; watches: Watch[] }> = [];
  for (const userId of Array.isArray(due) ? due.map(String) : []) {
    const member = await readMember(userId);
    if (!member || !member.dm || now - member.seenAt > ENROLMENT_MS) {
      await client.command(['ZREM', DUE, userId]);
      if (!member || now - member.seenAt > ENROLMENT_MS) {
        await client.command(['HDEL', MEMBERS, userId]);
        await client.command(['DEL', stateKey(userId)]);
      }
      dropped += 1;
      continue;
    }
    // Rescheduled first, so a member whose reading keeps failing is retried next interval, not every run.
    await client.command(['ZADD', DUE, now + WATCH_MS, userId]);
    try {
      const { planner } = await readPlanner(userId);
      const watches = planner.watches.filter((watch) => watch.below !== null || watch.above !== null);
      if (!watches.length) {
        await client.command(['ZREM', DUE, userId]);
        dropped += 1;
        continue;
      }
      members.push({ member, watches });
    } catch (error) {
      failed += 1;
      log.debug('Market alert planner read failed; retrying next interval.', { error });
    }
  }
  if (!members.length) return { checked, alerts, failed, dropped };
  const wanted = [
    ...new Map(
      members.flatMap(({ watches }) => watches).map((watch) => [ladderKeyFor(watch.templateId, watch.grade), watch]),
    ).values(),
  ].slice(0, LADDER_CAP);
  let ladders: Map<string, Ladder>;
  try {
    ladders = await readLadders(wanted, AbortSignal.timeout(60_000));
  } catch (error) {
    log.debug('Market alert price reads failed; retrying next interval.', { error });
    return { checked, alerts, failed: failed + members.length, dropped };
  }
  const lowest = new Map([...ladders].map(([key, ladder]) => [key, lowestOf(ladder)]));
  for (const { member, watches } of members) {
    try {
      const { items, next } = planMarketAlerts(member.userId, watches, lowest, await readState(member.userId), now);
      await writeState(member.userId, next);
      for (const item of items)
        await client.command(['HSET', FEED, item.id, JSON.stringify({ at: now, userId: member.userId, item })]);
      checked += 1;
      alerts += items.length;
    } catch (error) {
      failed += 1;
      log.debug('Market alert check failed; retrying next interval.', { error });
    }
  }
  return { checked, alerts, failed, dropped };
}

/** Members enrolled for market alerts, for counting what people are watching (#296). */
export async function enrolledMarketMembers(limit = 500): Promise<string[]> {
  const client = redis();
  if (!client) return [];
  const keys = await client.command(['HKEYS', MEMBERS]);
  return Array.isArray(keys) ? keys.map(String).slice(0, limit) : [];
}
