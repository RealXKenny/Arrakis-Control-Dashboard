import { describe, expect, it } from 'vitest';
import { parseDecrees, parseHistory, parseTerms } from '../../../src/features/portal/landsraad-history';

describe('Landsraad history', () => {
  const terms = {
    capabilities: { landsraad: true, terms: true },
    terms: [
      {
        number: 17,
        current: true,
        startTime: '2026-12-01 00:00:00+00',
        endTime: null,
        testTerm: false,
        reigningFaction: 'Atreides',
        activeDecree: 'ExperienceRateIncrease',
        electedDecree: '',
        winningFaction: '',
        houseCount: 2,
        housesCompleted: 1,
        factions: [{ name: 'Atreides', progress: 1200, housesWon: 1 }],
        houses: [{ name: 'Alexin', completed: true, winningFaction: 'Atreides' }],
      },
      { number: 'x' },
    ],
  };

  it('reads earlier terms by name and number only', () => {
    const [term, ...rest] = parseTerms(terms)!;
    expect(rest).toEqual([]);
    expect(term).toMatchObject({
      number: 17,
      current: true,
      startTime: '2026-12-01T00:00:00.000Z',
      reigning: 'Atreides',
      activeDecree: 'ExperienceRateIncrease',
      houses: [{ name: 'Alexin', completed: true, winner: 'Atreides' }],
    });
    expect(parseTerms({ capabilities: { landsraad: false }, terms: [] })).toBeNull();
  });

  it('reads the decree pool and accepts its own stored shape again', () => {
    const decrees = parseDecrees({ decrees: [{ name: 'MeleeDamageIncreased', weight: 2, inRotation: true }, {}] });
    expect(decrees).toEqual([
      { name: 'MeleeDamageIncreased', weight: 2, disabled: false, inRotation: true, active: false, elected: false },
    ]);
    const stored = { terms: parseTerms(terms), decrees };
    expect(parseHistory(JSON.parse(JSON.stringify(stored)))).toEqual(stored);
    expect(parseHistory({ terms: null, decrees: null })).toBeUndefined();
  });
});
