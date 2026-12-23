import '../../../lib/assert-server';
import { getServerEnv } from '../../../config/env';
import { getRedisClient } from '../../../lib/redis/client';
import { DuneConsoleApiError, getDuneClient } from '../../../server/integrations/dune';
import { projectServerStatus, type HealthObservation } from '../../monitoring/incidents';
import {
  DETAILS,
  classifyContainer,
  classifyMap,
  classifyOverall,
  overallState,
  type ComponentPart,
  type ComponentReading,
  type ComponentState,
} from '../model';
import { readBotHeartbeat, type BotHeartbeat } from './bot-heartbeat';
import { checkRedisMemory } from './redis-memory';
import { checkRequestErrors } from './error-rate';

const record = (value: unknown): Record<string, unknown> =>
  value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
const text = (value: unknown, max = 80): string | null =>
  typeof value === 'string' && value.trim() ? value.trim().slice(0, max) : null;
const rows = (value: unknown): Record<string, unknown>[] =>
  Array.isArray(value) ? value.slice(0, 64).map(record) : [];

/** One timed read; `value` is set when `ok`, `error` when not. */
type Timed<T> = { ok: boolean; value?: T; error?: unknown; ms: number };
async function timed<T>(run: () => Promise<T>): Promise<Timed<T>> {
  const started = performance.now();
  try {
    const value = await run();
    return { ok: true, value, ms: Math.round(performance.now() - started) };
  } catch (error) {
    return { ok: false, error, ms: Math.round(performance.now() - started) };
  }
}

function refused(error: unknown) {
  return error instanceof DuneConsoleApiError && (error.status === 401 || error.status === 403);
}

/**
 * One game service from the Console's status: its containers must be up and its listeners accepting connections.
 * Names are the Console's own (`dune-postgres`, `Postgres localhost`).
 */
function service(
  id: string,
  name: string,
  containers: Map<string, string>,
  listeners: Map<string, string>,
  containerNames: string[],
  listenerNames: string[],
): ComponentReading {
  const parts: ComponentPart[] = [];
  for (const container of containerNames) {
    const status = containers.get(container);
    if (status !== undefined)
      parts.push({ name: container, state: classifyContainer(status), note: status.slice(0, 60) });
  }
  const containerState = parts.length ? overallState(parts.map((part) => part.state)) : null;
  const listening = listenerNames
    .map((listener) => listeners.get(listener))
    .filter((value): value is string => value !== undefined);
  for (const listener of listenerNames) {
    const status = listeners.get(listener);
    if (status !== undefined)
      parts.push({
        name: listener,
        state: status.toUpperCase() === 'OK' ? 'operational' : 'down',
        note: status.slice(0, 20),
      });
  }
  if (containerState === null && !listening.length)
    return { id, group: 'game', name, state: 'unknown', detail: DETAILS.serviceNotListed };
  if (containerState === 'down')
    return { id, group: 'game', name, state: 'down', detail: DETAILS.serviceStopped, parts };
  const listenersOk = listening.every((value) => value.toUpperCase() === 'OK');
  if (!listenersOk) return { id, group: 'game', name, state: 'down', detail: DETAILS.serviceNoListener, parts };
  if (containerState === 'degraded')
    return { id, group: 'game', name, state: 'degraded', detail: DETAILS.serviceUnhealthy, parts };
  return {
    id,
    group: 'game',
    name,
    state: 'operational',
    detail: DETAILS.serviceRunning,
    note: containers.get(containerNames[0])?.slice(0, 60) ?? null,
    parts,
  };
}

/** The longest the status check waits for the Console's status before it counts the Console as unreachable. */
export const CONSOLE_STATUS_TIMEOUT_MS = 20_000;

/** Everything the Console's `/api/server/status` tells us, as status-board components. */
export function gameComponents(response: unknown): ComponentReading[] {
  const data = record(record(response).data);
  const summary = record(data.summary);
  const overall = classifyOverall(text(summary.overall, 40));
  const containers = new Map(
    rows(data.containers).flatMap((row) => {
      const name = text(row.name);
      const status = text(row.status);
      return name && status ? [[name, status] as const] : [];
    }),
  );
  const listeners = new Map(
    rows(data.listeners).flatMap((row) => {
      const name = text(row.name);
      const status = text(row.status, 20);
      return name && status ? [[name, status] as const] : [];
    }),
  );
  const maps: ComponentPart[] = rows(data.gameServers).flatMap((row) => {
    const map = text(row.map, 100);
    if (!map) return [];
    const state = text(row.status, 40);
    const uptime = text(row.uptime, 40);
    return [{ name: map, state: classifyMap(state), note: [state, uptime].filter(Boolean).join(' · ') || undefined }];
  });
  const readyMaps = maps.filter((part) => part.state === 'operational').length;
  const mapState: ComponentState = !maps.length
    ? 'unknown'
    : readyMaps === maps.length
      ? 'operational'
      : readyMaps === 0 && maps.every((part) => part.state === 'down')
        ? 'down'
        : 'degraded';
  const fls = record(data.fls);
  const flsValues = [
    fls.directorHeartbeat,
    fls.populationDeclaration,
    fls.maxCapacityDeclaration,
    fls.gatewayDbMonitoring,
  ]
    .map((value) => text(value, 20))
    .filter((value): value is string => Boolean(value));
  const flsState: ComponentState = !flsValues.length
    ? 'unknown'
    : flsValues.every((value) => value.toUpperCase() === 'OK')
      ? 'operational'
      : 'degraded';
  return [
    {
      id: 'game-server',
      group: 'game',
      name: 'Game server',
      state: overall.state,
      detail: overall.detail,
      note: text(summary.title, 80),
    },
    {
      id: 'maps',
      group: 'game',
      name: 'Map servers',
      state: mapState,
      detail: !maps.length
        ? DETAILS.mapsEmpty
        : mapState === 'operational'
          ? DETAILS.mapsReady
          : readyMaps === 0
            ? DETAILS.mapsNone
            : DETAILS.mapsSome,
      note: maps.length ? `${readyMaps}/${maps.length}` : null,
      parts: maps.slice(0, 40),
    },
    service('database', 'Game database', containers, listeners, ['dune-postgres'], ['Postgres localhost']),
    service(
      'rabbitmq',
      'RabbitMQ',
      containers,
      listeners,
      ['dune-rmq-game', 'dune-rmq-admin'],
      ['RabbitMQ game', 'RabbitMQ admin'],
    ),
    service('text-router', 'Game chat router', containers, listeners, ['dune-text-router'], ['TextRouter']),
    service('director', 'Director', containers, listeners, ['dune-director'], ['Director']),
    service('gateway', 'Server gateway', containers, listeners, ['dune-server-gateway'], []),
    {
      id: 'funcom',
      group: 'game',
      name: 'Funcom server list',
      state: flsState,
      detail:
        flsState === 'operational' ? DETAILS.flsOk : flsState === 'degraded' ? DETAILS.flsWaiting : DETAILS.gameUnknown,
    },
  ];
}

/** Game components that cannot be read while the Console does not answer. */
function unknownGameComponents(): ComponentReading[] {
  return gameComponents({}).map((component) => ({
    id: component.id,
    group: component.group,
    name: component.name,
    state: 'unknown',
    detail: DETAILS.unknownNoConsole,
  }));
}

/** Realtime snapshot `t` may be seconds or milliseconds. */
function snapshotTime(value: unknown): number | null {
  const number = typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : null;
  if (number === null) return null;
  return number < 1e12 ? number * 1000 : number;
}

export function liveMapComponent(result: Timed<unknown>, now: number): ComponentReading {
  const base = { id: 'live-map', group: 'arrakis' as const, name: 'Live map feed' };
  if (!result.ok) {
    const status = result.error instanceof DuneConsoleApiError ? result.error.status : 0;
    if (status === 404) return { ...base, state: 'off', detail: DETAILS.liveUnsupported };
    if (status === 401 || status === 403) return { ...base, state: 'degraded', detail: DETAILS.liveRefused };
    return { ...base, state: 'down', detail: DETAILS.liveUnavailable };
  }
  const snapshot = record(result.value);
  const sources = rows(snapshot.sources);
  const ready = sources.filter((source) => source.ready === true).length;
  const at = snapshotTime(snapshot.t);
  if (!ready) return { ...base, state: 'degraded', detail: DETAILS.liveNoSource, latencyMs: result.ms };
  if (at !== null && now - at > 120_000)
    return { ...base, state: 'degraded', detail: DETAILS.liveStale, latencyMs: result.ms };
  return {
    ...base,
    state: 'operational',
    detail: DETAILS.liveFresh,
    latencyMs: result.ms,
    note: `${ready}/${sources.length}`,
  };
}

/** The bot's own check-in, `POST /api/v1/bot/heartbeat` every minute. */
export function botComponents(heartbeat: BotHeartbeat | null, apiEnabled: boolean, now: number): ComponentReading[] {
  const bot = { id: 'bot', group: 'arrakis' as const, name: 'Discord bot' };
  const ids = [
    ['bot-database', 'Bot database'],
    ['chat-bridge', 'Discord chat bridge'],
    ['music', 'Music player'],
  ] as const;
  const unknown = (detail: string) =>
    ids.map(([id, name]) => ({ id, group: 'arrakis' as const, name, state: 'unknown' as const, detail }));
  if (!apiEnabled) return [{ ...bot, state: 'unknown', detail: DETAILS.botApiOff }, ...unknown(DETAILS.botUnknown)];
  if (!heartbeat) return [{ ...bot, state: 'unknown', detail: DETAILS.botNever }, ...unknown(DETAILS.botUnknown)];
  const staleAfter = Math.max(180_000, heartbeat.intervalSeconds * 3_000 + 30_000);
  if (now - heartbeat.receivedAt > staleAfter)
    return [
      { ...bot, state: 'down', detail: DETAILS.botSilent, note: heartbeat.version },
      ...unknown(DETAILS.botUnknown),
    ];
  const parts = (configured: boolean, healthy: boolean | null, up: string, down: string) =>
    !configured
      ? { state: 'off' as const, detail: DETAILS.notSetUp }
      : healthy
        ? { state: 'operational' as const, detail: up }
        : { state: 'down' as const, detail: down };
  return [
    {
      ...bot,
      state: heartbeat.gateway.ready ? 'operational' : 'degraded',
      detail: heartbeat.gateway.ready ? DETAILS.botUp : DETAILS.botNotReady,
      latencyMs: heartbeat.gateway.pingMs,
      note: `v${heartbeat.version}`,
    },
    {
      id: 'bot-database',
      group: 'arrakis',
      name: 'Bot database',
      ...parts(
        heartbeat.database.configured,
        heartbeat.database.healthy,
        DETAILS.botDatabaseUp,
        DETAILS.botDatabaseDown,
      ),
    },
    {
      id: 'chat-bridge',
      group: 'arrakis',
      name: 'Discord chat bridge',
      ...parts(heartbeat.chatBridge.configured, heartbeat.chatBridge.connected, DETAILS.bridgeUp, DETAILS.bridgeDown),
    },
    {
      id: 'music',
      group: 'arrakis',
      name: 'Music player',
      ...parts(heartbeat.music.configured, heartbeat.music.connected, DETAILS.musicUp, DETAILS.musicDown),
    },
  ];
}

export type StatusCheckResult = { components: ComponentReading[]; observation: HealthObservation };

/**
 * One pass over everything we can check ourselves. Two Console reads (status and the realtime feed), one Redis PING
 * (plus `INFO memory` on every node for the memory alert, #158) and the bot's last check-in; each with a short
 * timeout, so one slow service cannot stall the others.
 */
export async function runStatusChecks(now = Date.now()): Promise<StatusCheckResult> {
  const env = getServerEnv();
  const consoleConfigured = Boolean(env.DUNE_API_URL && env.DUNE_API_KEY);
  // Some Console reads normally take 5-6 seconds, so the check waits as long as the Console client does (20 s by
  // default) before it calls the Console unreachable.
  const timeoutMs = Math.min(env.DUNE_API_TIMEOUT_MS ?? CONSOLE_STATUS_TIMEOUT_MS, CONSOLE_STATUS_TIMEOUT_MS);
  const redis = getRedisClient();
  const [status, realtime, ping, heartbeat] = await Promise.all([
    consoleConfigured
      ? timed(() => getDuneClient().request('GET', '/api/server/status?raw=0', { timeoutMs, retryRead: false }))
      : null,
    consoleConfigured
      ? timed(() => getDuneClient().request('GET', '/api/realtime/objects', { timeoutMs: 5_000, retryRead: false }))
      : null,
    redis ? timed(() => redis.command(['PING'])) : null,
    readBotHeartbeat().catch(() => null),
  ]);

  const consoleComponent: ComponentReading = !status
    ? { id: 'console-api', group: 'game', name: 'Console API', state: 'off', detail: DETAILS.consoleMissing }
    : status.ok
      ? {
          id: 'console-api',
          group: 'game',
          name: 'Console API',
          // An answer is an answer: a slow but successful reply is operational, and its time is shown beside it.
          state: 'operational',
          detail: DETAILS.consoleAnswered,
          latencyMs: status.ms,
        }
      : {
          id: 'console-api',
          group: 'game',
          name: 'Console API',
          state: refused(status.error) ? 'degraded' : 'down',
          detail: refused(status.error) ? DETAILS.consoleRefused : DETAILS.consoleUnreachable,
        };
  const game = status?.ok ? gameComponents(status.value) : unknownGameComponents();
  const live: ComponentReading = realtime
    ? liveMapComponent(realtime, now)
    : { id: 'live-map', group: 'arrakis', name: 'Live map feed', state: 'off', detail: DETAILS.notSetUp };
  // Memory alert (#158): only once Redis answered. A failed memory read leaves the card as the PING says; it must not
  // turn an answering Redis into an outage.
  const memory = ping?.ok ? await timed(() => checkRedisMemory(now)) : null;
  const memoryCheck = memory?.ok ? memory.value : null;
  const memoryNote = memoryCheck?.reading.percent != null ? `RAM ${memoryCheck.reading.percent}%` : null;
  const redisComponent: ComponentReading = !ping
    ? { id: 'redis', group: 'arrakis', name: 'Redis', state: 'off', detail: DETAILS.redisMissing }
    : ping.ok
      ? {
          id: 'redis',
          group: 'arrakis',
          name: 'Redis',
          state: memoryCheck?.alert.alerting ? 'degraded' : 'operational',
          detail: memoryCheck?.alert.alerting ? DETAILS.redisMemoryHigh : DETAILS.redisUp,
          latencyMs: ping.ms,
          note: memoryNote,
        }
      : { id: 'redis', group: 'arrakis', name: 'Redis', state: 'down', detail: DETAILS.redisDown };
  const failingRequests = await checkRequestErrors(now).catch(() => false);
  const dashboard: ComponentReading = {
    id: 'dashboard',
    group: 'arrakis',
    name: 'Dashboard',
    state: failingRequests ? 'degraded' : 'operational',
    detail: failingRequests ? DETAILS.dashboardErrors : DETAILS.dashboardUp,
    note: process.env.NEXT_PUBLIC_APP_VERSION ? `v${process.env.NEXT_PUBLIC_APP_VERSION}` : null,
  };
  const observation: HealthObservation = (status?.ok ? projectServerStatus(status.value, now) : null) ?? {
    at: now,
    state: 'unavailable',
    services: [],
  };
  return {
    components: [
      game[0],
      game[1],
      consoleComponent,
      ...game.slice(2),
      dashboard,
      redisComponent,
      ...botComponents(heartbeat, Boolean(env.BOT_API_TOKEN), now),
      live,
    ],
    observation,
  };
}
