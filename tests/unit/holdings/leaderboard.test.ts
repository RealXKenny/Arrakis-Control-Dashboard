import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ request: vi.fn() }));
vi.mock('../../../src/server/integrations/dune', () => ({ getDuneClient: () => ({ request: mocks.request }) }));
vi.mock('../../../src/lib/redis/client', () => ({ getRedisClient: () => null }));
vi.mock('../../../src/config/env', () => ({
  getServerEnv: () => ({ LOG_LEVEL: 'FATAL', NODE_ENV: 'test' }),
}));

import { resetSharedCacheForTests } from '../../../src/lib/cache/shared-cache';
import {
  crawlHoldings,
  parseBaseProcessedIce,
  parseOwnedBases,
  parseProcessedIce,
  parseStoredBoard,
  readHoldingsBoard,
} from '../../../src/features/holdings/server/leaderboard';

/** The crawl is paced for the Console (#214); these tests check what it reads, not when. */
const UNPACED = { minPerSecond: 1e6, maxPerSecond: 1e6, maxInFlight: 100 };

beforeEach(() => {
  mocks.request.mockReset();
  resetSharedCacheForTests();
});

const directory = {
  totalCount: 3,
  rows: [
    { actor_id: 11, character_name: 'Liet' },
    { actor_id: 12, character_name: 'Stilgar' },
    { actor_id: 13, character_name: 'Jamis' },
  ],
};

function console(overrides: Partial<Record<string, (id: string) => unknown>> = {}) {
  return (_method: string, path: string) => {
    if (path === '/api/players') return Promise.resolve(directory);
    const player = /^\/api\/players\/(\d+)\/(processed-ice|bases)$/.exec(path);
    if (player) {
      const handler = overrides[player[2]!];
      if (handler) return Promise.resolve(handler(player[1]!));
      if (player[2] === 'processed-ice')
        return Promise.resolve({
          capabilities: { processedIce: true },
          total: { '11': 50, '12': 5, '13': 0 }[player[1]!],
        });
      if (player[1] === '12')
        return Promise.resolve({
          rows: [
            { base_id: '7', piece_count: 800, placeable_count: 40 },
            { base_id: '8', piece_count: 200, placeable_count: 10 },
          ],
        });
      if (player[1] === '11') return Promise.resolve({ rows: [{ base_id: 9, piece_count: 150, placeable_count: 60 }] });
      return Promise.resolve({ rows: [] });
    }
    const base = /^\/api\/bases\/(\d+)\/inventory$/.exec(path);
    if (base) return Promise.resolve({ items: [{ templateId: 'ProcessedIce', quantity: base[1] === '7' ? 900 : 0 }] });
    return Promise.reject(new Error(path));
  };
}

describe('Processed Ice and base builder leaderboards', () => {
  it('reads the Console replies', () => {
    expect(parseProcessedIce({ capabilities: { processedIce: true }, total: 1234 })).toBe(1234);
    expect(parseProcessedIce({ capabilities: { processedIce: false } })).toBeUndefined();
    expect(parseProcessedIce({ total: 'x' })).toBeNull();
    expect(
      parseOwnedBases({
        rows: [
          { base_id: '5', piece_count: 300, placeable_count: 12 },
          { base_id: '6', relationship: 'Co-owner', piece_count: 999 },
        ],
      }),
    ).toEqual({ supported: true, bases: [{ id: '5', pieces: 300, placeables: 12 }] });
    expect(parseOwnedBases({ supported: false })).toEqual({ supported: false, bases: [] });
    expect(
      parseBaseProcessedIce({
        items: [
          { templateId: 'ProcessedIce', quantity: 40 },
          { templateId: 'SolarisCoin', quantity: 9 },
          { templateId: 'ProcessedIce', quantity: '2' },
        ],
      }),
    ).toBe(42);
  });

  it('ranks ice (carried plus owned bases) and builders (pieces across owned bases) without ids', async () => {
    mocks.request.mockImplementation(console());
    const board = await crawlHoldings({ request: mocks.request }, UNPACED);
    expect(board.ice).toEqual([
      { rank: 1, name: 'Stilgar', carried: 5, stored: 900, total: 905 },
      { rank: 2, name: 'Liet', carried: 50, stored: 0, total: 50 },
      { rank: 3, name: 'Jamis', carried: 0, stored: 0, total: 0 },
    ]);
    expect(board.builders).toEqual([
      { rank: 1, name: 'Stilgar', pieces: 1000, placeables: 50, bases: 2 },
      { rank: 2, name: 'Liet', pieces: 150, placeables: 60, bases: 1 },
    ]);
    expect(board).toMatchObject({ iceSupported: true, basesSupported: true, players: 3, unreadable: 0 });
    expect(JSON.stringify(board)).not.toContain('"id"');
    expect(parseStoredBoard(JSON.parse(JSON.stringify(board)))).toEqual(board);
    expect(mocks.request).toHaveBeenCalledWith(
      'GET',
      '/api/players/12/bases',
      expect.objectContaining({ query: { access: 'owner' } }),
    );
  });

  it('marks Processed Ice unsupported before game 1.6.0 and skips base inventories', async () => {
    mocks.request.mockImplementation(console({ 'processed-ice': () => ({ capabilities: { processedIce: false } }) }));
    const board = await crawlHoldings({ request: mocks.request }, UNPACED);
    expect(board.iceSupported).toBe(false);
    expect(board.builders).toHaveLength(2);
    expect(mocks.request.mock.calls.some(([, path]) => String(path).startsWith('/api/bases/'))).toBe(false);
  });

  it('rejects a crawl where too many characters cannot be read', async () => {
    mocks.request.mockImplementation(
      console({ 'processed-ice': (id) => (id === '13' ? { capabilities: { processedIce: true }, total: 1 } : 'oops') }),
    );
    await expect(crawlHoldings({ request: mocks.request }, UNPACED)).rejects.toThrow();
  });

  it('rejects stored readings that are out of order', () => {
    expect(() =>
      parseStoredBoard({
        iceSupported: true,
        basesSupported: true,
        truncated: false,
        players: 2,
        unreadable: 0,
        ice: [
          { rank: 1, name: 'A', carried: 1, stored: 0, total: 1 },
          { rank: 2, name: 'B', carried: 5, stored: 0, total: 5 },
        ],
        builders: [],
      }),
    ).toThrow();
  });

  it('shares one reading', async () => {
    mocks.request.mockImplementation(console());
    await readHoldingsBoard();
    await readHoldingsBoard();
    expect(mocks.request.mock.calls.filter(([, path]) => path === '/api/players')).toHaveLength(1);
  });
});
