/**
 * "Where are my vehicles" on the live map (#165). Browser-safe and pure.
 *
 * The positions come from the verified fleet read (`/api/v2/vehicles/fleet`, `features/vehicles/server/fleet.ts`):
 * every vehicle there was checked against its own permission roster for the member's canonical controller. This card
 * keeps only the vehicles the member *owns* (roster rank 1), never co-owned or shared ones, so only the owner ever sees
 * them here. Stored and in-transit vehicles have no position (the fleet model leaves it null) and are only counted.
 */
import type { FleetReport, FleetVehicle } from '../vehicles/fleet';

/** The Console's map names for each live map (the same names `server/vehicles.ts` accepts). */
const MAP_NAMES: Record<string, readonly string[]> = {
  HaggaBasin: ['haggabasin', 'survival1'],
  DeepDesert: ['deepdesert', 'deepdesert1'],
  PolarSink: ['polarcap', 'polarcap1', 'polarsink'],
};

export function isOnLiveMap(vehicleMap: string | null, mapName: string): boolean {
  const accepted = MAP_NAMES[mapName];
  if (!accepted || !vehicleMap) return false;
  return accepted.includes(vehicleMap.replace(/[\s_-]/g, '').toLowerCase());
}

export type MyVehiclePin = {
  id: string;
  name: string;
  type: string;
  x: number;
  y: number;
  fuelPercent: number | null;
  /** When the position was read from the Console (ISO); the Console reports no per-vehicle time. */
  seenAt: string;
};

export type MyVehiclesView = {
  onMap: MyVehiclePin[];
  /** Owned vehicles deployed on another map. */
  elsewhere: number;
  /** Owned vehicles with no position: stored, in transit, or not reported. */
  noPosition: number;
  /** True when the fleet read could not check every vehicle (limit reached or a check failed). */
  partial: boolean;
  seenAt: string;
};

const owned = (vehicle: FleetVehicle) => vehicle.relationship === 'owner';

export function myVehiclesOnMap(report: FleetReport, mapName: string): MyVehiclesView {
  const mine = report.vehicles.filter(owned);
  const onMap: MyVehiclePin[] = [];
  let elsewhere = 0;
  let noPosition = 0;
  for (const vehicle of mine) {
    if (!vehicle.position) noPosition += 1;
    else if (!isOnLiveMap(vehicle.map, mapName)) elsewhere += 1;
    else
      onMap.push({
        id: vehicle.id,
        name: vehicle.name,
        type: vehicle.type,
        x: vehicle.position.x,
        y: vehicle.position.y,
        fuelPercent: vehicle.fuelPercent,
        seenAt: report.observedAt,
      });
  }
  return {
    onMap,
    elsewhere,
    noPosition,
    partial: report.limited || report.excluded > 0,
    seenAt: report.observedAt,
  };
}
