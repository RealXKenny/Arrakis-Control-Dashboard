import { describe, expect, it } from 'vitest';
import { hotSpots, rankExplorers } from '../../src/features/game-records/model';

describe('game database records (#187, #237)', () => {
  it('groups player kills by place and skips unknown maps', () => {
    const spots = hotSpots([
      { map: 'PolarCap_1', x: 0, y: 0 },
      { map: 'PolarCap_1', x: 1, y: 1 },
      { map: 'Dungeon', x: 0, y: 0 },
    ]);
    expect(spots).toHaveLength(1);
    expect(spots[0]).toMatchObject({ map: 'PolarSink', kills: 2 });
  });

  it('ranks explorers and leaves out characters with no name', () => {
    const names = new Map([
      ['1', 'Chani'],
      ['2', 'Stil'],
    ]);
    expect(
      rankExplorers(
        [
          { id: '1', areas: 3 },
          { id: '2', areas: 9 },
          { id: '3', areas: 50 },
        ],
        names,
      ),
    ).toEqual([
      { rank: 1, name: 'Stil', areas: 9 },
      { rank: 2, name: 'Chani', areas: 3 },
    ]);
  });
});
