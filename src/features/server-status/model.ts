/**
 * Our own service status board (replaces the HetrixTools report). Everything here is plain data and pure functions,
 * shared by the status-checks worker, the status API and the page.
 *
 * States:
 * - operational: answered and looks right
 * - degraded: answering, but something is starting, slow or partly missing
 * - down: did not answer or reported a failure
 * - unknown: we have no reading (never checked in, Console could not be asked)
 * - off: not set up on this server, so it is left out of uptime and the overall state
 */

import { easternDay } from '../../lib/time/eastern';
import type { BotMetricsView } from './bot-metrics';
export type ComponentState = 'operational' | 'degraded' | 'down' | 'unknown' | 'off';
export type ComponentGroup = 'game' | 'arrakis';

export type ComponentPart = { name: string; state: ComponentState; note?: string };

export type ComponentReading = {
  id: string;
  group: ComponentGroup;
  /** English name; the page translates it. */
  name: string;
  state: ComponentState;
  /** English sentence from a fixed list (see DETAILS); the page translates it. */
  detail: string;
  latencyMs?: number | null;
  /** Untranslated extra text from the source, such as a container's "Up 3 hours". */
  note?: string | null;
  parts?: ComponentPart[];
};

export type DayState = 'operational' | 'degraded' | 'down' | 'none';
export type DayCounts = Partial<Record<ComponentState, number>>;
export type DayBar = {
  day: string;
  state: DayState;
  uptime: number | null;
  /** Minutes checked, down and degraded that day. */
  checked: number;
  down: number;
  degraded: number;
};

export type StatusComponentView = ComponentReading & {
  days: DayBar[];
  uptime30: number | null;
  uptime90: number | null;
};

export type StatusEvent = {
  at: number;
  id: string;
  name: string;
  from: ComponentState;
  to: ComponentState;
  detail: string;
};

/** A bot module staff paused on the Discord bot page, so members know why it is quiet. English name; translated. */
export type PausedBotModule = { id: string; name: string; pausedAt: number | null };

export type StatusPageData = {
  ok: true;
  checkedAt: number | null;
  /** True when the last check is older than a few minutes, so the board is not live. */
  stale: boolean;
  overall: ComponentState;
  components: StatusComponentView[];
  events: StatusEvent[];
  historyDays: number;
  /** Bot modules paused right now; gone as soon as a module is resumed. */
  pausedModules: PausedBotModule[];
  /** The bot's commands, errors, gateway ping and memory over the last 24 hours (#95); null without check-ins. */
  botMetrics?: BotMetricsView | null;
};

/** Every detail sentence a check can produce, so the page can translate them. */
export const DETAILS = {
  consoleAnswered: 'The Console API answered.',
  consoleRefused: 'The Console API refused the dashboard’s key.',
  consoleUnreachable: 'The Console API did not answer.',
  consoleMissing: 'The Console API is not set up on this dashboard.',
  unknownNoConsole: 'Unknown while the Console API is not answering.',
  gameReady: 'All game servers are ready.',
  gameWarming: 'Game servers are starting or warming up.',
  gameIssue: 'The Console reports a problem with the game server.',
  gameStopped: 'The game server is stopped.',
  gameUnknown: 'The Console did not report a game server state.',
  mapsReady: 'Every map server is ready.',
  mapsSome: 'Some map servers are not ready.',
  mapsNone: 'No map server is ready.',
  mapsEmpty: 'The Console listed no map servers.',
  serviceRunning: 'Running and accepting connections.',
  serviceNoListener: 'Running, but not accepting connections.',
  serviceStopped: 'Stopped or missing.',
  serviceUnhealthy: 'The container reports it is unhealthy.',
  serviceNotListed: 'The Console did not list this service.',
  flsOk: 'The Funcom server list sees this server.',
  flsWaiting: 'Waiting for the Funcom server list to see this server.',
  liveFresh: 'Live positions are updating.',
  liveStale: 'Live positions stopped updating.',
  liveNoSource: 'No map is sending live positions.',
  liveUnsupported: 'This Console has no live map feed.',
  liveRefused: 'The Console API key cannot read live map data.',
  liveUnavailable: 'The live map feed did not answer.',
  dashboardUp: 'Serving pages and running checks.',
  redisUp: 'Answering.',
  redisDown: 'Not answering.',
  redisMemoryHigh: 'Memory use passed 80% of its limit.',
  dashboardErrors: 'More requests than usual are failing.',
  redisMissing: 'Redis is not set up.',
  botUp: 'Connected to Discord.',
  botNotReady: 'Running, but not connected to Discord.',
  botSilent: 'No check-in from the bot for a few minutes.',
  botNever: 'The bot has not checked in yet. It needs DASHBOARD_URL and DASHBOARD_API_TOKEN.',
  botApiOff: 'Set BOT_API_TOKEN on the dashboard to see the bot here.',
  botUnknown: 'Unknown while the bot is not checking in.',
  botDatabaseUp: 'The bot’s database is answering.',
  botDatabaseDown: 'The bot’s database is not answering.',
  bridgeUp: 'Relaying game chat.',
  bridgeDown: 'Not connected to the game’s RabbitMQ.',
  musicUp: 'Connected to the music server.',
  musicDown: 'No music server is available.',
  notSetUp: 'Not set up on this server.',
} as const;

/** English component names, so the page can translate them. */
export const COMPONENT_NAMES = [
  'Game server',
  'Map servers',
  'Game database',
  'RabbitMQ',
  'Game chat router',
  'Director',
  'Server gateway',
  'Funcom server list',
  'Console API',
  'Live map feed',
  'Dashboard',
  'Redis',
  'Discord bot',
  'Bot database',
  'Discord chat bridge',
  'Music player',
] as const;

const RANK: Record<ComponentState, number> = { off: -1, operational: 0, unknown: 1, degraded: 2, down: 3 };

/** The worst state among the components that are set up. */
export function overallState(states: ComponentState[]): ComponentState {
  let worst: ComponentState = 'operational';
  let any = false;
  for (const state of states) {
    if (state === 'off') continue;
    any = true;
    if (RANK[state] > RANK[worst]) worst = state;
  }
  return any ? worst : 'unknown';
}

/** Docker's `Up 3 hours (healthy)`, `stopped`, `missing`. */
export function classifyContainer(status: string | null | undefined): ComponentState {
  if (!status) return 'unknown';
  const text = status.trim().toLowerCase();
  if (/^up\b/.test(text)) {
    if (text.includes('(unhealthy)')) return 'degraded';
    if (text.includes('health: starting')) return 'degraded';
    return 'operational';
  }
  if (text === 'stopped' || text === 'missing' || /^exited\b/.test(text) || /^dead\b/.test(text)) return 'down';
  if (/^restarting\b/.test(text) || /^created\b/.test(text) || /^paused\b/.test(text)) return 'degraded';
  return 'unknown';
}

/** The Console's per-map state column: READY, WARMING, ERROR, NOT RUNNING... */
export function classifyMap(state: string | null | undefined): ComponentState {
  const text = String(state ?? '')
    .trim()
    .toUpperCase();
  if (!text) return 'unknown';
  if (text.startsWith('READY') || text === 'RUNNING' || text === 'HEALTHY') return 'operational';
  if (text.startsWith('WARMING') || text.startsWith('STARTING') || text.startsWith('STOPPING')) return 'degraded';
  if (text.startsWith('ERROR') || text.startsWith('NOT') || text.startsWith('STOPPED') || text.startsWith('FAIL'))
    return 'down';
  return 'degraded';
}

/** The Console's overall line: READY, WARMING, ISSUE, STOPPED. */
export function classifyOverall(value: string | null | undefined): { state: ComponentState; detail: string } {
  const text = String(value ?? '')
    .trim()
    .toUpperCase();
  if (text === 'READY' || text === 'HEALTHY' || text === 'RUNNING')
    return { state: 'operational', detail: DETAILS.gameReady };
  if (text === 'WARMING' || text === 'STARTING') return { state: 'degraded', detail: DETAILS.gameWarming };
  if (text === 'ISSUE' || text === 'DEGRADED' || text === 'PARTIAL')
    return { state: 'degraded', detail: DETAILS.gameIssue };
  if (text === 'STOPPED' || text === 'DOWN') return { state: 'down', detail: DETAILS.gameStopped };
  return { state: 'unknown', detail: DETAILS.gameUnknown };
}

/** New York calendar day, `2026-12-08`. */
export function dayKey(at: number): string {
  return easternDay(at);
}

/** The last `count` New York days ending today, oldest first. */
export function lastDays(now: number, count: number): string[] {
  const today = Date.parse(`${easternDay(now)}T12:00:00Z`);
  return Array.from({ length: count }, (_, index) => dayKey(today - (count - 1 - index) * 86_400_000));
}

/**
 * Minutes a game service may be down or starting each day for the daily restart before it counts against the day.
 * The restart takes a few minutes and everything behind it comes back a little later.
 */
export const RESTART_ALLOWANCE_MINUTES = 15;

/**
 * A day's counts without the daily restart. Applied when the board is drawn, so days already recorded change too.
 * Down minutes use the allowance first; what is left covers degraded minutes.
 */
export function withoutRestart(counts: DayCounts | undefined, allowance = RESTART_ALLOWANCE_MINUTES): DayCounts {
  const down = counts?.down ?? 0;
  const degraded = counts?.degraded ?? 0;
  const forgivenDown = Math.min(down, allowance);
  const forgivenDegraded = Math.min(degraded, allowance - forgivenDown);
  return {
    ...counts,
    operational: (counts?.operational ?? 0) + forgivenDown + forgivenDegraded,
    down: down - forgivenDown,
    degraded: degraded - forgivenDegraded,
  };
}

/** An outage this short is often one slow check, so it is not counted until it lasts longer. */
export const UNCONFIRMED_MINUTES = 5;

/**
 * A day's counts without unconfirmed blips: a day with five minutes or fewer of downtime (or of degraded time) counts
 * them as up. Only daily totals are stored, so several short blips that add up to more do count.
 */
export function withoutBlips(counts: DayCounts | undefined): DayCounts {
  const down = counts?.down ?? 0;
  const degraded = counts?.degraded ?? 0;
  const forgivenDown = down <= UNCONFIRMED_MINUTES ? down : 0;
  const forgivenDegraded = degraded <= UNCONFIRMED_MINUTES ? degraded : 0;
  return {
    ...counts,
    operational: (counts?.operational ?? 0) + forgivenDown + forgivenDegraded,
    down: down - forgivenDown,
    degraded: degraded - forgivenDegraded,
  };
}

/** The change list without blips: a fault that cleared within five minutes is left out, both ways. Newest first. */
export function confirmedEvents(events: StatusEvent[]): StatusEvent[] {
  const dropped = new Set<StatusEvent>();
  const recovery = new Map<string, StatusEvent>();
  for (const event of events) {
    if (event.to === 'operational') recovery.set(event.id, event);
    else if (event.from === 'operational') {
      const ended = recovery.get(event.id);
      if (ended && ended.at - event.at <= UNCONFIRMED_MINUTES * 60_000) dropped.add(event).add(ended);
      recovery.delete(event.id);
    }
  }
  return events.filter((event) => !dropped.has(event));
}

/**
 * One day of one-minute checks as a bar. Degraded minutes count as up (the service answered); "off" and "unknown"
 * minutes count as no data. A day turns red after five minutes down, amber after any down minute or five degraded.
 */
export function dayBar(day: string, counts: DayCounts | undefined): DayBar {
  const operational = counts?.operational ?? 0;
  const degraded = counts?.degraded ?? 0;
  const down = counts?.down ?? 0;
  const total = operational + degraded + down;
  if (!total) return { day, state: 'none', uptime: null, checked: 0, down: 0, degraded: 0 };
  const state: DayState = down >= 5 ? 'down' : down > 0 || degraded >= 5 ? 'degraded' : 'operational';
  return { day, state, uptime: (operational + degraded) / total, checked: total, down, degraded };
}

/** Uptime over the newest `count` days, weighted by minutes checked. */
export function uptimeOver(bars: DayBar[], count: number): number | null {
  let checked = 0;
  let down = 0;
  for (const bar of bars.slice(-count)) {
    checked += bar.checked;
    down += bar.down;
  }
  return checked ? (checked - down) / checked : null;
}
