import { describe, expect, it } from 'vitest';
import { parseReconstruction } from '../../../src/features/base-backups/server/reconstruction';

const base = {
  base_id: '7',
  name: 'Base',
  map: 'HaggaBasin',
  x: 0,
  y: 0,
  z: 0,
  instances: [{ instance_id: 1, building_type: 'Harkonnen_Outpost_Window', x: 0, y: 0, z: 0, rotation: 0 }],
  placeables: [],
};

describe('base download parsing', () => {
  it('accepts a real-shaped download', () => {
    expect(parseReconstruction(base).instances).toHaveLength(1);
  });
  it('rejects odd type names, non-finite numbers, repeats and empty bases', () => {
    const piece = base.instances[0];
    expect(() => parseReconstruction({ ...base, instances: [{ ...piece, building_type: '__proto__' }] })).toThrow();
    expect(() => parseReconstruction({ ...base, x: Number.NaN })).toThrow();
    expect(() => parseReconstruction({ ...base, instances: [piece, piece] })).toThrow();
    expect(() => parseReconstruction({ ...base, instances: [] })).toThrow();
  });
});
