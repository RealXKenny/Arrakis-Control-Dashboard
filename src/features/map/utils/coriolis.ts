export function normalizeCoriolisCycleAt(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp) ? new Date(timestamp).toISOString() : null;
}

export function formatCoriolisCountdown(value: string | null, now: number) {
  if (!value) return 'Not reported';
  const remaining = Date.parse(value) - now;
  if (!Number.isFinite(remaining)) return 'Not reported';
  if (remaining <= 0) return 'Cycle updating…';

  const seconds = Math.ceil(remaining / 1000);
  const days = Math.floor(seconds / 86_400);
  const hours = Math.floor((seconds % 86_400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const finalSeconds = seconds % 60;
  const clock = [hours, minutes, finalSeconds].map((part) => String(part).padStart(2, '0')).join(':');
  return `${days}d ${clock}`;
}

/*
 * Coriolis storm stages, worked back from the Deep Desert wipe (the Console's cycle boundary) with the game's own
 * default lengths from SandStormConfig in UserGame.ini: a 6-hour Communinet warning, about 9 hours of build-up
 * (stage 1, 32,400 s), then the peak (stage 2, 59 min, plus stages 3 and 4, one minute each) ending in the wipe.
 * The bot's storm panel uses the same numbers (src/modules/world/storms/stormTimeline.ts there).
 */
const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const WARNING_MS = 6 * HOUR;
const BUILD_UP_MS = 9 * HOUR;
const PEAK_MS = 61 * MINUTE;
export const CORIOLIS_POST_STORM_MS = 6 * HOUR;
const CYCLE_MS = 7 * 24 * HOUR;
/** Official North America reset, Tuesday 10:00 UTC, used when the Console reports no cycle. */
const FALLBACK = { day: 2, hour: 10, minute: 0 } as const;

export type CoriolisStage = 'calm' | 'warning' | 'buildUp' | 'peak' | 'postStorm';

export interface CoriolisTimeline {
  warningAt: number;
  buildUpAt: number;
  peakAt: number;
  wipeAt: number;
  lastWipeAt: number | null;
  /** `console` when the server reported the boundary, `schedule` for the weekly fallback. */
  source: 'console' | 'schedule';
}

/** The first Tuesday 10:00 UTC reset that has not passed at `now`. */
export function nextScheduledCoriolisWipe(now: number): number {
  const date = new Date(now);
  const today = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), FALLBACK.hour, FALLBACK.minute);
  let wipe = today + ((FALLBACK.day - date.getUTCDay() + 7) % 7) * 24 * HOUR;
  if (wipe <= now) wipe += CYCLE_MS;
  return wipe;
}

/**
 * The server reboots daily at 4:00 AM Eastern; the Tuesday reboot wipes the Deep Desert a second time each week
 * (Kenny, 2026-12-12).
 */
const REBOOT_WIPE = { timeZone: 'America/New_York', weekday: 2, hour: 4 } as const;

const easternClock = new Intl.DateTimeFormat('en-US', {
  timeZone: REBOOT_WIPE.timeZone,
  hourCycle: 'h23',
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  hour: 'numeric',
  minute: 'numeric',
  second: 'numeric',
});

/** Milliseconds the reboot's time zone is ahead of UTC at `at` (negative in the Americas). */
function easternOffset(at: number): number {
  const part = Object.fromEntries(easternClock.formatToParts(at).map(({ type, value }) => [type, Number(value)]));
  const wall = Date.UTC(part.year, part.month - 1, part.day, part.hour, part.minute, part.second);
  return wall - Math.floor(at / 1000) * 1000;
}

/** The first 4:00 AM Eastern reboot after `now` (on `weekday` only, when given), daylight saving included. */
function nextEasternReboot(now: number, weekday?: number): number {
  const local = new Date(now + easternOffset(now));
  for (let day = 0; day < 9; day += 1) {
    const wall = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate() + day, REBOOT_WIPE.hour);
    if (weekday !== undefined && new Date(wall).getUTCDay() !== weekday) continue;
    const at = wall - easternOffset(wall - easternOffset(wall));
    if (at > now) return at;
  }
  return now + (weekday === undefined ? 24 * HOUR : CYCLE_MS);
}

/** The first Tuesday 4:00 AM Eastern reboot wipe that has not passed at `now`, daylight saving included. */
export function nextRebootWipe(now: number): number {
  return nextEasternReboot(now, REBOOT_WIPE.weekday);
}

/** The first daily 4:00 AM Eastern server reboot that has not passed at `now`, daylight saving included. */
export function nextDailyReboot(now: number): number {
  return nextEasternReboot(now);
}

/** Whether the reboot at `at` is the Tuesday one that also wipes the Deep Desert. */
export function isRebootWipe(at: number): boolean {
  return nextRebootWipe(at - 1) === at;
}

/** The storm to show at `now`: the Console's boundary while it is ahead, otherwise the weekly schedule. */
export function coriolisTimeline(cycleAt: string | null, now: number): CoriolisTimeline {
  const reported = cycleAt ? Date.parse(cycleAt) : NaN;
  const fromConsole = Number.isFinite(reported) && reported > now;
  const wipeAt = fromConsole ? reported : nextScheduledCoriolisWipe(now);
  const previous = wipeAt - CYCLE_MS;
  return {
    warningAt: wipeAt - PEAK_MS - BUILD_UP_MS - WARNING_MS,
    buildUpAt: wipeAt - PEAK_MS - BUILD_UP_MS,
    peakAt: wipeAt - PEAK_MS,
    wipeAt,
    lastWipeAt: previous <= now && now < previous + CORIOLIS_POST_STORM_MS ? previous : null,
    source: fromConsole ? 'console' : 'schedule',
  };
}

export function coriolisStage(timeline: CoriolisTimeline, now: number): CoriolisStage {
  if (timeline.lastWipeAt !== null && now < timeline.lastWipeAt + CORIOLIS_POST_STORM_MS && now < timeline.warningAt) {
    return 'postStorm';
  }
  if (now >= timeline.peakAt) return 'peak';
  if (now >= timeline.buildUpAt) return 'buildUp';
  if (now >= timeline.warningAt) return 'warning';
  return 'calm';
}

/** What each stage is called on the map and portal. */
export const CORIOLIS_STAGE_LABEL: Record<CoriolisStage, string> = {
  calm: 'Next storm approaching',
  warning: 'Storm warning: leave the Deep Desert',
  buildUp: 'Storm building up',
  peak: 'Storm peak: wipe incoming',
  postStorm: 'Deep Desert reset: new layout',
};

export type CoriolisStepId = 'warning' | 'buildUp' | 'peak' | 'postStorm';

export interface CoriolisStep {
  id: CoriolisStepId;
  /** When the step starts (epoch ms). For `postStorm` this is the wipe itself. */
  at: number;
  /** When the step ends (epoch ms). */
  until: number;
  /** Share of the step already behind `now`, 0 to 1. */
  progress: number;
}

function stepsFor(wipeAt: number, now: number): CoriolisStep[] {
  const peakAt = wipeAt - PEAK_MS;
  const buildUpAt = peakAt - BUILD_UP_MS;
  const warningAt = buildUpAt - WARNING_MS;
  const spans: Array<[CoriolisStepId, number, number]> = [
    ['warning', warningAt, buildUpAt],
    ['buildUp', buildUpAt, peakAt],
    ['peak', peakAt, wipeAt],
    ['postStorm', wipeAt, wipeAt + CORIOLIS_POST_STORM_MS],
  ];
  return spans.map(([id, at, until]) => ({
    id,
    at,
    until,
    progress: Math.min(1, Math.max(0, (now - at) / (until - at))),
  }));
}

/**
 * The storm cycle as four steps with how far each has run, for a progress track. While the Deep Desert is in its
 * post-storm reset the steps describe the storm that just ended (so the reset reads as "now"); otherwise they
 * describe the coming storm.
 */
export function coriolisSteps(timeline: CoriolisTimeline, now: number): CoriolisStep[] {
  const stage = coriolisStage(timeline, now);
  return stepsFor(stage === 'postStorm' && timeline.lastWipeAt !== null ? timeline.lastWipeAt : timeline.wipeAt, now);
}

/** The next step boundary still ahead of `now`, for a "Build-up in 2d 04:10:00" line. */
export function nextCoriolisStep(timeline: CoriolisTimeline, now: number): { id: CoriolisStepId; at: number } {
  const upcoming = stepsFor(timeline.wipeAt, now).find((step) => step.at > now);
  // A timeline always ends in a future wipe, so `upcoming` exists; fall back to the wipe for safety.
  return upcoming ? { id: upcoming.id, at: upcoming.at } : { id: 'postStorm', at: timeline.wipeAt };
}

/**
 * The storm the live map draws over the Deep Desert (#201): only while it is building or at its peak, which is when
 * the bot says it has arrived. The game reports no storm outline, and the wipe takes the whole map.
 */
export function activeStorm(cycleAt: string | null, now: number) {
  const timeline = coriolisTimeline(cycleAt, now);
  const stage = coriolisStage(timeline, now);
  return stage === 'buildUp' || stage === 'peak' ? { stage, wipeAt: timeline.wipeAt } : null;
}
