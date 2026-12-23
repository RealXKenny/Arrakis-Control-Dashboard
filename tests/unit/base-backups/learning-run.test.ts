import { beforeEach, describe, expect, it, vi } from 'vitest';
import { convertReconstruction } from '../../../src/features/base-backups/converter/convert';
import type { Reconstruction, TemplateLibrary } from '../../../src/features/base-backups/converter/types';
import seed from '../../../src/features/base-backups/converter/templates.json';

const { store, request } = vi.hoisted(() => ({
  store: new Map<string, unknown>(),
  request: vi.fn(),
}));

vi.mock('../../../src/lib/redis/client', () => ({
  getRedisClient: () => ({
    get: async (key: string) => store.get(key) ?? null,
    set: async (key: string, value: unknown, options: { nx?: boolean } = {}) => {
      if (options.nx && store.has(key)) return null;
      store.set(key, value);
      return 'OK';
    },
    eval: async (_script: string, keys: string[]) => store.delete(keys[0]),
  }),
}));
vi.mock('../../../src/config/env', () => ({
  getServerEnv: () => ({ BASE_BACKUP_AUTO_LEARN_MINUTES: 30, LOG_LEVEL: 'ERROR' }),
}));
vi.mock('../../../src/server/integrations/dune', () => ({
  getDuneClient: () => ({ request }),
  warmupDuneClient: async () => ({ request }),
}));
vi.mock('../../../src/server/http', () => ({
  assertSameOrigin: () => undefined,
  requireApiSession: async () => ({ user: { id: 'member-1', username: 'member' }, guildId: 'g', roleIds: [] }),
  json: (body: unknown, status = 200) => Response.json(body, { status }),
}));
vi.mock('../../../src/lib/security/rate-limit', () => ({
  checkRateLimit: async () => ({ allowed: true, storageUnavailable: false }),
}));

import { planRun, readAutoLearnState, runAutoLearn } from '../../../src/features/base-backups/server/auto-learn';
import { resetLibraryMemory, loadLibrary } from '../../../src/features/base-backups/server/library';
import { postConvert } from '../../../src/features/base-backups/server/http';

const HOUR = 3_600_000;
const seedLibrary = () => JSON.parse(JSON.stringify(seed)) as TemplateLibrary;

function recon(pieceType: string, baseId = '42'): Reconstruction {
  return {
    base_id: baseId,
    name: `Base ${baseId}`,
    owner_name: 'Tester',
    map: 'HaggaBasin',
    x: 0,
    y: 0,
    z: 0,
    instances: [{ instance_id: 1, building_type: pieceType, x: 0, y: 0, z: 0, rotation: 0 }],
    placeables: [],
  };
}

/** A real Console-shaped backup of a base built from known pieces. */
const exportOf = (baseId: string) =>
  convertReconstruction(recon('Harkonnen_Outpost_Window', baseId), seedLibrary(), {
    now: new Date('2099-01-01T00:00:00Z'),
  }).backup;

/** The Console: `GET /api/bases` lists the given live bases; export routes answer with a backup. */
function consoleWith(baseIds: string[]) {
  request.mockImplementation(
    async (_method: string, route: string, options: { query?: { sortDirection?: string } }) => {
      if (route === '/api/bases') {
        const ids = options.query?.sortDirection === 'desc' ? [...baseIds].reverse() : baseIds;
        return { rows: ids.map((id) => ({ base_id: Number(id) })), totalCount: ids.length };
      }
      if (route === '/api/base-backups') return { rows: [] };
      const match = /^\/api\/bases\/(\d+)\/export-backup$/.exec(route);
      if (match) return exportOf(match[1]);
      throw new Error(`unexpected ${route}`);
    },
  );
}

const exportedIds = () =>
  request.mock.calls
    .map(([, route]) => /^\/api\/bases\/(\d+)\/export-backup$/.exec(String(route))?.[1])
    .filter(Boolean);

async function run(now: number) {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  try {
    const pending = runAutoLearn(now);
    await vi.runAllTimersAsync();
    return await pending;
  } finally {
    vi.useRealTimers();
  }
}

beforeEach(() => {
  store.clear();
  request.mockReset();
  resetLibraryMemory();
});

describe('base backup learning runs', () => {
  it('plans every base never learned, then every base learned more than six hours ago', () => {
    const now = 100 * HOUR;
    const targets = ['1', '2', '3', '4', '5', '6'].map((id) => ({ key: `live:${id}`, live: true }));
    const learned = { 'live:1': now - 7 * HOUR, 'live:2': now - HOUR, 'live:3': now - 9 * HOUR };
    const failed = { 'live:6': { at: now - HOUR, reason: 'timeout' as const } };
    expect(planRun(targets, learned, failed, { refresh: true, now }).map((t) => t.key)).toEqual([
      'live:4',
      'live:5',
      'live:3',
      'live:1',
    ]);
    expect(planRun(targets, learned, failed, { refresh: false, now }).map((t) => t.key)).toEqual(['live:4', 'live:5']);
  });

  it('downloads every base on the server in one run, not just a few', async () => {
    const ids = ['1', '2', '3', '4', '5', '6', '7', '8'];
    consoleWith(ids);
    const summary = await run(Date.now());
    expect(summary).toMatchObject({ listed: 8, exported: 8, failed: 0, pending: 0 });
    expect(exportedIds().sort()).toEqual(ids);
    const state = await readAutoLearnState();
    expect(Object.keys(state.learned).sort()).toEqual(ids.map((id) => `live:${id}`));
  });

  it('downloads every base again six hours later, and only then', async () => {
    consoleWith(['1', '2']);
    const start = Date.now();
    await run(start);
    request.mockClear();
    expect(await run(start + 31 * 60_000)).toMatchObject({ exported: 0 });
    request.mockClear();
    const state = await readAutoLearnState();
    for (const key of Object.keys(state.learned)) state.learned[key] = start - 7 * HOUR;
    store.set('arrakis:base-backups:auto-learn:v3', state);
    await run(start + 62 * 60_000);
    expect(exportedIds().sort()).toEqual(['1', '2']);
  });

  it('picks up a newly placed base between scheduled runs', async () => {
    consoleWith(['1', '2']);
    const start = Date.now();
    await run(start);
    request.mockClear();
    expect(await run(start + 2 * 60_000)).toEqual({ enabled: 1, due: 0 });
    consoleWith(['1', '2', '3']);
    request.mockClear();
    expect(await run(start + 4 * 60_000)).toMatchObject({ exported: 1 });
    expect(exportedIds()).toEqual(['3']);
  });
});

describe('converting a base with pieces the converter had not loaded yet', () => {
  const convert = (pieceType: string) =>
    postConvert(
      new Request('https://dash.test/api/v2/base-backups/convert', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ file: recon(pieceType) }),
      }),
    );

  it('converts once the stored library knows the pieces, even when the base was read moments ago', async () => {
    await loadLibrary(); // this process still holds the seed library in memory
    const learned = seedLibrary();
    learned.pieces.Mystery_Wall = learned.pieces.Harkonnen_Outpost_Window;
    store.set('arrakis:base-backups:library:v1', JSON.stringify(learned)); // learned by the schedule elsewhere
    store.set('arrakis:base-backups:auto-learn:base:42', String(Date.now())); // base 42 was read minutes ago
    const response = await convert('Mystery_Wall');
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ ok: true, stats: { pieces: 1 } });
    expect(request).not.toHaveBeenCalled();
  });

  it('keeps what was learned when Redis hands the stored library back already decoded', async () => {
    const learned = seedLibrary();
    learned.pieces.Mystery_Wall = learned.pieces.Harkonnen_Outpost_Window;
    store.set('arrakis:base-backups:library:v1', learned); // the real client decodes JSON on read
    expect((await loadLibrary({ fresh: true })).pieces.Mystery_Wall).toBeDefined();
  });

  it('says the base was read and the pieces are not in it, instead of "try again later"', async () => {
    store.set('arrakis:base-backups:library:v1', JSON.stringify(seedLibrary()));
    consoleWith(['42']);
    const response = await convert('Mystery_Wall');
    expect(response.status).toBe(422);
    const body = await response.json();
    expect(body.error).toMatch(/read your base from the server, but these pieces are not in it/);
    expect(body.missing.pieces).toEqual(['Mystery_Wall']);
  });

  it('says it could not read the base when the export fails', async () => {
    store.set('arrakis:base-backups:library:v1', JSON.stringify(seedLibrary()));
    request.mockRejectedValue(new Error('down'));
    const response = await convert('Mystery_Wall');
    expect(response.status).toBe(422);
    expect((await response.json()).error).toMatch(/could not read your base from the server just now/);
  });
});
