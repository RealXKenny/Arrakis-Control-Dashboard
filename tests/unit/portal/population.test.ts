import { describe, expect, it, beforeEach, vi } from 'vitest';
import {
  DAY_MS,
  activityByLocalHour,
  bucketSegment,
  monotonePath,
  summarizePopulation,
  populationSegments,
  totalPlayHours,
} from '../../../src/features/portal/population';
import { recordPopulation, readPopulationHistory } from '../../../src/features/portal/server/population';
import { resetSharedCacheForTests } from '../../../src/lib/cache/shared-cache';

const mocks = vi.hoisted(() => ({
  set: vi.fn(),
  zadd: vi.fn(),
  zremrangebyscore: vi.fn(),
  expire: vi.fn(),
  zrange: vi.fn(),
  request: vi.fn(),
}));
vi.mock('../../../src/lib/redis/client', () => ({ getRedisClient: () => mocks }));
vi.mock('../../../src/server/integrations/dune', () => ({ getDuneClient: () => ({ request: mocks.request }) }));
vi.mock('../../../src/config/env', () => ({
  getServerEnv: () => ({ DUNE_API_URL: 'https://console.test', LOG_LEVEL: 'INFO' }),
}));

beforeEach(() => {
  vi.clearAllMocks();
  resetSharedCacheForTests();
  mocks.set.mockResolvedValue('OK');
  mocks.request.mockResolvedValue({ totalCount: 3 });
});

describe('population history', () => {
  it('totals accumulated playtime from every player row', () => {
    expect(
      totalPlayHours({
        rows: [
          { total_playtime_seconds: '22983' },
          { total_playtime_seconds: 3617 },
          { total_playtime_seconds: 'bad' },
        ],
      }),
    ).toBeCloseTo(7.3888889);
    expect(totalPlayHours({ rows: [] })).toBe(0);
    expect(totalPlayHours({ totalCount: 2 })).toBeNull();
  });
  it('computes observed peak and player-hours without filling gaps', () => {
    const now = DAY_MS;
    const result = summarizePopulation(
      [
        { at: now - 600000, online: 100 },
        { at: now - 60000, online: 2 },
        { at: now, online: 4 },
      ],
      now,
    );
    expect(result.peak).toBe(100);
    expect(result.playHours).toBeCloseTo(3 / 60);
    expect(result.coverageHours).toBeCloseTo(1 / 60);
    expect(populationSegments(result).map((s) => s.length)).toEqual([1, 2]);
  });
  it('filters invalid, old and future samples, preserving real zero counts', () => {
    const now = DAY_MS * 2;
    const result = summarizePopulation(
      [
        null,
        { at: 0, online: 5 },
        { at: now + 1, online: 5 },
        { at: now, online: -1 },
        { at: now, online: '4' },
        { at: now - 60000, online: 0 },
        { at: now, online: 0 },
      ],
      now,
    );
    expect(result.points).toHaveLength(2);
    expect(result.peak).toBe(0);
    expect(result.playHours).toBe(0);
    expect(summarizePopulation([], now).peak).toBeNull();
    expect(summarizePopulation([{ at: now, online: 2 }], now).playHours).toBeNull();
  });
  it('claims one sample per minute across replicas and persists bounded aggregates', async () => {
    await recordPopulation();
    expect(mocks.set).toHaveBeenCalledWith(expect.stringContaining(':sample:'), '1', { nx: true, ex: 120 });
    expect(mocks.request).toHaveBeenCalledWith('GET', '/api/players/online?page=0&pageSize=1');
    expect(mocks.zadd).toHaveBeenCalledWith(expect.any(String), {
      score: expect.any(Number),
      member: { at: expect.any(Number), online: 3 },
    });
    expect(mocks.zremrangebyscore).toHaveBeenCalled();
    expect(mocks.expire).toHaveBeenCalledWith(expect.any(String), 8 * 86400);
    mocks.set.mockResolvedValue(null);
    await recordPopulation();
    expect(mocks.request).toHaveBeenCalledTimes(1);
  });
  it('does not turn invalid provider responses into zero samples', async () => {
    mocks.request.mockResolvedValue({ rows: [] });
    await recordPopulation();
    expect(mocks.zadd).not.toHaveBeenCalled();
    mocks.request.mockRejectedValue(new Error('offline'));
    await expect(recordPopulation()).rejects.toThrow('No usable reading is available yet');
    expect(mocks.zadd).not.toHaveBeenCalled();
  });
  it('returns an unavailable reading when Redis fails', async () => {
    mocks.zrange.mockRejectedValue(new Error('offline'));
    expect(await readPopulationHistory()).toBeNull();
  });
  it('distinguishes observed zero from missing activity and averages samples', () => {
    const at = new Date(2026, 0, 4, 10).getTime();
    const cells = activityByLocalHour([
      { at, online: 0 },
      { at: at + 60000, online: 4 },
    ]);
    expect(cells[10]).toEqual({ samples: 2, average: 2 });
    expect(cells[11]).toEqual({ samples: 0, average: null });
    expect(activityByLocalHour([{ at, online: 0 }])[10].average).toBe(0);
  });
});

describe('population chart smoothing', () => {
  it('averages readings into 15-minute slots across the whole segment', () => {
    const base = 1_800_000_000_000 - (1_800_000_000_000 % 900_000);
    // One 19-player blip in an otherwise steady 4, then a steady 6.
    const segment = Array.from({ length: 30 }, (_, i) => ({
      at: base + i * 60_000,
      online: i < 15 ? (i === 7 ? 19 : 4) : 6,
    }));
    expect(bucketSegment(segment)).toEqual([
      { at: segment[0].at, online: 5 },
      { at: segment[29].at, online: 6 },
    ]);
    // A lone reading in a fresh slot at the end is folded into the last full slot.
    const tail = [...segment, { at: segment[29].at + 60_000, online: 0 }];
    expect(bucketSegment(tail)[1]).toEqual({ at: tail[30].at, online: 90 / 16 });
    expect(bucketSegment(segment.slice(0, 2))).toEqual(segment.slice(0, 2));
  });

  it('draws a monotone curve that never overshoots the readings', () => {
    const points: Array<[number, number]> = [
      [0, 100],
      [10, 20],
      [20, 20],
      [30, 80],
      [40, 100],
    ];
    const path = monotonePath(points);
    expect(path.startsWith('M0,100C')).toBe(true);
    const numbers = path.match(/-?\d+(\.\d+)?/g)!.map(Number);
    const ys = numbers.filter((_, index) => index % 2 === 1);
    expect(Math.min(...ys)).toBeGreaterThanOrEqual(20);
    expect(Math.max(...ys)).toBeLessThanOrEqual(100);
    expect(monotonePath([[1, 2]])).toBe('M1,2');
    expect(monotonePath([])).toBe('');
  });
});

describe('chart smoothing', () => {
  it('bridges short collection gaps but still breaks long ones', async () => {
    const { chartSegments } = await import('../../../src/features/portal/population');
    const minute = 60_000;
    const points = [0, 1, 2, 10, 11, 60, 61].map((m) => ({ at: m * minute, online: 1 }));
    const history = { from: 0, to: 61 * minute, points, peak: 1, playHours: 1, coverageHours: 1 };
    expect(chartSegments(history).map((segment) => segment.length)).toEqual([5, 2]);
  });

  it('softens steps without leaving the observed range', async () => {
    const { smoothSlots } = await import('../../../src/features/portal/population');
    const slots = [0, 0, 4, 0, 0].map((online, at) => ({ at, online }));
    const smoothed = smoothSlots(slots);
    expect(smoothed.map((point) => point.at)).toEqual([0, 1, 2, 3, 4]);
    expect(Math.max(...smoothed.map((point) => point.online))).toBeLessThan(4);
    expect(Math.min(...smoothed.map((point) => point.online))).toBeGreaterThanOrEqual(0);
    expect(smoothed[2].online).toBeCloseTo(12 / 9);
  });
});
