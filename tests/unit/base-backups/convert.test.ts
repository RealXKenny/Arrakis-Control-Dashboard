import { describe, expect, it } from 'vitest';
import {
  BACKUP_NAME_MAX,
  MissingTemplatesError,
  convertReconstruction,
  detectFileKind,
  learnFromBackup,
  missingTypes,
} from '../../../src/features/base-backups/converter/convert';
import type { Reconstruction, TemplateLibrary } from '../../../src/features/base-backups/converter/types';
import seed from '../../../src/features/base-backups/converter/templates.json';

const library = seed as unknown as TemplateLibrary;

function recon(overrides: Partial<Reconstruction> = {}): Reconstruction {
  return {
    base_id: '42',
    name: 'Test Base',
    owner_name: 'Tester',
    map: 'HaggaBasin',
    x: 1000,
    y: -2000,
    z: 300,
    instances: [
      { instance_id: 1, building_type: 'Harkonnen_Outpost_Window', x: 10, y: 20, z: 0, rotation: 90 },
      { instance_id: 2, building_type: 'Harkonnen_Outpost_Door_Frame', x: -10, y: 0, z: 0, rotation: -255 },
    ],
    placeables: [{ building_type: 'Windtrap_Placeable', x: 5, y: 5, z: 1, rx: 0, ry: 45, rz: 0 }],
    ...overrides,
  };
}

const rows = (backup: { entries: { kind: string; id: number; data: any }[] }, kind: string) =>
  backup.entries.filter((entry) => entry.kind === kind);

describe('base backup converter', () => {
  it('tells base downloads, backups and other files apart', () => {
    expect(detectFileKind(recon())).toBe('reconstruction');
    expect(detectFileKind({ format: 'dune-base-backup', entries: [] })).toBe('backup');
    expect(detectFileKind({ instances: [] })).toBe('unknown');
    expect(detectFileKind(null)).toBe('unknown');
  });

  it('builds a backup the Console import accepts: one owner placeholder, linked actors and a totem', () => {
    const { backup, stats, warnings } = convertReconstruction(recon(), library, { now: new Date(0) });
    expect(backup.format).toBe('dune-base-backup');
    expect(backup.ownerPlaceholderTransferId).toBe(1);
    expect(rows(backup, 'act')[0]).toEqual({ id: 1, kind: 'act', data: {} });
    expect(rows(backup, 'BaseBackup')).toHaveLength(1);
    expect(rows(backup, 'Totem')).toHaveLength(1);
    expect(rows(backup, 'itm')).toHaveLength(0);
    expect(stats).toMatchObject({ pieces: 2, placeables: 2 });
    expect(warnings).toEqual(['totem-yaw', 'landclaim']);

    const ids = new Set(backup.entries.map((entry) => entry.id));
    expect(ids.size).toBe(backup.entries.length);
    const actors = new Set(rows(backup, 'act').map((entry) => entry.id));
    for (const kind of ['fgl', 'PermissionActor', 'inv', 'BaseBackupLinkedActor'])
      for (const entry of rows(backup, kind)) expect(actors.has(entry.data.actor_id), kind).toBe(true);
    const linked = new Set(rows(backup, 'BaseBackupLinkedActor').map((entry) => entry.data.actor_id));
    for (const id of actors) if (id !== 1) expect(linked.has(id)).toBe(true);
  });

  it('places pieces at the totem position plus their offsets', () => {
    const { backup } = convertReconstruction(recon(), library);
    const piece = rows(backup, 'BuildingInstance').find((entry) => entry.data.instance_id === 1)!;
    expect(piece.data.transform.slice(0, 3)).toEqual([1010, -1980, 300]);
    expect(piece.data.transform[5]).toBeCloseTo(Math.SQRT1_2);
  });

  it('cuts the backup name to the game limit', () => {
    const { backup } = convertReconstruction(recon({ name: 'A very long base name that the game refuses' }), library);
    expect(backup.source.name.length).toBeLessThanOrEqual(BACKUP_NAME_MAX);
    expect(rows(backup, 'BaseBackup')[0].data.base_backup_name).toBe(backup.source.name);
  });

  it('refuses types it has not learned, including Object prototype names', () => {
    const bad = recon({
      placeables: [
        { building_type: 'constructor', x: 0, y: 0, z: 0 },
        { building_type: 'Imaginary_Placeable', x: 0, y: 0, z: 0 },
      ],
    });
    expect(missingTypes(bad, library).placeables).toEqual(['Imaginary_Placeable', 'constructor']);
    expect(() => convertReconstruction(bad, library)).toThrow(MissingTemplatesError);
  });

  it('learns new types from a backup and keeps the newest game version', () => {
    const { backup } = convertReconstruction(recon(), library, { now: new Date('2030-01-01T00:00:00Z') });
    const renamed = JSON.parse(
      JSON.stringify(backup).replaceAll('Harkonnen_Outpost_Window', 'Harkonnen_Outpost_Window_New'),
    );
    renamed.game = { ...renamed.game, patchesChecksum: 'newer' };
    const learned = learnFromBackup(renamed, library);
    expect(learned.newPieces).toEqual(['Harkonnen_Outpost_Window_New']);
    expect(learned.library.header?.game.patchesChecksum).toBe('newer');
    expect(library.pieces).not.toHaveProperty('Harkonnen_Outpost_Window_New');
  });
});
