import { describe, expect, it } from 'vitest';
import { houseSegments, MAX_HOUSE_SEGMENTS } from '../../../src/features/portal/landsraad-bar';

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
