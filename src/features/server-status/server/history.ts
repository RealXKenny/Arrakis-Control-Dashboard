import '../../../lib/assert-server';
import { z } from 'zod';
import { getRedisClient } from '../../../lib/redis/client';
import { recordHealthObservation } from '../../monitoring/server/health';
import {
  dayBar,
  dayKey,
  lastDays,
  overallState,
  uptimeOver,
  withoutRestart,
  withoutBlips,
  confirmedEvents,
  type ComponentReading,
  type ComponentState,
  type DayCounts,
  type PausedBotModule,
  type StatusEvent,
  type StatusPageData,
} from '../model';
import { runStatusChecks } from './checks';
import { readBotMetrics } from './bot-heartbeat';
import { BOT_MODULES, modulePausedAt } from '../../bot/control';
import { readBotSwitches } from '../../bot/server/control-store';
import { outageFrom, type OutageState } from '../outage';
import { BREAKER_OPEN_AFTER_FAILURES, providerHealth } from '../../../server/integrations/dunedocker/provider-health';

const PREFIX = 'arrakis:status:v1';
const LATEST = `${PREFIX}:latest`;
const EVENTS = `${PREFIX}:events`;
const dayKeyFor = (day: string) => `${PREFIX}:day:${day}`;
export const HISTORY_DAYS = 90;
const MAX_EVENTS = 200;
const EVENT_RETENTION_MS = 30 * 86_400_000;
/** Checks run every minute; a board older than this is shown as not live. */
const STALE_AFTER_MS = 5 * 60_000;

const STATES = ['operational', 'degraded', 'down', 'unknown', 'off'] as const;
const state = z.enum(STATES);
const part = z.object({ name: z.string().max(120), state, note: z.string().max(120).optional() });
const reading = z.object({
  id: z.string().regex(/^[a-z0-9-]{1,40}$/),
  group: z.enum(['game', 'arrakis']),
  name: z.string().max(80),
  state,
  detail: z.string().max(200),
  latencyMs: z.number().int().min(0).max(600_000).nullable().optional(),
  note: z.string().max(120).nullable().optional(),
  parts: z.array(part).max(64).optional(),
});
const latestSchema = z.object({ checkedAt: z.number().int().min(0), components: z.array(reading).max(40) });
const eventSchema = z.object({
  at: z.number().int().min(0),
  id: z.string().max(40),
  name: z.string().max(80),
  from: state,
  to: state,
  detail: z.string().max(200),
});

type Latest = z.infer<typeof latestSchema>;

function requireRedis() {
  const redis = getRedisClient();
  if (!redis) throw new Error('Status storage is unavailable');
  return redis;
}

async function readLatest(): Promise<Latest | null> {
  const value = await requireRedis().get<unknown>(LATEST);
  const parsed = latestSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
}

/** HGETALL arrives as a flat [field, value, ...] list from ioredis' raw call, or as an object. */
function hashEntries(value: unknown): [string, string][] {
  if (Array.isArray(value)) {
    const out: [string, string][] = [];
    for (let index = 0; index + 1 < value.length; index += 2)
      out.push([String(value[index]), String(value[index + 1])]);
    return out;
  }
  if (value && typeof value === 'object') return Object.entries(value).map(([key, item]) => [key, String(item)]);
  return [];
}

/** Records one pass: the latest board, a minute in each component's day, and every state change as an event. */
export async function recordStatusChecks(components: ComponentReading[], now = Date.now()) {
  const redis = requireRedis();
  const previous = await readLatest().catch(() => null);
  const before = new Map(previous?.components.map((component) => [component.id, component.state]));
  const day = dayKeyFor(dayKey(now));
  for (const component of components) {
    await redis.command(['HINCRBY', day, `${component.id}|${component.state}`, 1]);
    const from = before.get(component.id);
    if (from && from !== component.state) {
      const event: StatusEvent = {
        at: now,
        id: component.id,
        name: component.name,
        from: from as ComponentState,
        to: component.state,
        detail: component.detail,
      };
      await redis.zadd(EVENTS, { score: now, member: event });
    }
  }
  await redis.expire(day, (HISTORY_DAYS + 2) * 86_400);
  await redis.zremrangebyscore(EVENTS, 0, now - EVENT_RETENTION_MS);
  await redis.command(['ZREMRANGEBYRANK', EVENTS, 0, -MAX_EVENTS - 1]);
  await redis.set(LATEST, { checkedAt: now, components }, { ex: 7 * 86_400 });
}

/** The `status-checks` worker: check everything once, keep the history and the health timeline. */
export async function runStatusWorker(now = Date.now()) {
  const { components, observation } = await runStatusChecks(now);
  await recordStatusChecks(components, now);
  await recordHealthObservation(observation, now);
  const states = components.map((component) => component.state);
  return {
    components: components.length,
    down: states.filter((value) => value === 'down').length,
    degraded: states.filter((value) => value === 'degraded').length,
  };
}

let cached: { until: number; value: Promise<StatusPageData> } | undefined;

/** The board for the page: latest readings plus 90 days of daily bars and the last state changes. */
export async function readStatusPage(now = Date.now()): Promise<StatusPageData> {
  if (cached && cached.until > now) return cached.value;
  const value = loadStatusPage(now);
  cached = { until: now + 30_000, value };
  value.catch(() => {
    if (cached?.value === value) cached = undefined;
  });
  return value;
}

async function loadStatusPage(now: number): Promise<StatusPageData> {
  const redis = requireRedis();
  const days = lastDays(now, HISTORY_DAYS);
  const [latest, dayHashes, eventValues, pausedModules, botMetrics] = await Promise.all([
    readLatest(),
    Promise.all(days.map((day) => redis.command(['HGETALL', dayKeyFor(day)]).catch(() => null))),
    redis.zrange<unknown[]>(EVENTS, now - EVENT_RETENTION_MS, now + 300_000, {
      byScore: true,
      reverse: true,
      limit: 50,
    }),
    readPausedModules(),
    // The 24-hour bot chart (#95) is extra: an unreadable history leaves it out instead of failing the board.
    readBotMetrics(now).catch(() => null),
  ]);
  const counts = new Map<string, Map<string, DayCounts>>();
  dayHashes.forEach((hash, index) => {
    for (const [field, raw] of hashEntries(hash)) {
      const [id, value] = field.split('|');
      const amount = Number(raw);
      if (!id || !(STATES as readonly string[]).includes(value) || !Number.isSafeInteger(amount) || amount < 0)
        continue;
      const perDay = counts.get(id) ?? new Map<string, DayCounts>();
      const entry = perDay.get(days[index]) ?? {};
      entry[value as ComponentState] = (entry[value as ComponentState] ?? 0) + amount;
      perDay.set(days[index], entry);
      counts.set(id, perDay);
    }
  });
  const components = (latest?.components ?? []).map((component) => {
    const bars = days.map((day) => {
      const recorded = counts.get(component.id)?.get(day);
      // Only the game restarts daily; the bot, Redis and the dashboard are counted minute for minute.
      const counted = component.group === 'game' && recorded ? withoutRestart(recorded) : recorded;
      return dayBar(day, counted && withoutBlips(counted));
    });
    return { ...component, days: bars, uptime30: uptimeOver(bars, 30), uptime90: uptimeOver(bars, HISTORY_DAYS) };
  });
  const events = eventValues.flatMap((value) => {
    const parsed = eventSchema.safeParse(value);
    return parsed.success ? [parsed.data] : [];
  });
  return {
    ok: true,
    checkedAt: latest?.checkedAt ?? null,
    stale: !latest || now - latest.checkedAt > STALE_AFTER_MS,
    overall: latest ? overallState(latest.components.map((component) => component.state)) : 'unknown',
    components,
    events: confirmedEvents(events),
    historyDays: HISTORY_DAYS,
    pausedModules,
    botMetrics,
  };
}

/** Paused bot modules for the public board: name and time only, never who paused them. Unreadable means none. */
async function readPausedModules(): Promise<PausedBotModule[]> {
  const switches = await readBotSwitches().catch(() => null);
  if (!switches) return [];
  return BOT_MODULES.filter((module) => switches.paused.includes(module.id)).map((module) => ({
    id: module.id,
    name: module.label,
    pausedAt: modulePausedAt(switches, module.id),
  }));
}

let outageCache: { until: number; value: Promise<OutageState> } | undefined;
/** Short enough that the banner clears soon after the Console is back; long enough that busy pages cost little. */
const OUTAGE_CACHE_MS = 10_000;

/**
 * The site-wide outage banner's state (#177): the worker's latest board plus this process's Console breaker. A Redis
 * failure is not an outage: the breaker alone decides then. Cached in-process for ten seconds.
 */
export async function readOutageState(now = Date.now()): Promise<OutageState> {
  if (outageCache && outageCache.until > now) return outageCache.value;
  const value = loadOutageState(now);
  outageCache = { until: now + OUTAGE_CACHE_MS, value };
  return value;
}

async function loadOutageState(now: number): Promise<OutageState> {
  const health = providerHealth('console', now);
  const breaker = {
    open: health.breakerOpen || health.consecutiveFailures >= BREAKER_OPEN_AFTER_FAILURES,
    since: health.outageSince,
  };
  let board: Latest | null = null;
  let events: StatusEvent[] = [];
  try {
    const redis = requireRedis();
    [board, events] = await Promise.all([
      readLatest(),
      redis
        .zrange<unknown[]>(EVENTS, now - EVENT_RETENTION_MS, now + 300_000, { byScore: true, reverse: true, limit: 50 })
        .then((values) =>
          values.flatMap((value) => {
            const parsed = eventSchema.safeParse(value);
            return parsed.success ? [parsed.data] : [];
          }),
        ),
    ]);
  } catch {
    board = null;
    events = [];
  }
  /** When a component last moved into the state the board shows now; null if that change is older than we keep. */
  const changedAt = (id: string) => {
    const current = board?.components.find((component) => component.id === id)?.state;
    return events.find((event) => event.id === id && event.to === current)?.at ?? null;
  };
  return outageFrom({
    board,
    consoleChangedAt: changedAt('console-api'),
    gameChangedAt: changedAt('game-server'),
    breaker,
    now,
  });
}

export function resetOutageCacheForTests(): void {
  outageCache = undefined;
}
