import { beforeEach, describe, expect, it, vi } from 'vitest';
import { consoleReplay, consoleExamples } from '../../helpers/console-replies';

const replay = vi.hoisted(() => ({
  client: null as null | ReturnType<typeof import('../../helpers/console-replies').consoleReplay>,
}));
vi.mock('../../../src/lib/assert-server', () => ({}));
vi.mock('../../../src/config/env', () => ({
  getServerEnv: () => ({ NODE_ENV: 'test', LOG_LEVEL: 'FATAL', DUNE_API_URL: 'https://console.test' }),
}));
vi.mock('../../../src/lib/redis/client', () => ({ getRedisClient: () => null }));
vi.mock('../../../src/server/read-budget', () => ({ spendReadBudget: async () => ({ allowed: true }) }));
vi.mock('../../../src/server/integrations/dune', async (original) => ({
  ...(await original<typeof import('../../../src/server/integrations/dune')>()),
  getDuneClient: () => replay.client,
}));
vi.mock('../../../src/features/player/server/linked-player', () => ({
  getLinkedPlayer: async () => ({ linked: true, pawnId: 101, controllerId: 201, characterName: 'Arrakis Demo' }),
}));

import { loadMapData } from '../../../src/features/map/server/load-map';
import { matchLivePlayer } from '../../../src/features/map/server/live-player';
import { parseHubPoi } from '../../../src/features/map/server/hub-poi';
import { normalizeRealtime } from '../../../src/features/map/utils/realtime';
import { readDeepDesertStatus } from '../../../src/features/expeditions/server/deep-desert';
import { worldReading } from '../../../src/features/portal/world';
import { totalPlayHours } from '../../../src/features/portal/population';
import { readOnlineCount } from '../../../src/features/portal/server/population';
import { resetSharedCacheForTests } from '../../../src/lib/cache/shared-cache';
import type { DashboardSession } from '../../../src/features/auth/server/session-store';

const session = { guildId: 'g', user: { id: 'u', username: 'u' }, roleIds: [], expiresAt: Date.now() + 60_000 };
const reply = (route: string) => consoleExamples().find((example) => example.route === route)!.reply;

beforeEach(() => {
  replay.client = consoleReplay();
  resetSharedCacheForTests();
});

/** Live map and world readers against the example Console replies (#141). */
describe('Console examples: map and world', () => {
  it('live map: markers, the member’s bases, vehicles and who is online', async () => {
    const result = await loadMapData(session as DashboardSession, 'HaggaBasin');
    expect(result.status).toBe(200);
    const markers = result.body.markers as Array<{ id: string; type: string }>;
    expect(markers.map((marker) => marker.type)).toEqual(expect.arrayContaining(['base', 'spice_active', 'poi']));
    expect(markers.some((marker) => marker.type === 'vehicle')).toBe(true);
    expect(result.body.map).toMatchObject({ minX: -456000, maxX: 456000 });
    expect(new Set(replay.client!.calls.map((call) => call.route))).toEqual(
      new Set(['GET /api/players/{id}/bases', 'GET /api/map/markers', 'GET /api/vehicles', 'GET /api/players/online']),
    );
  });

  it('own live position: map roster matched with the realtime snapshot', () => {
    const snapshot = reply('GET /api/realtime/objects') as { t: number };
    const position = matchLivePlayer(reply('GET /api/map/players'), snapshot, 'HaggaBasin', '101', snapshot.t + 1000);
    expect(position).toEqual({ x: -120010, y: 88010, z: 1500, partition: 1 });
  });

  it('realtime markers: worms, storms and sources', () => {
    const reading = normalizeRealtime(reply('GET /api/realtime/objects'), 'HaggaBasin');
    expect(reading.sources).toEqual([{ partition: 1, ready: true }]);
    expect(reading.markers).toEqual([expect.objectContaining({ type: 'worm', x: 1000, y: 2000 })]);
  });

  it('hub points of interest', () => {
    expect(parseHubPoi(reply('GET /api/map/poi')).map((poi) => poi.subtype)).toEqual(['TradingPost', 'HouseRichese']);
  });

  it('Deep Desert Coriolis status and the Portal spice card', async () => {
    const status = await readDeepDesertStatus();
    expect(status).toMatchObject({ available: true, nextCycleAt: '2026-12-20T18:00:00.000Z', layout: 5 });
    const world = worldReading('HaggaBasin', reply('GET /api/map/markers'), null, null);
    expect(world.spice).toMatchObject({ count: 1, sectors: ['D4'] });
    expect(world.nextCycleAt).toBe('2026-12-20T18:00:00.000Z');
    expect(totalPlayHours(reply('GET /api/players'))).toBe((360000 + 7200) / 3600);
  });

  it('online player count', async () => {
    expect((await readOnlineCount({ force: true })).data).toBe(1);
  });
});
