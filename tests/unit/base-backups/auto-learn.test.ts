import { describe, expect, it } from 'vitest';
import { learnFromBackup, convertReconstruction } from '../../../src/features/base-backups/converter/convert';
import { pickTargets } from '../../../src/features/base-backups/server/auto-learn';
import type { TemplateLibrary } from '../../../src/features/base-backups/converter/types';
import seed from '../../../src/features/base-backups/converter/templates.json';

const library = seed as unknown as TemplateLibrary;

describe('base backup converter automatic learning', () => {
  it('exports bases never learned first, then the longest ago, live before picked-up', () => {
    const targets = [
      { key: 'live:1', live: true },
      { key: 'live:2', live: true },
      { key: 'backup:3', live: false },
      { key: 'live:4', live: true },
    ];
    const learned = { 'live:1': 300, 'live:2': 100 };
    expect(pickTargets(targets, learned, 3).map((t) => t.key)).toEqual(['live:4', 'backup:3', 'live:2']);
  });

  it('lets only live exports move the game version forward', () => {
    const { backup } = convertReconstruction(
      {
        base_id: '1',
        name: 'Old',
        map: 'HaggaBasin',
        x: 0,
        y: 0,
        z: 0,
        instances: [{ instance_id: 1, building_type: 'Harkonnen_Outpost_Window', x: 0, y: 0, z: 0, rotation: 0 }],
        placeables: [],
      },
      library,
      { now: new Date('2099-01-01T00:00:00Z') },
    );
    backup.game = { ...backup.game, build: 'older-build' };
    expect(learnFromBackup(backup, library, { updateHeader: false }).library.header?.game.build).toBe(
      library.header?.game.build,
    );
    expect(learnFromBackup(backup, library).library.header?.game.build).toBe('older-build');
  });
});
