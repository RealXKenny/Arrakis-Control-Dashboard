import type { Cluster, Redis } from 'ioredis';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { configureApplication, connectDirect, integrationTarget } from './helpers/redis-target';

const target = integrationTarget();
configureApplication(target);

let direct: Redis | Cluster;
let store: typeof import('../../src/features/inbox/server/dm-quiet-store');
let quiet: typeof import('../../src/features/inbox/server/dm-quiet');
let prefs: typeof import('../../src/features/inbox/server/preferences-store');
let kinds: typeof import('../../src/features/inbox/discord-dms');
let model: typeof import('../../src/features/inbox/preferences');
const ALICE = '100000000000000001';
const BOB = '100000000000000002';
// 23:30 and 08:30 in Berlin.
const NIGHT = Date.parse('2026-12-16T22:30:00Z');
const MORNING = Date.parse('2026-12-17T07:30:00Z');
const dm = (id: string, kind: string, recipients: string[]) => ({
  id,
  kind,
  delivery: { mode: 'dm', channelId: null },
  recipients,
  title: `Title of ${id}`,
  text: '',
  url: 'http://localhost/market',
  market: { item: 'Spice Melange', grade: null, condition: 'below', lowest: '900', threshold: '1000' },
});

async function enableQuiet(user: string, urgentDms: string[] = []) {
  const config = model.defaultNotifications().config;
  config.quiet = {
    ...config.quiet,
    enabled: true,
    start: '22:00',
    end: '07:00',
    timeZone: 'Europe/Berlin',
    urgentDms: urgentDms as never,
  };
  await prefs.mutateNotifications(user, { action: 'configure', revision: null, config });
}

beforeAll(async () => {
  direct = connectDirect(target);
  store = await import('../../src/features/inbox/server/dm-quiet-store');
  quiet = await import('../../src/features/inbox/server/dm-quiet');
  prefs = await import('../../src/features/inbox/server/preferences-store');
  kinds = await import('../../src/features/inbox/discord-dms');
  model = await import('../../src/features/inbox/preferences');
});
beforeEach(async () => {
  await direct.flushdb();
});
afterAll(async () => {
  await direct.quit();
  (globalThis as { arrakisRedisClient?: { close(): void } }).arrakisRedisClient?.close();
});

describe('quiet-hour Discord DMs (#131) against a real Redis', () => {
  it('holds DMs once across polls during quiet hours and sends them as one bundle when they end', async () => {
    await enableQuiet(ALICE);
    const feed = [dm('m1', 'market-price', [ALICE, BOB]), dm('m2', 'market-price', [ALICE])];
    for (let poll = 0; poll < 2; poll += 1) {
      const night = await quiet.routeQuietHours(feed, kinds.discordDmKindOf, NIGHT);
      expect(night.items).toEqual([expect.objectContaining({ id: 'm1', recipients: [BOB] })]);
    }
    expect(await store.readQuietMembers()).toEqual([ALICE]);
    const morning = await quiet.routeQuietHours([], kinds.discordDmKindOf, MORNING);
    expect(morning.items).toEqual([
      expect.objectContaining({
        id: `inbox-quiet:${ALICE}:2026-12-17`,
        recipients: [ALICE],
        digest: expect.objectContaining({ source: 'quiet', more: 0, day: '2026-12-17' }),
      }),
    ]);
    const entries = (morning.items[0] as { digest: { entries: Array<{ id: string }> } }).digest.entries;
    // Both were held in the same poll, so they share a hold time and their order is not fixed.
    expect(entries.map((entry) => entry.id).sort()).toEqual(['m1', 'm2']);
    // The bundle is served again while it lives (the bot dedupes by id), and the item is never held twice.
    const again = await quiet.routeQuietHours(feed, kinds.discordDmKindOf, MORNING + 60_000);
    expect(again.items.map((item) => item.id)).toEqual(['m1', 'm2', `inbox-quiet:${ALICE}:2026-12-17`]);
  });

  it('sends urgent kinds at once and leaves the member list empty', async () => {
    await enableQuiet(ALICE, ['market']);
    const night = await quiet.routeQuietHours([dm('m1', 'market-price', [ALICE])], kinds.discordDmKindOf, NIGHT);
    expect(night.items.map((item) => item.id)).toEqual(['m1']);
    expect(await store.readQuietMembers()).toEqual([]);
  });

  it('releases a member once nothing is held or sealed, and lists them again when a hold races the release', async () => {
    await store.holdForQuiet(ALICE, 'x', JSON.stringify({ id: 'x' }));
    expect(await store.quietState(ALICE, '2026-12-17', '2026-12-16', false)).toEqual({ sealed: {}, pending: true });
    await store.releaseQuietMember(ALICE);
    expect(await store.readQuietMembers()).toEqual([ALICE]);
    await direct.del(store.quietKeys.pending(ALICE));
    await store.releaseQuietMember(ALICE);
    expect(await store.readQuietMembers()).toEqual([]);
  });

  it('does not read preferences in a way that extends their retention', async () => {
    await enableQuiet(ALICE);
    const key = prefs.notificationKey(ALICE);
    await direct.expire(key, 100);
    expect((await prefs.peekNotifications(ALICE)).config.quiet.enabled).toBe(true);
    expect(await direct.ttl(key)).toBeLessThanOrEqual(100);
  });
});
