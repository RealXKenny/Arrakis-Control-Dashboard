import { describe, expect, it } from 'vitest';
import { convertReconstruction, quatFromRotator } from '../../../src/features/base-backups/converter/convert';
import {
  backupLayout,
  reconstructionFromBackup,
  rotatorFromQuat,
} from '../../../src/features/base-backups/converter/from-backup';
import type { Reconstruction, TemplateLibrary } from '../../../src/features/base-backups/converter/types';
import { parseConvertOptions, parseReconstruction } from '../../../src/features/base-backups/server/reconstruction';
import seed from '../../../src/features/base-backups/converter/templates.json';

const library = seed as unknown as TemplateLibrary;

const original: Reconstruction = {
  base_id: '77',
  name: 'Storage Base',
  owner_name: 'Tester',
  map: 'HaggaBasin',
  x: 5000,
  y: -7000,
  z: 120,
  instances: [
    { instance_id: 1, building_type: 'Harkonnen_Outpost_Window', x: 10, y: 20, z: 0, rotation: 90 },
    { instance_id: 2, building_type: 'Harkonnen_Outpost_Door_Frame', x: -10, y: 0, z: 0, rotation: -105 },
  ],
  placeables: [
    { placeable_id: '', building_type: 'StorageContainer_Placeable', x: 5, y: 5, z: 1, rx: 0, ry: 45, rz: 0 },
    { placeable_id: '', building_type: 'Windtrap_Placeable', x: -40, y: 12, z: 3, rx: 10, ry: -30, rz: 5 },
  ],
};

/** A real backup of the base above, with a stored item in the storage box and a land claim that is not the totem. */
function realBackup() {
  const { backup } = convertReconstruction(original, library, {
    totemYaw: 200,
    landclaim: { x: 5100, y: -6900, z: 120 },
    now: new Date(0),
  });
  const inventory = backup.entries.find((entry) => entry.kind === 'inv')!;
  backup.entries.push({
    id: 9999,
    kind: 'itm',
    data: { template_id: 'SpiceMelange', stack_size: 500, inventory_id: inventory.id },
  });
  backup.source.counts.items = 1;
  return backup;
}

const rows = (backup: { entries: { kind: string }[] }, kind: string) =>
  backup.entries.filter((entry) => entry.kind === kind);

describe('real base backup to layout', () => {
  it('turns quaternions back into the rotator they were made from', () => {
    for (const [pitch, yaw, roll] of [
      [0, 45, 0],
      [0, -105, 0],
      [10, -30, 5],
      [-20, 170, 30],
    ]) {
      const [x, y, z, w] = quatFromRotator(pitch, yaw, roll);
      const back = rotatorFromQuat({ x, y, z, w });
      expect(back.pitch).toBeCloseTo(pitch, 4);
      expect(back.yaw).toBeCloseTo(yaw, 4);
      expect(back.roll).toBeCloseTo(roll, 4);
    }
  });

  it('reads pieces, placeables, totem facing and land claim, and drops the totem from the placeables', () => {
    const { recon, options } = reconstructionFromBackup(realBackup());
    expect(recon).toMatchObject({ name: 'Storage Base', owner_name: 'Tester', map: 'HaggaBasin', x: 5000, y: -7000 });
    expect(recon.instances.map((i) => [i.building_type, i.x, i.y, Math.round(i.rotation)])).toEqual([
      ['Harkonnen_Outpost_Window', 10, 20, 90],
      ['Harkonnen_Outpost_Door_Frame', -10, 0, -105],
    ]);
    expect(recon.placeables.map((p) => p.building_type)).toEqual(['StorageContainer_Placeable', 'Windtrap_Placeable']);
    expect(recon.placeables[1].rx).toBeCloseTo(10, 4);
    expect(options.totemType).toBe('Totem_Placeable');
    expect(options.totemYaw).toBeCloseTo(200, 4);
    expect(options.landclaim).toEqual({ x: 5100, y: -6900, z: 120 });
  });

  it('rebuilds the base with the storage box placed but empty', () => {
    const layout = reconstructionFromBackup(realBackup());
    const { backup, warnings } = convertReconstruction(
      parseReconstruction(layout.recon),
      library,
      parseConvertOptions(layout.options),
    );
    expect(warnings).toEqual([]);
    expect(rows(backup, 'itm')).toHaveLength(0);
    expect(backup.source.counts.items).toBe(0);
    expect(rows(backup, 'Placeable').map((p: any) => p.data.building_type)).toContain('StorageContainer_Placeable');
    expect(rows(backup, 'inv').length).toBeGreaterThan(0);
    const totem = rows(backup, 'Totem')[0] as any;
    expect(totem.data.landclaim_original_global_location).toEqual([5100, -6900, 120]);
    expect(totem.data.landclaim_original_global_yaw_rotation).toBe(200);
  });

  it('uploads only the layout: items, inventories and actor properties stay in the browser', () => {
    const slim = backupLayout(realBackup()) as { entries: { kind: string; data: any }[] };
    expect(new Set(slim.entries.map((entry) => entry.kind))).toEqual(
      new Set(['act', 'Placeable', 'BuildingInstance', 'Totem', 'BaseBackup']),
    );
    for (const actor of rows(slim, 'act') as any[])
      expect(Object.keys(actor.data).sort()).toEqual(['map', 'transform']);
    expect(reconstructionFromBackup(slim)).toEqual(reconstructionFromBackup(realBackup()));
  });

  it('refuses a backup without a totem', () => {
    const backup = realBackup();
    backup.entries = backup.entries.filter((entry) => entry.kind !== 'Totem');
    expect(() => reconstructionFromBackup(backup)).toThrow(/totem/);
  });
});
