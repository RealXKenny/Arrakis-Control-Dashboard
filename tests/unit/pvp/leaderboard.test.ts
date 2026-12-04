import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ request: vi.fn() }));
vi.mock('../../../src/server/integrations/dune', () => ({ getDuneClient: () => ({ request: mocks.request }) }));
vi.mock('../../../src/lib/redis/client', () => ({ getRedisClient: () => null }));
vi.mock('../../../src/config/env', () => ({ getServerEnv: () => ({ LOG_LEVEL: 'FATAL', NODE_ENV: 'test' }) }));

import { resetSharedCacheForTests } from '../../../src/lib/cache/shared-cache';
import { kdRatio } from '../../../src/features/pvp/model';
import { parseCombat, parseStoredBoard, readPvpBoard } from '../../../src/features/pvp/server/leaderboard';

const row = (name: string, kills: number, deaths: number) => ({
  controllerId: `${kills}${deaths}9`,
  name,
  kills,
  deaths,
  selfDeaths: 1,
  otherDeaths: 3,
  unknownDeaths: 0,
  kd: null,
});

beforeEach(() => {
  mocks.request.mockReset();
  resetSharedCacheForTests();
});

describe('PvP leaderboard', () => {
  it('ranks by kills then fewest deaths, drops ids and players with no PvP', () => {
    const board = parseCombat({
      supported: true,
      recordedSince: '2026-11-01T00:00:00Z',
      leaderboard: [
        row('Feyd', 5, 2),
        row('Paul', 9, 4),
        row('Gurney', 5, 1),
        row('Worm food', 0, 0),
        row('Unknown Player', 1, 0),
      ],
      recentKills: [
        { time: '2026-12-04T20:00:00Z', killer: 'Paul', victim: 'Unknown Player', killerId: '1' },
        { time: 'bad' },
      ],
    });
    expect(board.entries.map((entry) => [entry.rank, entry.name])).toEqual([
      [1, 'Paul'],
      [2, 'Gurney'],
      [3, 'Feyd'],
      [4, null],
    ]);
    expect(board.recentKills).toEqual([{ at: Date.parse('2026-12-04T20:00:00Z'), killer: 'Paul', victim: null }]);
    expect(board.recordedSince).toBe(Date.parse('2026-11-01T00:00:00Z'));
    expect(JSON.stringify(board)).not.toMatch(/controllerId|killerId/);
  });

  it('marks a Console that does not record combat, and rejects malformed rows', () => {
    expect(parseCombat({ supported: false, status: 'unavailable', leaderboard: [] }).supported).toBe(false);
    expect(() => parseCombat({ supported: true, leaderboard: [{ name: 'x', kills: -1, deaths: 0 }] })).toThrow();
    expect(() => parseCombat({ supported: true })).toThrow();
  });

  it('accepts its own stored reading and rejects a reordered one', () => {
    const board = parseCombat({ supported: true, leaderboard: [row('A', 3, 0), row('B', 1, 1)] });
    expect(parseStoredBoard(JSON.parse(JSON.stringify(board)))).toEqual(board);
    expect(() => parseStoredBoard({ ...board, entries: [...board.entries].reverse() })).toThrow();
  });

  it('asks the Console for every row once and shares the reading', async () => {
    mocks.request.mockResolvedValue({ supported: true, leaderboard: [row('A', 2, 1)] });
    await readPvpBoard();
    await readPvpBoard();
    expect(mocks.request).toHaveBeenCalledTimes(1);
    expect(mocks.request).toHaveBeenCalledWith('GET', '/api/players/combat', {
      query: { leaderboardLimit: 'all', killsLimit: 10 },
      retryRead: true,
    });
  });

  it('formats the K/D ratio', () => {
    expect(kdRatio({ kills: 7, deaths: 0 })).toBe('7.00');
    expect(kdRatio({ kills: 9, deaths: 4 })).toBe('2.25');
    expect(kdRatio({ kills: 0, deaths: 3 })).toBe('0.00');
  });
});
