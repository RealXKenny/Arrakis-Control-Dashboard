import { describe, expect, it } from 'vitest';
import { learnFromBackup, convertReconstruction } from '../../../src/features/base-backups/converter/convert';
import {
  describeFailure,
  exportFailure,
  failureSummary,
  pickTargets,
} from '../../../src/features/base-backups/server/auto-learn';
import { consoleError } from '../../../src/server/integrations/dune';
import { DuneConsoleApiError, parseProviderResponse } from '../../../src/server/integrations/dunedocker/transport';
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

  it('waits before retrying a base whose export failed, longer when it has no owner', () => {
    const now = 100 * 3_600_000;
    const targets = [
      { key: 'live:1', live: true },
      { key: 'live:2', live: true },
      { key: 'live:3', live: true },
      { key: 'live:4', live: true },
    ];
    const failed = {
      'live:1': { at: now - 3_600_000, reason: 'missing-scope' as const },
      'live:2': { at: now - 7 * 3_600_000, reason: 'timeout' as const },
      'live:3': { at: now - 7 * 3_600_000, reason: 'no-owner' as const },
    };
    expect(pickTargets(targets, {}, 5, failed, now).map((t) => t.key)).toEqual(['live:4', 'live:2']);
  });

  it('names why an export failed', () => {
    expect(exportFailure(new DuneConsoleApiError(undefined, 403))).toBe('missing-scope');
    expect(exportFailure(new DuneConsoleApiError(undefined, 409, 'no_owner'))).toBe('no-owner');
    expect(exportFailure(new DuneConsoleApiError(undefined, 200, 'response_too_large'))).toBe('too-large');
    expect(exportFailure(new DuneConsoleApiError(undefined, 0, 'timeout'))).toBe('timeout');
    expect(exportFailure(new Error('x'))).toBe('failed');
    expect(failureSummary(['no-owner', 'missing-scope', 'no-owner'])).toMatch(
      /^2 × The base has no owner.*1 × The Console API key lacks/,
    );
  });

  it('keeps what the Console answered so an administrator sees the real status and text', () => {
    const error = consoleError(500, {
      ok: false,
      error: 'function dune._character_transfer_data_table_save() does not exist\n',
    });
    expect(error.status).toBe(500);
    expect(error.code).toBeNull();
    expect(error.detail).toBe('function dune._character_transfer_data_table_save() does not exist');
    expect(exportFailure(error)).toBe('console-error');
    expect(describeFailure(error)).toBe('HTTP 500: function dune._character_transfer_data_table_save() does not exist');
    const conflict = consoleError(409, { ok: false, code: 'no_owner', error: 'x'.repeat(500) });
    expect(conflict.code).toBe('no_owner');
    expect(conflict.detail).toHaveLength(300);
    expect(
      describeFailure({ status: 403, code: null, detail: 'API key scope does not cover bases:export-backup' }),
    ).toBe('HTTP 403: API key scope does not cover bases:export-backup');
    expect(describeFailure({ status: null, code: null, detail: null })).toBeNull();
  });

  it('reads replies past the ordinary 16 MiB cap only when asked', async () => {
    const big = () => new Response('{}', { headers: { 'Content-Length': String(17 * 1024 * 1024) } });
    await expect(parseProviderResponse(big())).rejects.toThrow('Response body exceeded limit');
    const ok = new Response('{"format":"dune-base-backup","entries":[]}');
    expect(await parseProviderResponse(ok, 256 * 1024 * 1024)).toMatchObject({ format: 'dune-base-backup' });
  });
});
