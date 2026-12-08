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
