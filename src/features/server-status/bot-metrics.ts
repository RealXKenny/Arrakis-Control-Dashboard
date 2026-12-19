/**
 * Bot metrics for the last 24 hours (#95), browser-safe. The bot's once-a-minute check-in carries its gateway ping,
 * memory, event-loop delay and (from bot 2.1.1) running totals of commands and command errors since it started; the
 * dashboard keeps one sample per check-in for 24 hours and folds them into hourly bars here.
 *
 * Totals restart from 0 whenever the bot restarts, so an hour's count is the growth between consecutive samples of the
 * same run (same `startedAt`); the first sample after a restart counts its whole total. A drop within one run (which a
 * correct bot never sends) counts as 0 rather than a negative number.
 */

export const BOT_METRICS_HOURS = 24;
const HOUR_MS = 3_600_000;

/** One stored check-in sample. `commands`/`errors` are null for a bot older than 2.1.1. */
export type BotSample = {
  at: number;
  startedAt: string;
  pingMs: number | null;
  memoryMb: number | null;
  eventLoopP99Ms: number | null;
  commands: number | null;
  errors: number | null;
};

/** One hour on the chart; null values mean no sample (or no such reading) in that hour. */
export type BotMetricsHour = {
  /** Start of the hour, epoch ms. */
  hour: number;
  samples: number;
  avgPingMs: number | null;
  maxMemoryMb: number | null;
  maxEventLoopP99Ms: number | null;
  commands: number | null;
  errors: number | null;
};

export type BotMetricsView = {
  hours: BotMetricsHour[];
  totals: { commands: number | null; errors: number | null; samples: number };
  latest: { at: number; pingMs: number | null; memoryMb: number | null } | null;
};

const average = (values: number[]) =>
  values.length ? Math.round(values.reduce((a, b) => a + b, 0) / values.length) : null;
const max = (values: number[]) => (values.length ? Math.max(...values) : null);

/**
 * Folds samples (any order) into the 24 hourly bars ending with the current hour. Samples outside the window are
 * ignored, except that the one just before it is used as the baseline for the first growth inside it.
 */
export function summarizeBotSamples(samples: readonly BotSample[], now: number): BotMetricsView {
  const currentHour = Math.floor(now / HOUR_MS) * HOUR_MS;
  const firstHour = currentHour - (BOT_METRICS_HOURS - 1) * HOUR_MS;
  const ordered = [...samples].filter((sample) => sample.at <= now).sort((a, b) => a.at - b.at);
  const buckets = new Map<number, BotSample[]>();
  const counted = new Map<number, { commands: number | null; errors: number | null }>();
  let previous: BotSample | null = null;
  for (const sample of ordered) {
    const hour = Math.floor(sample.at / HOUR_MS) * HOUR_MS;
    const sameRun = previous !== null && previous.startedAt === sample.startedAt;
    const growth = (total: number | null, before: number | null) =>
      total === null ? null : sameRun && before !== null ? Math.max(0, total - before) : total;
    if (hour >= firstHour) {
      buckets.set(hour, [...(buckets.get(hour) ?? []), sample]);
      const entry = counted.get(hour) ?? { commands: null, errors: null };
      // The oldest stored sample has no baseline at all, so its total (which may include hours before the window) is
      // not counted; every later sample counts its growth, or its whole total when it starts a new run.
      const commands =
        previous === null && sample.commands !== null ? null : growth(sample.commands, previous?.commands ?? null);
      const errors =
        previous === null && sample.errors !== null ? null : growth(sample.errors, previous?.errors ?? null);
      if (commands !== null) entry.commands = (entry.commands ?? 0) + commands;
      if (errors !== null) entry.errors = (entry.errors ?? 0) + errors;
      counted.set(hour, entry);
    }
    previous = sample;
  }
  const hours: BotMetricsHour[] = [];
  for (let hour = firstHour; hour <= currentHour; hour += HOUR_MS) {
    const inHour = buckets.get(hour) ?? [];
    const numbers = (pick: (sample: BotSample) => number | null) =>
      inHour.map(pick).filter((value): value is number => value !== null);
    hours.push({
      hour,
      samples: inHour.length,
      avgPingMs: average(numbers((sample) => sample.pingMs)),
      maxMemoryMb: max(numbers((sample) => sample.memoryMb)),
      maxEventLoopP99Ms: max(numbers((sample) => sample.eventLoopP99Ms)),
      commands: counted.get(hour)?.commands ?? null,
      errors: counted.get(hour)?.errors ?? null,
    });
  }
  const sum = (pick: (hour: BotMetricsHour) => number | null) => {
    const values = hours.map(pick).filter((value): value is number => value !== null);
    return values.length ? values.reduce((a, b) => a + b, 0) : null;
  };
  const last = ordered.at(-1);
  return {
    hours,
    totals: {
      commands: sum((hour) => hour.commands),
      errors: sum((hour) => hour.errors),
      samples: hours.reduce((total, hour) => total + hour.samples, 0),
    },
    latest: last && last.at >= firstHour ? { at: last.at, pingMs: last.pingMs, memoryMb: last.memoryMb } : null,
  };
}
