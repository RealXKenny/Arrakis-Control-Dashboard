import { describe, expect, it, vi } from 'vitest';

vi.mock('../../../src/lib/assert-server', () => ({}));
vi.mock('../../../src/server/integrations/dune', () => ({ getDuneClient: vi.fn() }));

import { crawlFactionSplit, factionSide, parseStoredSplit } from '../../../src/features/factions/server/split';
import { factionShares } from '../../../src/features/factions/model';

const standing = (atreides: number, harkonnen: number) => ({
  capabilities: { factions: true },
  rows: [
    { faction_id: 1, faction_name: 'Atreides', reputation_amount: atreides },
    { faction_id: 2, faction_name: 'Harkonnen', reputation_amount: harkonnen },
  ],
});

describe('factionSide', () => {
  it('picks the House with more reputation', () => {
    expect(factionSide(standing(500, 20))).toBe('atreides');
    expect(factionSide(standing(0, 3))).toBe('harkonnen');
  });

  it('counts no reputation or a tie as neutral', () => {
    expect(factionSide(standing(0, 0))).toBe('unaligned');
    expect(factionSide(standing(40, 40))).toBe('unaligned');
    expect(factionSide({ capabilities: { factions: true }, rows: [] })).toBe('unaligned');
  });

  it('uses the Console numbering when factions carry no names', () => {
    expect(
      factionSide({
        capabilities: { factions: true },
        rows: [{ faction_id: 2, faction_name: '', reputation_amount: 9 }],
      }),
    ).toBe('harkonnen');
  });

  it('rejects unusable readings', () => {
    expect(factionSide({ capabilities: { factions: false } })).toBeNull();
    expect(factionSide(null)).toBeNull();
  });
});

describe('crawlFactionSplit', () => {
  it('counts every listed character once', async () => {
    const readings: Record<string, unknown> = {
      '11': standing(10, 0),
      '12': standing(0, 10),
      '13': standing(0, 0),
      '14': { capabilities: { factions: false } },
    };
    const request = vi.fn(async (_method: string, path: string) => {
      if (path === '/api/players')
        return { rows: ['11', '12', '13', '14', '11'].map((id) => ({ actor_id: id })), totalCount: 5 };
      return readings[path.split('/')[3]!];
    });
    expect(await crawlFactionSplit({ request } as never)).toEqual({
      atreides: 1,
      harkonnen: 1,
      unaligned: 1,
      unknown: 1,
      truncated: false,
    });
  });

  it('refuses to cache when no character has a faction reading', async () => {
    const request = vi.fn(async (_method: string, path: string) =>
      path === '/api/players' ? { rows: [{ actor_id: '11' }], totalCount: 1 } : { capabilities: { factions: false } },
    );
    await expect(crawlFactionSplit({ request } as never)).rejects.toThrow();
  });
});

describe('stored readings and shares', () => {
  it('validates the stored shape', () => {
    const split = { atreides: 1, harkonnen: 2, unaligned: 3, unknown: 0, truncated: false };
    expect(parseStoredSplit(split)).toEqual(split);
    expect(() => parseStoredSplit({ ...split, atreides: -1 })).toThrow();
  });

  it('shares always add up to 100', () => {
    const shares = factionShares({ atreides: 1, harkonnen: 1, unaligned: 1 });
    expect(shares.atreides + shares.harkonnen + shares.unaligned).toBe(100);
    expect(factionShares({ atreides: 0, harkonnen: 0, unaligned: 0 })).toEqual({
      atreides: 0,
      unaligned: 0,
      harkonnen: 0,
    });
  });
});
