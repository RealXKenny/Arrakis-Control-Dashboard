import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ request: vi.fn() }));
vi.mock('../../../src/server/integrations/dune', () => ({ getDuneClient: () => ({ request: mocks.request }) }));
vi.mock('../../../src/lib/redis/client', () => ({ getRedisClient: () => null }));
vi.mock('../../../src/config/env', () => ({ getServerEnv: () => ({ LOG_LEVEL: 'FATAL', NODE_ENV: 'test' }) }));

import { CacheUnavailableError, resetSharedCacheForTests } from '../../../src/lib/cache/shared-cache';
import {
  crawlOnline,
  crawlSolaris,
  findEntry,
  overlayBoard,
  pollLiveBalances,
  parseBalance,
  parseBankCredit,
  parseBaseSolarisCoins,
  parseOwnedBases,
  parseSolarisCoin,
  parseStoredBoard,
  peekSolarisBoard,
  publicBoard,
  readSolarisBoard,
} from '../../../src/features/solaris/server/leaderboard';

/** The crawls are paced for the Console (#214); these tests check what they read, not when. */
const UNPACED = { pace: { minPerSecond: 1e6, maxPerSecond: 1e6, maxInFlight: 100 } };

type Player = {
  actor_id: number | string;
  character_name: string | null;
  coin?: unknown;
  bank?: unknown;
  /** Base id → `/api/bases/{id}/inventory` reply, for the bases this character owns. */
  bases?: Record<string, unknown>;
};

function console(players: Player[], options: { totalCount?: number } = {}) {
  mocks.request.mockImplementation(
    async (_method: string, route: string, opts?: { query?: Record<string, number> }) => {
      if (route === '/api/players') {
        const page = opts?.query?.page ?? 0;
        const size = opts?.query?.pageSize ?? 100;
        return {
          rows: players.slice(page * size, page * size + size),
          totalCount: options.totalCount ?? players.length,
        };
      }
      const owned = /^\/api\/players\/(\d+)\/bases$/.exec(route);
      if (owned) {
        const player = players.find((entry) => String(entry.actor_id) === owned[1]);
        if (!player) throw new Error('not found');
        return { rows: Object.keys(player.bases ?? {}).map((id) => ({ base_id: id, relationship: 'Owner' })) };
      }
      const base = /^\/api\/bases\/(\d+)\/inventory$/.exec(route);
      if (base) {
        const reply = players.find((entry) => entry.bases?.[base[1]!] !== undefined)?.bases?.[base[1]!];
        if (reply === undefined) throw new Error('not found');
        if (reply instanceof Error) throw reply;
        return reply;
      }
      const match = /^\/api\/players\/(\d+)\/(solaris-coin|currency)$/.exec(route);
      const player = match && players.find((entry) => String(entry.actor_id) === match[1]);
      if (!player) throw new Error('not found');
      const value =
        match[2] === 'currency'
          ? (player.bank ?? {
              capabilities: { currency: true },
              rows: [{ currency_id: 0, balance: '0', label: 'Solari Credit' }],
            })
          : player.coin;
      if (value instanceof Error) throw value;
      return value;
    },
  );
}

beforeEach(() => {
  mocks.request.mockReset();
  resetSharedCacheForTests();
});

describe('Solaris balances', () => {
  it('keeps exact whole-number balances and rejects anything else', () => {
    expect(parseBalance('12533060')).toBe('12533060');
    expect(parseBalance('900719925474099312345')).toBe('900719925474099312345');
    expect(parseBalance('15.9')).toBe('15');
    expect(parseBalance(42)).toBe('42');
    expect(parseBalance('1e9')).toBeNull();
    expect(parseBalance(Number.NaN)).toBeNull();
    expect(parseBalance(null)).toBeNull();
    expect(parseSolarisCoin({ total: '7' })).toBe('7');
    expect(parseSolarisCoin({ supported: false, total: '7' })).toBeNull();
    expect(parseSolarisCoin({})).toBeNull();
  });
});

describe('bank credit', () => {
  it('reads Solari Credit from the currency rows', () => {
    const rows = (list: unknown[]) => ({ capabilities: { currency: true }, rows: list });
    expect(
      parseBankCredit(
        rows([
          { currency_id: 0, balance: '12533524', label: 'Solari Credit' },
          { currency_id: 1, balance: '850', label: 'House Credit' },
        ]),
      ),
    ).toBe('12533524');
    // Builds without labels: currency 0 is Solari.
    expect(parseBankCredit(rows([{ currency_id: 0, balance: 7 }]))).toBe('7');
    expect(parseBankCredit(rows([{ currency_id: 1, balance: '3', label: 'Scrip' }]))).toBe('0');
    expect(parseBankCredit({ capabilities: { currency: false } })).toBeNull();
    expect(parseBankCredit({ nope: true })).toBeNull();
  });
});

describe('Solaris crawl', () => {
  it('reads the pawn id the Console directory really returns', async () => {
    console([]);
    mocks.request.mockImplementation(async (_m: string, route: string) => {
      if (route === '/api/players')
        return {
          rows: [{ actor_id: 3, player_pawn_id: 3, player_controller_id: 9, character_name: 'Irulan' }],
          totalCount: 1,
        };
      if (route === '/api/players/3/currency')
        return {
          capabilities: { currency: true },
          rows: [{ currency_id: 0, balance: '1000', label: 'Solari Credit' }],
        };
      if (route === '/api/players/3/solaris-coin') return { capabilities: { solarisCoin: true }, total: 25 };
      if (route === '/api/players/3/bases') return { rows: [] };
      throw new Error(route);
    });
    const board = await crawlSolaris({ request: mocks.request }, null, UNPACED);
    expect(board.rows).toEqual([{ id: '3', name: 'Irulan', bank: '1000', coins: '25', stored: '0', balance: '1025' }]);
  });

  it('stops at the crawl deadline and keeps the previous row for characters it did not reach', async () => {
    const players = Array.from({ length: 40 }, (_, index) => ({
      actor_id: index + 1,
      character_name: `Player ${index + 1}`,
      coin: { total: '100' },
    }));
    console(players);
    const previous = {
      rows: players.map((player) => ({
        id: String(player.actor_id),
        name: player.character_name,
        bank: '0',
        coins: '5',
        stored: '0',
        balance: '5',
      })),
      players: 40,
      unreadable: 0,
      truncated: false,
    };
    // A clock that passes the deadline once the first handful of characters has been handed out.
    let ticks = 0;
    const now = () => (ticks++ < 12 ? 0 : 1_000_000);
    const board = await crawlSolaris({ request: mocks.request }, previous, { deadlineMs: 1_000, now, ...UNPACED });
    const fresh = board.rows.filter((row) => row.balance === '100');
    const carried = board.rows.filter((row) => row.balance === '5');
    expect(fresh.length).toBeGreaterThan(0);
    expect(carried.length).toBeGreaterThan(0);
    expect(fresh.length + carried.length).toBe(40);
    expect(board.unreadable).toBe(0);
    expect(() => parseStoredBoard(board)).not.toThrow();
  });

  it('reads every character on the first crawl, with no previous board to fall back on', async () => {
    const players = Array.from({ length: 20 }, (_, index) => ({
      actor_id: index + 1,
      character_name: `Player ${index + 1}`,
      coin: { total: '7' },
    }));
    console(players);
    const board = await crawlSolaris({ request: mocks.request }, null, { deadlineMs: 0, ...UNPACED });
    expect(board.rows).toHaveLength(20);
  });

  it('rejects a directory whose rows carry no usable id instead of caching an empty board', async () => {
    mocks.request.mockResolvedValue({ rows: [{ character_name: 'Ghost' }], totalCount: 1 });
    await expect(crawlSolaris({ request: mocks.request }, null, UNPACED)).rejects.toThrow();
  });

  it('pages the player directory and reads each balance', async () => {
    const players = Array.from({ length: 150 }, (_, index) => ({
      actor_id: index + 1,
      character_name: `Player ${index + 1}`,
      coin: { total: String(index * 10) },
    }));
    console(players);
    const board = await crawlSolaris({ request: mocks.request }, null, UNPACED);
    expect(board.players).toBe(150);
    expect(board.rows).toHaveLength(150);
    expect(board.unreadable).toBe(0);
    expect(board.truncated).toBe(false);
    expect(mocks.request.mock.calls.filter(([, route]) => route === '/api/players')).toHaveLength(2);
  });

  it('counts unreadable balances instead of guessing zero', async () => {
    console([
      { actor_id: 1, character_name: 'Chani', coin: { total: '500' } },
      { actor_id: 2, character_name: 'Stilgar', coin: new Error('timeout') },
      { actor_id: 3, character_name: 'Jamis', coin: { total: '100' } },
      { actor_id: 4, character_name: 'Liet', coin: { total: '1' } },
    ]);
    const board = await crawlSolaris({ request: mocks.request }, null, UNPACED);
    expect(board.unreadable).toBe(1);
    expect(board.rows.map((row) => row.name).sort()).toEqual(['Chani', 'Jamis', 'Liet']);
  });

  it('adds the Solaris coins stored at the bases a character owns', async () => {
    const inventory = (items: unknown[]) => ({ supported: true, items });
    console([
      {
        actor_id: 1,
        character_name: 'Chani',
        coin: { total: '500' },
        bases: {
          '41': inventory([
            { templateId: 'SolarisCoin', name: 'Solaris', quantity: 1200 },
            { templateId: 'Water', quantity: 9000 },
          ]),
          '42': inventory([{ templateId: 'SolarisCoin', quantity: 300 }]),
        },
      },
      { actor_id: 2, character_name: 'Stilgar', coin: { total: '5' }, bases: { '43': new Error('timeout') } },
    ]);
    const board = await crawlSolaris({ request: mocks.request }, null, UNPACED);
    expect(board.rows).toEqual([{ id: '1', name: 'Chani', bank: '0', coins: '500', stored: '1500', balance: '2000' }]);
    // A base that cannot be read leaves the character out rather than undercounting it.
    expect(board.unreadable).toBe(1);
    const asked = mocks.request.mock.calls.find(([, route]) => route === '/api/players/1/bases');
    expect(asked?.[2]).toMatchObject({ query: { access: 'owner' } });
  });

  it('marks a directory longer than the crawl limit as truncated', async () => {
    const players = Array.from({ length: 2_100 }, (_, index) => ({
      actor_id: index + 1,
      character_name: `P${index}`,
      coin: { total: '1' },
    }));
    console(players);
    const board = await crawlSolaris({ request: mocks.request }, null, UNPACED);
    expect(board.players).toBe(2_000);
    expect(board.truncated).toBe(true);
  });

  it('rejects a malformed player directory', async () => {
    mocks.request.mockResolvedValue({ nope: true });
    await expect(crawlSolaris({ request: mocks.request }, null, UNPACED)).rejects.toThrow();
  });
});

describe('owned bases', () => {
  it('counts only bases the character owns and tolerates servers without base support', () => {
    expect(
      parseOwnedBases({
        rows: [
          { base_id: '10', relationship: 'Owner' },
          { base_id: 11, relationship: 'Co-Owner' },
          { base_id: 12 },
          { base_id: 'x' },
        ],
      }),
    ).toEqual(['10', '12']);
    expect(parseOwnedBases({ supported: false })).toEqual([]);
    expect(parseOwnedBases({ capabilities: { bases: false } })).toEqual([]);
    expect(parseOwnedBases({ nope: true })).toBeNull();
    expect(parseBaseSolarisCoins({ supported: false })).toBe('0');
    expect(parseBaseSolarisCoins({ items: [{ templateId: 'SolarisCoin', quantity: '7' }] })).toBe('7');
    expect(parseBaseSolarisCoins({ items: [{ templateId: 'SolarisCoin', quantity: 'lots' }] })).toBeNull();
    expect(parseBaseSolarisCoins({})).toBeNull();
  });
});

describe('stored board', () => {
  const stored = (rows: unknown[], extra: Record<string, unknown> = {}) => ({
    rows,
    players: rows.length,
    unreadable: 0,
    truncated: false,
    ...extra,
  });

  it('sorts by balance, exact beyond float precision', () => {
    const board = parseStoredBoard(
      stored([
        { id: '1', name: 'Small', bank: '0', coins: '9007199254740993', stored: '0', balance: '9007199254740993' },
        { id: '2', name: 'Big', bank: '0', coins: '9007199254740994', stored: '0', balance: '9007199254740994' },
        { id: '3', name: null, bank: '0', coins: '5', stored: '0', balance: '5' },
      ]),
    );
    expect(board.rows.map((row) => row.id)).toEqual(['2', '1', '3']);
  });

  it('rejects malformed rows, duplicate ids and mostly failed crawls', () => {
    expect(() =>
      parseStoredBoard(stored([{ id: 'x', name: 'A', bank: '0', coins: '1', stored: '0', balance: '1' }])),
    ).toThrow();
    expect(() =>
      parseStoredBoard(stored([{ id: '1', name: 'A', bank: '0', coins: '1.5', stored: '0', balance: '1.5' }])),
    ).toThrow();
    expect(() =>
      parseStoredBoard(
        stored([
          { id: '1', name: 'A', bank: '0', coins: '1', stored: '0', balance: '1' },
          { id: '1', name: 'B', bank: '0', coins: '2', stored: '0', balance: '2' },
        ]),
      ),
    ).toThrow();
    expect(() =>
      parseStoredBoard(
        stored([{ id: '1', name: 'A', bank: '0', coins: '1', stored: '0', balance: '1' }], {
          players: 4,
          unreadable: 3,
        }),
      ),
    ).toThrow();
    expect(parseStoredBoard(stored([])).rows).toEqual([]);
  });

  it('shares ranks on ties and keeps player ids out of the public board', () => {
    const board = parseStoredBoard(
      stored([
        { id: '1', name: 'A', bank: '0', coins: '50', stored: '0', balance: '50' },
        { id: '2', name: 'B', bank: '0', coins: '50', stored: '0', balance: '50' },
        { id: '3', name: 'C', bank: '0', coins: '10', stored: '0', balance: '10' },
      ]),
    );
    const view = publicBoard(board);
    expect(view.entries.map((entry) => entry.rank)).toEqual([1, 1, 3]);
    expect(JSON.stringify(view)).not.toContain('"id"');
    expect(findEntry(board, '3')).toEqual({ rank: 3, name: 'C', bank: '0', coins: '10', stored: '0', balance: '10' });
    expect(findEntry(board, '99')).toBeNull();
  });
});

describe('shared reading', () => {
  it('crawls once per refresh interval and peeks without crawling', async () => {
    expect(await peekSolarisBoard()).toBeNull();
    console([{ actor_id: 7, character_name: 'Paul', coin: { total: '1000' } }]);
    const first = await readSolarisBoard();
    const calls = mocks.request.mock.calls.length;
    const second = await readSolarisBoard();
    expect(mocks.request.mock.calls.length).toBe(calls);
    expect(second.data).toEqual(first.data);
    expect((await peekSolarisBoard())?.data.rows[0]).toMatchObject({ id: '7', balance: '1000' });
  });

  it('never caches a crawl where every balance failed', async () => {
    console([{ actor_id: 7, character_name: 'Paul', coin: new Error('down') }]);
    await expect(readSolarisBoard()).rejects.toBeInstanceOf(CacheUnavailableError);
    expect(await peekSolarisBoard()).toBeNull();
  });
});

describe('live polling of online characters', () => {
  it('lists only online characters and reads their bank, carried and stored Solaris', async () => {
    console([
      {
        actor_id: 7,
        character_name: 'Paul',
        coin: { total: '40' },
        bases: { '5': { items: [{ templateId: 'SolarisCoin', quantity: 60 }] } },
      },
    ]);
    const board = await crawlOnline({ request: mocks.request }, UNPACED.pace);
    expect(mocks.request.mock.calls[0]).toEqual([
      'GET',
      '/api/players',
      expect.objectContaining({ query: { status: 'online', page: 0, pageSize: 100 } }),
    ]);
    expect(board.rows).toEqual([{ id: '7', name: 'Paul', bank: '0', coins: '40', stored: '60', balance: '100' }]);
  });

  it('lays the newest live reading over the full board for viewers', async () => {
    console([
      { actor_id: 7, character_name: 'Paul', coin: { total: '1000' } },
      { actor_id: 8, character_name: 'Alia', coin: { total: '500' } },
    ]);
    await readSolarisBoard();
    console([{ actor_id: 8, character_name: 'Alia', coin: { total: '2500' } }]);
    await new Promise((resolve) => setTimeout(resolve, 5));
    const live = await pollLiveBalances();
    expect(live?.data.rows).toHaveLength(1);
    const board = (await peekSolarisBoard())!.data;
    expect(board.rows.map((row) => [row.name, row.balance])).toEqual([
      ['Alia', '2500'],
      ['Paul', '1000'],
    ]);
    // A second poll inside the interval reuses the reading instead of reading the Console again.
    const calls = mocks.request.mock.calls.length;
    await pollLiveBalances();
    expect(mocks.request.mock.calls.length).toBe(calls);
  });

  it('adds characters the full crawl has not seen yet', () => {
    const full = {
      rows: [{ id: '1', name: 'A', bank: '5', coins: '0', stored: '0', balance: '5' }],
      players: 1,
      unreadable: 0,
      truncated: false,
    };
    const live = {
      rows: [{ id: '2', name: 'B', bank: '9', coins: '0', stored: '0', balance: '9' }],
      players: 1,
      unreadable: 0,
      truncated: false,
    };
    expect(overlayBoard(full, live)).toMatchObject({ players: 2, rows: [{ id: '2' }, { id: '1' }] });
  });
});
