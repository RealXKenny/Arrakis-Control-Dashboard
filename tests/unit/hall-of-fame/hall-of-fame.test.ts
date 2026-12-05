import { describe, expect, it, vi } from 'vitest';

const weeks = vi.hoisted(() => ({ solaris: new Map<string, unknown>(), dungeons: new Map<string, unknown>() }));
vi.mock('../../../src/features/solaris/server/weekly', async (original) => ({
  ...(await original<typeof import('../../../src/features/solaris/server/weekly')>()),
  loadWeek: async (id: string) => weeks.solaris.get(id) ?? null,
}));
vi.mock('../../../src/features/dungeons/server/weekly', () => ({
  loadDungeonWeek: async (id: string) => weeks.dungeons.get(id) ?? null,
}));

import { readHallOfFame, tallyChampions } from '../../../src/features/hall-of-fame/server/hall-of-fame';

const NOW = Date.parse('2026-12-05T08:00:00Z'); // a Saturday; this week started 2026-11-30

describe('hall of fame', () => {
  it('ranks champions by wins, then podiums, counting a renamed character once', () => {
    const champions = tallyChampions([
      [
        { place: 1, id: '1', name: 'Vox', prize: '0' },
        { place: 2, id: '2', name: 'Chani', prize: '0' },
      ],
      [
        { place: 1, id: '2', name: 'Chani', prize: '0' },
        { place: 2, id: '1', name: 'Vox', prize: '0' },
      ],
      [{ place: 1, id: '1', name: 'Vox Renamed', prize: '0' }],
      [{ place: 3, id: '3', name: 'Stilgar', prize: '0' }],
    ]);
    expect(champions).toEqual([
      { name: 'Vox', wins: 2, podiums: 3 },
      { name: 'Chani', wins: 1, podiums: 2 },
    ]);
  });

  it('lists closed weeks newest first with podiums only, and no player ids', async () => {
    weeks.solaris.set('2026-11-23', {
      closed: {
        at: 1,
        winners: [
          { place: 2, id: '7', name: 'Chani', gain: '50', prize: '100' },
          { place: 1, id: '8', name: 'Vox', gain: '90', prize: '200' },
          { place: 4, id: '9', name: 'Jamis', gain: '1', prize: '0' },
        ],
      },
    });
    weeks.dungeons.set('2026-11-16', {
      closed: { at: 1, winners: [{ place: 1, id: '7', name: 'Chani', runs: 12, prize: '0' }] },
    });
    weeks.solaris.set('2026-11-09', { closed: null });
    const hall = await readHallOfFame(NOW);
    expect(hall.weeks.map((week) => week.weekId)).toEqual(['2026-11-23', '2026-11-16']);
    expect(hall.weeks[0]!.solaris.map((winner) => winner.name)).toEqual(['Vox', 'Chani']);
    expect(hall.weeks[1]!.dungeons[0]).toEqual({ place: 1, name: 'Chani', prize: '0', runs: 12 });
    expect(hall.champions.dungeons).toEqual([{ name: 'Chani', wins: 1, podiums: 1 }]);
    expect(JSON.stringify(hall)).not.toMatch(/"id"/);
  });
});
