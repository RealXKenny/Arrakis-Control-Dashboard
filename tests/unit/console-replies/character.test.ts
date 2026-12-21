import { beforeEach, describe, expect, it, vi } from 'vitest';
import { consoleExamples, consoleReplay } from '../../helpers/console-replies';

const replay = vi.hoisted(() => ({
  client: null as null | ReturnType<typeof import('../../helpers/console-replies').consoleReplay>,
}));
vi.mock('../../../src/lib/assert-server', () => ({}));
vi.mock('../../../src/config/env', async (original) => {
  const actual = await original<typeof import('../../../src/config/env')>();
  return {
    ...actual,
    getServerEnv: () => ({
      ...actual.getServerEnv(),
      NODE_ENV: 'test',
      LOG_LEVEL: 'FATAL',
      DUNE_API_URL: 'https://console.test',
    }),
  };
});
vi.mock('../../../src/lib/redis/client', () => ({ getRedisClient: () => null }));
vi.mock('../../../src/server/read-budget', () => ({ spendReadBudget: async () => ({ allowed: true }) }));
vi.mock('../../../src/server/integrations/dune', async (original) => ({
  ...(await original<typeof import('../../../src/server/integrations/dune')>()),
  getDuneClient: () => replay.client,
}));
vi.mock('../../../src/features/player/server/linked-player', () => ({
  getLinkedPlayer: async () => ({
    linked: true,
    pawnId: 101,
    controllerId: 201,
    characterName: 'Arrakis Demo',
    online: true,
    onlineStatus: 'online',
  }),
}));
vi.mock('../../../src/features/auth/server/session-store', async (original) => ({
  ...(await original<typeof import('../../../src/features/auth/server/session-store')>()),
  saveSession: async () => undefined,
}));

import { loadPlayerProfile } from '../../../src/features/player/server/handler';
import { buildPortalProfile } from '../../../src/features/portal/view-model';
import { characterStats } from '../../../src/features/player/character';
import { readingFromProfile } from '../../../src/features/progression/reading';
import { summarizeCustomizations, summarizeResearch } from '../../../src/features/player/collections';
import { parseBoard, parseRunPage } from '../../../src/features/dungeons/server/leaderboard';
import { freshStatus } from '../../../src/features/solaris/server/prizes';
import { readFleet, readCargo } from '../../../src/features/vehicles/server/fleet';
import { findItems } from '../../../src/features/player/server/item-finder';
import { exportBackup } from '../../../src/features/base-backups/server/auto-learn';
import { normalizeBaseStorage, normalizeBaseWater } from '../../../src/features/player/server/helpers';
import { resetSharedCacheForTests } from '../../../src/lib/cache/shared-cache';
import type { DashboardSession } from '../../../src/features/auth/server/session-store';

const session = {
  guildId: 'g',
  user: { id: 'u', username: 'u' },
  roleIds: [],
  expiresAt: Date.now() + 60_000,
} as unknown as DashboardSession;
const reply = (route: string) => consoleExamples().find((example) => example.route === route)!.reply;
const routes = () => new Set(replay.client!.calls.map((call) => call.route));

beforeEach(() => {
  replay.client = consoleReplay();
  resetSharedCacheForTests();
});

/** The character page, dungeons, bases and vehicles against the example Console replies (#141). */
describe('Console examples: character, dungeons, bases and vehicles', () => {
  it('character profile: every section the portal reads parses', async () => {
    const player = (await loadPlayerProfile(session, 'session-1')) as Record<string, unknown>;
    for (const section of [
      'currency',
      'solaris-coin',
      'factions',
      'intel',
      'specs',
      'progression',
      'vitals',
      'processed-ice',
      'bases',
      'vehicles',
      'inventory',
      'journey',
      'customizations',
      'research-items',
    ])
      expect(routes()).toContain(`GET /api/players/{id}/${section}`);
    expect(routes()).toContain('GET /api/bases/{id}/water');
    expect(routes()).toContain('GET /api/bases/{id}/inventory');
    expect(routes()).toContain('GET /api/players/{id}/dungeons');
    expect(routes()).toContain('GET /api/players/combat');
    expect(routes()).toContain('GET /api/guilds/{id}/members');

    const details = player.details as Record<string, unknown>;
    // A section that failed to read is null; none of them may fail against the examples.
    for (const [name, value] of Object.entries(details)) if (name !== 'guild') expect(value, name).not.toBeNull();
    expect(details.guild).toMatchObject({ name: 'Crimson Skies' });

    const portal = buildPortalProfile(player);
    expect(portal.character).toMatchObject({ name: 'Arrakis Demo', level: 100, intel: expect.anything() });
    expect(portal.bases).toEqual([expect.objectContaining({ id: '7001', name: 'Stronghold One' })]);
    expect(portal.vehicles).toEqual([expect.objectContaining({ id: '8001', name: 'Sandbike', access: 'owned' })]);

    const stats = characterStats(details);
    expect(stats).toMatchObject({
      health: { value: 150, max: 150 },
      hydration: { value: 82, max: 100 },
      processedIce: 40,
      dungeonRuns: 12,
    });
    expect(stats.combat).not.toBeNull();
    expect(stats.playtimeSeconds).toEqual(expect.any(Number));

    const reading = readingFromProfile(portal, '2026-12-17T00:00:00.000Z');
    expect(reading).toMatchObject({
      level: '100',
      xp: '100000',
      unspentSkillPoints: '2',
      credit: '12533085',
      pocket: '2500',
      journey: { story: 1, contract: 1, codex: 0, tutorial: 1 },
      schematics: ['Sandbike Schematic'],
      bases: [{ id: '7001', name: 'Stronghold One' }],
      vehicles: [{ id: '8001', name: 'Sandbike' }],
    });
    expect(reading.specs).toEqual([
      { name: 'Combat', value: '5' },
      { name: 'Gathering', value: '3' },
    ]);
    expect(reading.factions).toEqual(expect.arrayContaining([{ name: 'Atreides', value: '120' }]));
  });

  it('collections: unlocked cosmetics and the Water Discipline tab', () => {
    expect(summarizeCustomizations(reply('GET /api/players/{id}/customizations'))).toMatchObject({
      available: true,
      unlocked: 1,
      catalog: 2,
      items: [{ id: 'Cosmetic_Stillsuit_Red', name: 'Crimson Stillsuit', group: 'Armor' }],
    });
    const research = summarizeResearch(reply('GET /api/players/{id}/research-items'))!;
    expect(research).toMatchObject({ unlocked: 2, total: 4 });
    // The Windtrap card counts as researched because its only stacked recipe is.
    expect(research.tab?.cards).toEqual([
      { key: 'WD_Literjon', name: 'Literjon', section: 'Basics', purchased: true, pieces: 0 },
      { key: 'WD_Windtrap', name: 'Windtrap', section: 'Advanced', purchased: true, pieces: 1 },
    ]);
  });

  it('base water and storage meters', () => {
    expect(normalizeBaseWater(reply('GET /api/bases/{id}/water'))).toMatchObject({
      available: true,
      volume: 6000,
      maxVolume: 10000,
      bloodVolume: 200,
      bloodMaxVolume: 1000,
    });
    expect(normalizeBaseStorage(reply('GET /api/bases/{id}/inventory'))).toMatchObject({
      available: true,
      used: 2,
      max: 60,
    });
  });

  it('dungeon leaderboard and run pages', () => {
    const board = parseBoard(reply('GET /api/dungeons/leaderboard'));
    expect(board.supported).toBe(true);
    expect(board.records.map((record) => record.runCount)).toEqual([4, 2]);
    const page = parseRunPage(reply('GET /api/dungeons/runs'));
    expect(page).toMatchObject({ page: 0, pageSize: 25, totalCount: 2, totalRuns: 2 });
    expect(page.runs[1]!.party).toEqual([{ name: 'Arrakis Demo' }, { name: null }]);
  });

  it('prize payments read the live online status', async () => {
    expect(await freshStatus('101')).toBe('Offline');
    expect(routes()).toEqual(new Set(['GET /api/players/{id}']));
  });

  it('vehicle fleet and cargo: roster rank checked before anything is shown', async () => {
    const fleet = await readFleet(session);
    expect(fleet.excluded).toBe(0);
    expect(fleet.vehicles).toEqual([expect.objectContaining({ id: '8001', name: 'Sandbike' })]);
    const cargo = await readCargo(session, '8001');
    expect(cargo).toMatchObject({ vehicleId: '8001' });
    expect(routes()).toEqual(
      new Set([
        'GET /api/players/{id}/vehicles',
        'GET /api/vehicles/{id}/permissions',
        'GET /api/vehicles/{id}/storage',
      ]),
    );
  });

  it('item finder: character, base containers the rank may open, and vehicle cargo', async () => {
    const found = await findItems(session, 'spice');
    const locations = found.items.map((item) => item.location);
    expect(locations).toEqual([
      expect.stringContaining('Character · Backpack'),
      expect.stringContaining('Base Stronghold One #7001 · Storage Container #7201'),
    ]);
    // 7202 reports access 0, so it is never opened.
    expect(replay.client!.calls.map((call) => call.path)).not.toContain('/api/bases/7001/containers/7202');
    expect(found.sources.every((source) => source.status !== 'unavailable')).toBe(true);
    expect(routes()).toEqual(
      new Set([
        'GET /api/players/{id}/inventory',
        'GET /api/players/{id}/bases',
        'GET /api/players/{id}/vehicles',
        'GET /api/bases/{id}/permissions',
        'GET /api/bases/{id}/child-access',
        'GET /api/bases/{id}/inventory',
        'GET /api/bases/{id}/containers/{id}',
        'GET /api/vehicles/{id}/permissions',
        'GET /api/vehicles/{id}/storage',
      ]),
    );
  });

  it('base backup exports are recognised as backups', async () => {
    for (const route of ['/api/bases/7001/export-backup', '/api/base-backups/12/export'])
      expect(await exportBackup(route)).toEqual({ backup: expect.objectContaining({ format: 'dune-base-backup' }) });
  });
});
