import { describe, expect, it } from 'vitest';
import { summarizeBotSamples, type BotSample } from '../../../src/features/server-status/bot-metrics';

const HOUR = 3_600_000;
const now = Date.parse('2027-03-08T12:30:00Z');
const sample = (
  at: number,
  commands: number | null,
  errors: number | null,
  extra: Partial<BotSample> = {},
): BotSample => ({
  at,
  startedAt: '2027-03-07T00:00:00.000Z',
  pingMs: 40,
  memoryMb: 300,
  eventLoopP99Ms: 10,
  commands,
  errors,
  ...extra,
});

describe('bot metrics for the last 24 hours (#95)', () => {
  it('makes 24 hourly bars ending with the current hour, empty where nothing checked in', () => {
    const view = summarizeBotSamples([], now);
    expect(view.hours).toHaveLength(24);
    expect(view.hours.at(-1)?.hour).toBe(Date.parse('2027-03-08T12:00:00Z'));
    expect(view.hours.every((hour) => hour.samples === 0 && hour.commands === null && hour.avgPingMs === null)).toBe(
      true,
    );
    expect(view.latest).toBeNull();
    expect(view.totals).toEqual({ commands: null, errors: null, samples: 0 });
  });

  it('counts growth between check-ins, using the sample before the window as the baseline', () => {
    const start = Date.parse('2027-03-07T12:00:00Z');
    const view = summarizeBotSamples(
      [
        sample(start + 50 * 60_000, 100, 1), // before the window: baseline only
        sample(start + 70 * 60_000, 110, 1),
        sample(start + 80 * 60_000, 125, 2, { pingMs: 60, memoryMb: 320 }),
        sample(now - 60_000, 130, 2),
      ],
      now,
    );
    const first = view.hours.find((hour) => hour.hour === Date.parse('2027-03-07T13:00:00Z'));
    expect(first).toMatchObject({ samples: 2, commands: 25, errors: 1, avgPingMs: 50, maxMemoryMb: 320 });
    expect(view.hours.at(-1)).toMatchObject({ samples: 1, commands: 5, errors: 0 });
    expect(view.totals).toEqual({ commands: 30, errors: 1, samples: 3 });
    expect(view.latest).toEqual({ at: now - 60_000, pingMs: 40, memoryMb: 300 });
  });

  it('counts a restart from zero and never goes negative within a run', () => {
    const hour = Date.parse('2027-03-08T10:00:00Z');
    const view = summarizeBotSamples(
      [
        sample(hour, 500, 5),
        sample(hour + 60_000, 520, 5),
        // Restart: new startedAt, totals start again.
        sample(hour + 2 * 60_000, 4, 1, { startedAt: '2027-03-08T10:01:30.000Z' }),
        // A drop inside the same run (bad data) counts as 0.
        sample(hour + 3 * 60_000, 2, 0, { startedAt: '2027-03-08T10:01:30.000Z' }),
      ],
      now,
    );
    expect(view.hours.find((entry) => entry.hour === hour)).toMatchObject({ commands: 24, errors: 1 });
  });

  it('keeps command bars empty for a bot that does not report counts, but still shows ping and memory', () => {
    const view = summarizeBotSamples([sample(now - 2 * HOUR, null, null), sample(now - HOUR, null, null)], now);
    expect(view.totals.commands).toBeNull();
    expect(view.hours.filter((hour) => hour.avgPingMs !== null)).toHaveLength(2);
  });
});
