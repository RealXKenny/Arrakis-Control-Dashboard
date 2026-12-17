import { describe, expect, it } from 'vitest';
import { isOnLiveMap, myVehiclesOnMap } from '../../../src/features/map/my-vehicles';
import type { FleetReport, FleetVehicle } from '../../../src/features/vehicles/fleet';

const vehicle = (over: Partial<FleetVehicle>): FleetVehicle => ({
  id: '1',
  name: 'Sandbike',
  type: 'Sandbike',
  relationship: 'owner',
  conditionPercent: 80,
  conditionEstimated: false,
  fuelPercent: 40,
  components: [],
  componentsLimited: false,
  lifecycle: 'deployed',
  storedAt: null,
  map: 'Survival_1',
  region: null,
  sector: null,
  position: { x: 100, y: 200 },
  ...over,
});
const report = (vehicles: FleetVehicle[], over: Partial<FleetReport> = {}): FleetReport => ({
  vehicles,
  excluded: 0,
  limited: false,
  observedAt: '2027-04-10T12:00:00.000Z',
  ...over,
});

describe('where are my vehicles (#165)', () => {
  it('matches the Console map names of each live map', () => {
    expect(isOnLiveMap('Survival_1', 'HaggaBasin')).toBe(true);
    expect(isOnLiveMap('DeepDesert_1', 'DeepDesert')).toBe(true);
    expect(isOnLiveMap('PolarCap_1', 'PolarSink')).toBe(true);
    expect(isOnLiveMap('DeepDesert_1', 'HaggaBasin')).toBe(false);
    expect(isOnLiveMap(null, 'HaggaBasin')).toBe(false);
  });

  it('shows only owned vehicles with a position on this map, with fuel and when they were seen', () => {
    const view = myVehiclesOnMap(
      report([
        vehicle({ id: '1' }),
        vehicle({ id: '2', relationship: 'co-owner' }),
        vehicle({ id: '3', relationship: 'associate' }),
        vehicle({ id: '4', map: 'DeepDesert_1' }),
        vehicle({ id: '5', position: null, lifecycle: 'stored-backup' }),
        vehicle({ id: '6', fuelPercent: null }),
      ]),
      'HaggaBasin',
    );
    expect(view.onMap.map((pin) => pin.id)).toEqual(['1', '6']);
    expect(view.onMap[0]).toMatchObject({ x: 100, y: 200, fuelPercent: 40, seenAt: '2027-04-10T12:00:00.000Z' });
    expect(view.onMap[1].fuelPercent).toBeNull();
    expect(view.elsewhere).toBe(1);
    expect(view.noPosition).toBe(1);
    expect(view.partial).toBe(false);
  });

  it('says when the read could not check every vehicle', () => {
    expect(myVehiclesOnMap(report([], { excluded: 1 }), 'HaggaBasin').partial).toBe(true);
    expect(myVehiclesOnMap(report([], { limited: true }), 'HaggaBasin').partial).toBe(true);
  });
});
