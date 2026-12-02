import { expect, it } from 'vitest';
import { interpolatePoint, shouldSnap } from '../../../src/features/map/utils/interpolate';

const at = (x: number, extra: Partial<{ partition: number; pawnId: string }> = {}) => ({
  x,
  y: 0,
  z: 0,
  partition: 1,
  pawnId: 'pawn',
  ...extra,
});

it('eases between readings and ends exactly on the last reading (#33)', () => {
  expect(interpolatePoint(at(0), at(1000), 0).x).toBe(0);
  expect(interpolatePoint(at(0), at(1000), 0.5).x).toBe(750);
  expect(interpolatePoint(at(0), at(1000), 1)).toEqual(at(1000));
  expect(interpolatePoint(at(0), at(1000), 3)).toEqual(at(1000));
});

it('snaps on first reading, teleports, partition or character changes', () => {
  expect(shouldSnap(null, at(0))).toBe(true);
  expect(shouldSnap(at(0), at(1000))).toBe(false);
  expect(shouldSnap(at(0), at(60_000))).toBe(true);
  expect(shouldSnap(at(0), at(10, { partition: 2 }))).toBe(true);
  expect(shouldSnap(at(0), at(10, { pawnId: 'other' }))).toBe(true);
});
