import { describe, expect, it } from 'vitest';
import { casinoStats } from '../../../src/features/casino/stats';

describe('casino statistics (#192)', () => {
  it('counts settled rounds only, per game, with the biggest win', () => {
    const stats = casinoStats([
      { game: 'dice', status: 'settled', stake: '100', net: '150' },
      { game: 'dice', status: 'settled', stake: '100', net: '-100' },
      { game: 'mines', status: 'settled', stake: '10', net: '20' },
      { game: 'mines', status: 'open', stake: '10', net: null },
    ]);
    expect(stats).toMatchObject({ rounds: 3, wins: 2, staked: 210n, net: 70n, biggestWin: 150n });
    expect(stats.games.map((game) => [game.game, game.rounds, game.net])).toEqual([
      ['dice', 2, 50n],
      ['mines', 1, 20n],
    ]);
  });
});
