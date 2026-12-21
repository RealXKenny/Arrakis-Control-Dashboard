import { beforeEach, describe, expect, it, vi } from 'vitest';
import { consoleReplay } from '../../helpers/console-replies';

const replay = vi.hoisted(() => ({ client: null as null | { request: (...args: never[]) => Promise<unknown> } }));
vi.mock('../../../src/lib/assert-server', () => ({}));
vi.mock('../../../src/config/env', () => ({ getServerEnv: () => ({ NODE_ENV: 'test', LOG_LEVEL: 'FATAL' }) }));
vi.mock('../../../src/lib/redis/client', () => ({ getRedisClient: () => null }));
vi.mock('../../../src/server/integrations/dune', async (original) => ({
  ...(await original<typeof import('../../../src/server/integrations/dune')>()),
  getDuneClient: () => replay.client,
}));
vi.mock('../../../src/server/cookies', () => ({ cookies: () => ({ get: () => ({ value: 'session' }) }) }));
vi.mock('../../../src/features/auth/server/session', () => ({
  getSession: async () => ({ user: { id: 'u' }, expiresAt: Date.now() + 60_000 }),
}));
vi.mock('../../../src/features/player/server/linked-player', () => ({
  getLinkedPlayer: async () => ({ linked: true, pawnId: 101, controllerId: 201 }),
}));

import { normalizeMarketPage } from '../../../src/features/market/normalize';
import { normalizeLadder } from '../../../src/features/market/server/price-ladder';
import { readTrades } from '../../../src/features/market/server/transactions';
import { ownMarketItems } from '../../../src/features/market/server/my-listings';
import { estimateFromListings } from '../../../src/features/guilds/server/projects-market';
import { worldReading } from '../../../src/features/portal/world';
import { GET as marketConfig } from '../../../src/features/market/server/market-config';
import type { DashboardSession } from '../../../src/features/auth/server/session-store';

const session = { guildId: 'g', user: { id: 'u', username: 'u' }, roleIds: [], expiresAt: Date.now() + 60_000 };

beforeEach(() => {
  replay.client = consoleReplay();
});

/** Market readers against the example Console replies (#141). */
describe('Console examples: exchange', () => {
  it('item summaries: names, grades, counts and the lowest price', async () => {
    const reply = await replay.client!.request('GET' as never, '/api/exchange/items?owner=all' as never);
    expect(normalizeMarketPage(reply, { page: 1 })?.items[0]).toMatchObject({
      templateId: 'SpiceMelange',
      name: 'Spice Melange',
      grade: 0,
      listings: '2',
      units: '15',
      lowestPrice: '900',
    });
  });

  it('sell orders: price ladder, project material estimate and the member’s own listings', async () => {
    const reply = await replay.client!.request(
      'GET' as never,
      '/api/exchange/listings?templateId=SpiceMelange' as never,
    );
    const ladder = normalizeLadder(reply, '2026-12-17T00:00:00.000Z');
    expect(ladder).toMatchObject({ status: 'ok', rejected: 0 });
    expect(ladder.status === 'ok' && ladder.orders).toEqual([
      { price: '900', stock: '10', party: 'player' },
      { price: '1200', stock: '5', party: 'broker' },
    ]);
    expect(estimateFromListings(reply, '2026-12-17T00:00:00.000Z')).toMatchObject({ unitPrice: '900' });
    const mine = await ownMarketItems(session as DashboardSession, new URLSearchParams({ q: 'spice' }));
    expect(mine).toMatchObject({ rows: [expect.objectContaining({ listing_count: 1, lowest_price: '900' })] });
  });

  it('completed orders: time, item, units, value and seller', async () => {
    const reading = await readTrades(24, 'all');
    expect(reading.status).toBe('ok');
    expect(reading.status === 'ok' && reading.trades[0]).toMatchObject({
      at: '2026-12-16T18:00:00.000Z',
      templateId: 'SpiceMelange',
      units: '5',
      value: '4500',
      sellerId: '101',
    });
    expect(reading.status === 'ok' && reading.coverage).toMatchObject({ excluded: 0, reported: 1, sellerIds: true });
  });

  it('exchange totals on the Portal world card', async () => {
    const stats = await replay.client!.request('GET' as never, '/api/exchange/stats' as never);
    expect(worldReading('HaggaBasin', null, stats, null).market).toEqual({ listings: 2, items: 1, playerListings: 1 });
  });

  it('buyback configuration', async () => {
    const response = await marketConfig({} as never, {} as never);
    expect(JSON.parse(String(response.body))).toEqual({ ok: true, buybackPercent: 60 });
  });
});
