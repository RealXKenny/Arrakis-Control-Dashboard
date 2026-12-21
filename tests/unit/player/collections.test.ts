import { describe, expect, it } from 'vitest';
import {
  frostbiteStacks,
  specializationTracks,
  storedState,
  summarizeCustomizations,
  summarizeResearch,
} from '../../../src/features/player/collections';
import { normalizeVehicles } from '../../../src/features/vehicles/normalize';
import { fuelGauge } from '../../../src/features/portal/view-model';

describe('character collections', () => {
  it('lists keystones per specialization track', () => {
    const tracks = specializationTracks({
      rows: [
        {
          track_type: 'Combat',
          level: 3,
          keystone_count: 1,
          keystone_total: 2,
          keystones: [
            { name: 'Combat_CombatKeystone_SkillPoint4', owned: true },
            { name: 'Combat_CombatKeystone_SkillPoint8', owned: false },
          ],
        },
        { track_type: 'Sabotage', level: 0, keystone_count: 0, keystone_total: 3 },
      ],
    });
    expect(tracks?.[0]).toMatchObject({ track: 'Combat', level: 3, owned: 1, total: 2 });
    expect(tracks?.[1]).toMatchObject({ owned: 0, total: 3, keystones: [] });
    expect(specializationTracks(null)).toBeNull();
  });

  it('keeps only the unlocked cosmetics', () => {
    const summary = summarizeCustomizations({
      libraryAvailable: true,
      rows: [
        { itemId: 'A', name: 'Suit', group: 'Atreides', status: 'Unlocked', image: '/images/items/A.png' },
        { itemId: 'B', name: 'Mask', group: 'Harkonnen', status: 'Available' },
      ],
    });
    expect(summary).toEqual({
      available: true,
      unlocked: 1,
      catalog: 2,
      items: [{ id: 'A', name: 'Suit', group: 'Atreides', image: '/images/items/A.png' }],
    });
    expect(summarizeCustomizations({ error: 'x' })).toBeNull();
  });

  it('counts research and folds the tab pieces into their group card', () => {
    const summary = summarizeResearch({
      rows: [
        { itemKey: 'RCP_A', unlocked: true },
        { itemKey: 'RCP_B', unlocked: true },
        { itemKey: 'BLD_C', unlocked: false },
      ],
      tabInfo: { name: 'Water Discipline', sections: ['Vehicles'] },
      tabEntries: [
        { itemKey: 'DA_GRP_X', displayName: 'Group', category: 'Vehicles', type: 'Group' },
        { itemKey: 'RCP_A', category: 'Vehicles', stackOf: 'DA_GRP_X' },
        { itemKey: 'RCP_B', category: 'Vehicles', stackOf: 'DA_GRP_X' },
        { itemKey: 'BLD_C', displayName: 'Tower', category: 'Vehicles' },
      ],
    });
    expect(summary?.unlocked).toBe(2);
    expect(summary?.tab?.cards).toEqual([
      { key: 'DA_GRP_X', name: 'Group', section: 'Vehicles', purchased: true, pieces: 2 },
      { key: 'BLD_C', name: 'Tower', section: 'Vehicles', purchased: false, pieces: 0 },
    ]);
  });

  it('reads Frostbite stacks and stored vehicles', () => {
    expect(frostbiteStacks({ frostbiteStacks: 2 })).toBe(2);
    expect(frostbiteStacks({ frostbiteStacks: null })).toBeNull();
    expect(storedState({ lifecycle_state: 'VehicleBackup' })).toBe('backup');
    expect(storedState({ lifecycle_state: 'Travel' })).toBeNull();
    const [vehicle] = normalizeVehicles(
      [
        {
          id: 7,
          type: 'Battle Tank',
          relationship: 'Owner',
          lifecycle_state: 'VehicleRecovery',
          stored_at: '2026-12-06 10:00:00+00',
        },
      ],
      'Paul',
    );
    expect(vehicle).toMatchObject({
      access: 'owned',
      owner: 'Paul',
      stored: 'recovery',
      storedAt: '2026-12-06T10:00:00.000Z',
      image: '/game-art/vehicles/T_UI_IconVehCHTankR_D.png',
    });
  });

  it('shows generator fuel of capacity, marking a floor', () => {
    const gauge = fuelGauge({ fuelCells: 250, generatorFuelCapacity: 998 });
    expect(gauge?.text).toBe('250 / 998 cells');
    expect(gauge?.percent).toBeCloseTo(25.05, 2);
    expect(fuelGauge({ fuelCells: 10, generatorFuelCapacity: 499, generatorFuelCapacityComplete: false })?.text).toBe(
      '10 / 499+ cells',
    );
    expect(fuelGauge({ fuelCells: 10 })).toBeNull();
  });
});
