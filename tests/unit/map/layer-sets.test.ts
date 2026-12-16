import { describe, expect, it } from 'vitest';
import {
  applyLayerSetAction,
  LAYER_SET_LIMITS,
  layerSetActionSchema,
  legendFromSet,
  type LayerSet,
} from '../../../src/features/map/layer-sets';

let n = 0;
const ctx = {
  now: Date.parse('2027-03-02T10:00:00Z'),
  newId: () => `00000000-0000-4000-8000-${String(++n).padStart(12, '0')}`,
};
const save = (sets: LayerSet[], name: string, disabled: Record<string, boolean> = {}, id?: string) =>
  applyLayerSetAction(
    sets,
    { action: 'save', revision: null, name, map: 'DeepDesert', disabled, ...(id ? { id } : {}) },
    ctx,
  );

describe('saved map layer sets (#144)', () => {
  it('saves up to five sets, keeping only switched-off layers', () => {
    let sets = save([], 'Spice and worms', { storage: true, spice: false, 'elevation-lines': true });
    expect(sets[0]).toMatchObject({
      name: 'Spice and worms',
      map: 'DeepDesert',
      disabled: { storage: true, 'elevation-lines': true },
    });
    for (let index = 1; index < LAYER_SET_LIMITS.sets; index += 1) sets = save(sets, `Set ${index}`);
    expect(sets).toHaveLength(5);
    expect(() => save(sets, 'One too many')).toThrow(/up to 5/);
    // Overwriting is allowed when full.
    const updated = save(sets, 'Renamed', { ore: true }, sets[0]!.id);
    expect(updated[0]).toMatchObject({ name: 'Renamed', disabled: { ore: true } });
    expect(applyLayerSetAction(updated, { action: 'delete', revision: null, id: sets[0]!.id }, ctx)).toHaveLength(4);
    expect(() => applyLayerSetAction([], { action: 'delete', revision: null, id: sets[0]!.id }, ctx)).toThrow(
      /no longer/,
    );
  });

  it('applies a set to every layer the map lists and ignores layers it no longer has', () => {
    const next = legendFromSet({ disabled: { storage: true, removed_layer: true } }, ['storage', 'spice', 'worm']);
    expect(next).toEqual({ storage: true, spice: false, worm: false });
  });

  it('validates input strictly', () => {
    const base = {
      action: 'save',
      revision: null,
      name: ' Base\u0007 run ',
      map: 'HaggaBasin',
      disabled: { 'vehicle:sandbike': true },
    };
    expect(layerSetActionSchema.parse(base)).toMatchObject({ name: 'Base run' });
    expect(layerSetActionSchema.safeParse({ ...base, map: 'Arrakeen' }).success).toBe(false);
    expect(layerSetActionSchema.safeParse({ ...base, name: '   ' }).success).toBe(false);
    expect(layerSetActionSchema.safeParse({ ...base, name: 'x'.repeat(41) }).success).toBe(false);
    expect(layerSetActionSchema.safeParse({ ...base, disabled: { '<script>': true } }).success).toBe(false);
    const many = Object.fromEntries(Array.from({ length: 301 }, (_, index) => [`layer${index}`, true]));
    expect(layerSetActionSchema.safeParse({ ...base, disabled: many }).success).toBe(false);
    expect(layerSetActionSchema.safeParse({ ...base, extra: 1 }).success).toBe(false);
  });
});
