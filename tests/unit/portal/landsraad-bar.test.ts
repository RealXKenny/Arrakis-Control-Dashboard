import { describe, expect, it } from 'vitest';
import { houseSegments, landsraadStanding, MAX_HOUSE_SEGMENTS } from '../../../src/features/portal/landsraad-bar';

describe('Landsraad term bar segments', () => {
  it('shows every house of an undecided term as its own empty segment', () => {
    const segments = houseSegments(0, 20, 0);
    expect(segments).toHaveLength(20);
    expect(segments.every(([side, weight]) => side === 'undecided' && weight === 1)).toBe(true);
  });

  it('orders Atreides wins first, undecided houses next and Harkonnen wins last', () => {
    expect(houseSegments(2, 1, 3).map(([side]) => side)).toEqual([
      'atreides',
      'atreides',
      'undecided',
      'harkonnen',
      'harkonnen',
      'harkonnen',
    ]);
  });

  it('falls back to one proportional segment per side on a large board', () => {
    expect(houseSegments(30, MAX_HOUSE_SEGMENTS, 0)).toEqual([
      ['atreides', 30],
      ['undecided', MAX_HOUSE_SEGMENTS],
    ]);
  });

  it('treats negative counts as zero', () => {
    expect(houseSegments(-1, 2, 0)).toEqual([
      ['undecided', 1],
      ['undecided', 1],
    ]);
  });
});

describe('Landsraad standing', () => {
  it('names the house with more houses won and its lead', () => {
    expect(landsraadStanding(20, 0)).toEqual({ kind: 'leading', side: 'atreides', lead: 20 });
    expect(landsraadStanding(4, 9)).toEqual({ kind: 'leading', side: 'harkonnen', lead: 5 });
  });

  it('flips when the other house takes over', () => {
    expect(landsraadStanding(6, 5)).toMatchObject({ side: 'atreides' });
    expect(landsraadStanding(6, 7)).toMatchObject({ side: 'harkonnen' });
  });

  it('calls a level board a tie and an empty one open', () => {
    expect(landsraadStanding(3, 3)).toEqual({ kind: 'tied', seats: 3 });
    expect(landsraadStanding(0, 0)).toEqual({ kind: 'open' });
    expect(landsraadStanding(-2, 0)).toEqual({ kind: 'open' });
  });
});
