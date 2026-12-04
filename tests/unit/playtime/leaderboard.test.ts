import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ request: vi.fn() }));
vi.mock('../../../src/server/integrations/dune', () => ({ getDuneClient: () => ({ request: mocks.request }) }));
vi.mock('../../../src/lib/redis/client', () => ({ getRedisClient: () => null }));
vi.mock('../../../src/config/env', () => ({
  getServerEnv: () => ({ LOG_LEVEL: 'FATAL', NODE_ENV: 'test' }),
}));

import { resetSharedCacheForTests } from '../../../src/lib/cache/shared-cache';
import { formatPlaytime } from '../../../src/features/playtime/model';
import {
  crawlPlaytime,
  parseStoredBoard,
  rankDirectory,
  readPlaytimeBoard,
} from '../../../src/features/playtime/server/leaderboard';

beforeEach(() => {
  mocks.request.mockReset();
  resetSharedCacheForTests();
});

describe('playtime leaderboard', () => {
  it('ranks characters by total playtime, keeps the highest of duplicate rows and drops ids', () => {
    const board = rankDirectory([
      { actor_id: 11, character_name: 'Paul', total_playtime_seconds: 3_600 },
      { actor_id: '12', character_name: 'Chani\u0007', total_playtime_seconds: '7200' },
      { actor_id: 13, character_name: 'Stilgar' },
      { actor_id: 14, character_name: 'Jessica', total_playtime_seconds: -5 },
      { character_name: 'No id', total_playtime_seconds: 99_999 },
      { actor_id: 11, character_name: 'Paul', total_playtime_seconds: 60 },
    ]);
    expect(board.entries).toEqual([
      { rank: 1, name: 'Chani', seconds: 7_200 },
      { rank: 2, name: 'Paul', seconds: 3_600 },
    ]);
    expect(board.players).toBe(4);
    expect(board.totalSeconds).toBe(10_800);
    expect(JSON.stringify(board)).not.toContain('11');
  });

  it('accepts its own stored reading and rejects a tampered one', () => {
    const board = rankDirectory([
      { actor_id: 1, character_name: 'A', total_playtime_seconds: 10 },
      { actor_id: 2, character_name: null, total_playtime_seconds: 5 },
    ]);
    expect(parseStoredBoard(JSON.parse(JSON.stringify(board)))).toEqual(board);
    expect(() => parseStoredBoard({ ...board, entries: [...board.entries].reverse() })).toThrow();
    expect(() => parseStoredBoard({ ...board, players: 1 })).toThrow();
    expect(() => parseStoredBoard({ ...board, entries: [{ rank: 1, name: 'A', seconds: 1.5 }] })).toThrow();
  });

  it('pages the whole directory and refuses rows without ids', async () => {
    const page = (start: number, count: number) =>
      Array.from({ length: count }, (_, index) => ({
        actor_id: start + index,
        character_name: `P${start + index}`,
        total_playtime_seconds: start + index,
      }));
    const client = {
      request: vi
        .fn()
        .mockResolvedValueOnce({ rows: page(1, 100), totalCount: 101 })
        .mockResolvedValueOnce({ rows: page(101, 1), totalCount: 101 }),
    };
    const board = await crawlPlaytime(client);
    expect(client.request).toHaveBeenCalledTimes(2);
    expect(client.request.mock.calls[1]![2]).toMatchObject({ query: { status: 'all', page: 1, pageSize: 100 } });
    expect(board.entries).toHaveLength(101);
    expect(board.entries[0]).toEqual({ rank: 1, name: 'P101', seconds: 101 });
    await expect(
      crawlPlaytime({ request: vi.fn().mockResolvedValue({ rows: [{ character_name: 'x' }], totalCount: 1 }) }),
    ).rejects.toThrow();
  });

  it('serves one shared reading', async () => {
    mocks.request.mockResolvedValue({ rows: [{ actor_id: 1, character_name: 'A', total_playtime_seconds: 120 }] });
    const first = await readPlaytimeBoard();
    const second = await readPlaytimeBoard();
    expect(first.data.entries[0]).toEqual({ rank: 1, name: 'A', seconds: 120 });
    expect(second.data).toEqual(first.data);
    expect(mocks.request).toHaveBeenCalledTimes(1);
  });

  it('formats total hours', () => {
    expect(formatPlaytime(0)).toBe('0h 0m');
    expect(formatPlaytime(1_234_567)).toBe('342h 56m');
    expect(formatPlaytime(4_000_000)).toBe('1,111h 6m');
  });
});
