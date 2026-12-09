import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../../src/config/env', () => ({ getServerEnv: () => ({ LOG_LEVEL: 'FATAL' }) }));
const boards = vi.hoisted(() => ({
  solaris: vi.fn(),
  pvp: vi.fn(),
  playtime: vi.fn(),
  holdings: vi.fn(),
  fame: vi.fn(),
}));
vi.mock('../../../src/features/solaris/server/leaderboard', async (original) => ({
  ...(await original<object>()),
  peekSolarisBoard: boards.solaris,
}));
vi.mock('../../../src/features/pvp/server/leaderboard', () => ({ peekPvpBoard: boards.pvp }));
vi.mock('../../../src/features/playtime/server/leaderboard', () => ({ peekPlaytimeBoard: boards.playtime }));
vi.mock('../../../src/features/holdings/server/leaderboard', () => ({ peekHoldingsBoard: boards.holdings }));
vi.mock('../../../src/features/hall-of-fame/server/hall-of-fame', () => ({ readHallOfFame: boards.fame }));

import { cardSummary, DEFAULT_SECTIONS } from '../../../src/features/player-card/model';
import { buildCardView, groupDigits, resetCardCache } from '../../../src/features/player-card/server/load';
import { loadPublicCard } from '../../../src/features/player-card/server/public';
import {
  deleteCard,
  newSlug,
  readCardBySlug,
  resetPlayerCards,
  saveCard,
  type CardRecord,
} from '../../../src/features/player-card/server/store';

const owner = '345678901234567890';
const reading = <T>(data: T) => ({ data, fetchedAt: 1_000, attemptedAt: 1_000, state: 'fresh', refreshFailed: false });
const record = (overrides: Partial<CardRecord> = {}): CardRecord => ({
  owner,
  slug: 'AbCdEfGhIjKlMnOp',
  sections: { ...DEFAULT_SECTIONS, ice: true },
  character: { name: "Muad'Dib", pawnId: '42' },
  createdAt: 1,
  updatedAt: 1,
  ...overrides,
});

beforeEach(() => {
  resetPlayerCards();
  resetCardCache();
  boards.solaris.mockResolvedValue(
    reading({
      rows: [
        { id: '7', name: 'Stilgar', bank: '0', coins: '0', stored: '0', balance: '9000000' },
        { id: '42', name: "Muad'Dib", bank: '0', coins: '0', stored: '0', balance: '1234567' },
      ],
      players: 2,
      unreadable: 0,
      truncated: false,
    }),
  );
  boards.pvp.mockResolvedValue(
    reading({
      supported: true,
      entries: [{ rank: 3, name: "muad'dib", kills: 12, deaths: 4 }],
      recentKills: [],
      recordedSince: null,
    }),
  );
  boards.playtime.mockResolvedValue(null);
  boards.holdings.mockResolvedValue(
    reading({
      iceSupported: true,
      basesSupported: true,
      ice: [{ rank: 1, name: "Muad'Dib", carried: 1, stored: 2, total: 3 }],
      builders: [],
      players: 1,
      unreadable: 0,
      truncated: false,
    }),
  );
  boards.fame.mockResolvedValue({
    weeks: [
      {
        weekId: 'w1',
        solaris: [{ place: 1, name: "Muad'Dib", prize: '' }],
        dungeons: [{ place: 2, name: "Muad'Dib", prize: '' }],
      },
    ],
    champions: { solaris: [], dungeons: [] },
    weeksKept: 8,
  });
});

describe('player card', () => {
  it('shows only the chosen figures of the linked character, from cached boards', async () => {
    const view = await buildCardView(record());
    expect(view.character).toBe("Muad'Dib");
    expect(view.stats.map((stat) => [stat.section, stat.value, stat.rank])).toEqual([
      ['solaris', '1,234,567', 2],
      ['pvp', '12 / 4 (3.00)', 3],
      ['ice', '3', 1],
    ]);
    expect(view.hallOfFame).toEqual({ solarisWins: 1, dungeonWins: 0, podiums: 2 });
    expect(cardSummary(view)).toContain('Solari: 1,234,567 (#2 of 2)');

    resetCardCache();
    const fewer = await buildCardView(record({ sections: { ...DEFAULT_SECTIONS, pvp: false, hallOfFame: false } }));
    expect(fewer.stats.map((stat) => stat.section)).toEqual(['solaris']);
    expect(fewer.hallOfFame).toBeNull();
  });

  it('serves a card only at its current link, and nothing once turned off', async () => {
    await saveCard(record());
    expect((await loadPublicCard('AbCdEfGhIjKlMnOp'))?.view.character).toBe("Muad'Dib");
    const slug = newSlug();
    expect(slug).toMatch(/^[A-Za-z0-9]{16}$/);
    await saveCard(record({ slug }), 'AbCdEfGhIjKlMnOp');
    expect(await readCardBySlug('AbCdEfGhIjKlMnOp')).toBeNull();
    expect(await readCardBySlug(slug)).not.toBeNull();
    expect(await loadPublicCard('../etc/passwd')).toBeNull();
    await deleteCard(owner);
    expect(await loadPublicCard(slug)).toBeNull();
  });

  it('groups exact balances without floating point', () => {
    expect(groupDigits('123456789012345678901')).toBe('123,456,789,012,345,678,901');
    expect(groupDigits('-1000')).toBe('-1,000');
    expect(groupDigits('n/a')).toBe('n/a');
  });
});
