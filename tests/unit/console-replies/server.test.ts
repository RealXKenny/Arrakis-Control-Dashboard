import { beforeEach, describe, expect, it, vi } from 'vitest';
import { consoleReplay, consoleExamples } from '../../helpers/console-replies';

const replay = vi.hoisted(() => ({
  client: null as null | ReturnType<typeof import('../../helpers/console-replies').consoleReplay>,
}));
vi.mock('../../../src/lib/assert-server', () => ({}));
vi.mock('../../../src/config/env', () => ({
  getServerEnv: () => ({
    NODE_ENV: 'test',
    LOG_LEVEL: 'FATAL',
    DUNE_API_URL: 'https://console.test',
    DUNE_API_KEY: 'test-key',
  }),
}));
vi.mock('../../../src/lib/redis/client', () => ({ getRedisClient: () => null }));
vi.mock('../../../src/server/integrations/dune', async (original) => ({
  ...(await original<typeof import('../../../src/server/integrations/dune')>()),
  getDuneClient: () => replay.client,
}));

import { readCapabilities } from '../../../src/features/monitoring/server/capabilities';
import { projectRestartQueue } from '../../../src/features/monitoring/restart-queue';
import { projectRestartHistory } from '../../../src/features/monitoring/restart-history';
import { projectBackupStatus } from '../../../src/features/monitoring/backup-status';
import { projectDatabaseBackups, projectSystemBackups } from '../../../src/features/monitoring/backup-evidence';
import { gameComponents } from '../../../src/features/server-status/server/checks';
import { worldReading } from '../../../src/features/portal/world';
import { landsraadObservation } from '../../../src/features/guilds/landsraad-campaign';
import { parseDecrees, parseTerms } from '../../../src/features/portal/landsraad-history';
import { loadItemCatalog } from '../../../src/features/seasons/server/item-catalog';
import { loadServerConfig } from '../../../src/features/server-config/server/load-server-config';
import { resetSharedCacheForTests } from '../../../src/lib/cache/shared-cache';

const reply = (route: string) => consoleExamples().find((example) => example.route === route)!.reply;

beforeEach(() => {
  replay.client = consoleReplay();
  resetSharedCacheForTests();
});

/** Server, monitoring and Landsraad readers against the example Console replies (#141). */
describe('Console examples: server and monitoring', () => {
  it('every staff capability probe recognises its reply', async () => {
    const readings = await readCapabilities();
    expect(readings).toHaveLength(13);
    expect(readings.filter((reading) => reading.state !== 'available')).toEqual([]);
  });

  it('server status: overall line, map servers, services and the Funcom server list', () => {
    const components = gameComponents(reply('GET /api/server/status'));
    expect(components.map((component) => [component.id, component.state])).toEqual([
      ['game-server', 'operational'],
      ['maps', 'operational'],
      ['database', 'operational'],
      ['rabbitmq', 'operational'],
      ['text-router', 'operational'],
      ['director', 'operational'],
      ['gateway', 'operational'],
      ['funcom', 'operational'],
    ]);
  });

  it('restart queue and history, without operator details', () => {
    expect(projectRestartQueue(reply('GET /api/server/restart-queue'))).toEqual([
      { id: 'restart-1', status: 'counting', target: 'map', mapLabel: 'Hagga Basin', restartAt: 1797500000000 },
    ]);
    const history = projectRestartHistory(reply('GET /api/server/restart-history'));
    expect(history).toHaveLength(1);
    expect(JSON.stringify(history)).not.toContain('private');
  });

  it('backup status and inventories', () => {
    expect(projectBackupStatus(reply('GET /api/backups/system/auto'))).toMatchObject({
      enabled: true,
      intervalHours: 24,
      lastResult: 'success',
      nextRun: '2026-12-17T03:10:00.000Z',
    });
    expect(projectDatabaseBackups(reply('GET /api/backups'))).toEqual([
      { createdAt: '2026-12-16T03:00:00.000Z', reportedCreated: null, automatic: true, kind: 'database' },
    ]);
    expect(projectSystemBackups(reply('GET /api/backups/system'))?.[0]).toMatchObject({
      reportedCreated: '2026-12-16 03:10',
      automatic: true,
    });
  });

  it('health check used to warm the client', () => {
    // `warmupDuneClient` only needs a JSON answer that is not `ok: false` (the client's failure rule).
    expect(reply('GET /api/health')).toMatchObject({ ok: true });
  });

  it('Landsraad: the Portal council card, guild campaign tasks, past terms and decrees', () => {
    const council = worldReading('HaggaBasin', null, null, reply('GET /api/admin/landsraad')).council;
    expect(council).toMatchObject({ term: '12', decided: 1, total: 2, atreides: 1, reigning: 'atreides' });
    expect(council?.activeDecree).toBe('Spice Yield');
    const observation = landsraadObservation(reply('GET /api/admin/landsraad'), Date.now());
    expect(observation).toMatchObject({ status: 'ok', termId: '12', unidentified: 0 });
    expect(observation.status === 'ok' && observation.tasks).toHaveLength(2);
    expect(parseTerms(reply('GET /api/admin/landsraad/terms'))?.[0]).toMatchObject({
      number: 12,
      current: true,
      reigning: 'Atreides',
      housesCompleted: 1,
    });
    expect(parseDecrees(reply('GET /api/admin/landsraad/decrees'))?.map((decree) => decree.name)).toEqual([
      'DA_Decree_SpiceYield',
      'DA_Decree_WaterDiscipline',
    ]);
  });

  it('item catalog for season rewards', async () => {
    const catalog = await loadItemCatalog();
    expect(catalog?.items.map((item) => item.id)).toEqual(['SpiceMelange', 'MTX_Fixture_Skin']);
  });

  it('server settings page: schema, values and client ini files, without the login password', async () => {
    const config = await loadServerConfig();
    expect(config?.server?.find((setting) => setting.id === 'sandworm_enabled')).toMatchObject({ value: '1' });
    expect(config?.gameplay?.find((setting) => setting.id === 'durability_damage_multiplier')).toMatchObject({
      value: '0.5',
      changed: true,
    });
    expect(config?.clientEngine).toContain('Vehicle.MaxVehiclesPerPlayer=100');
    expect(JSON.stringify(config)).not.toContain('hunter2');
  });
});
