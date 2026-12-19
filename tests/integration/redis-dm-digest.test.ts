import type { Cluster, Redis } from 'ioredis';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { configureApplication, connectDirect, integrationTarget } from './helpers/redis-target';

const target = integrationTarget();
configureApplication(target);

let direct: Redis | Cluster;
let store: typeof import('../../src/features/inbox/server/dm-digest-store');
let digest: typeof import('../../src/features/inbox/server/dm-digest');
let kinds: typeof import('../../src/features/inbox/discord-dms');
const ALICE = '100000000000000001';
const BOB = '100000000000000002';
const dm = (id: string, kind: string, recipients: string[], extra: Record<string, unknown> = {}) => ({
  id,
  kind,
  delivery: { mode: 'dm', channelId: null },
  recipients,
  title: `Title of ${id}`,
  text: '',
  url: 'http://localhost/upkeep',
  ...extra,
});

beforeAll(async () => {
  direct = connectDirect(target);
  store = await import('../../src/features/inbox/server/dm-digest-store');
  digest = await import('../../src/features/inbox/server/dm-digest');
  kinds = await import('../../src/features/inbox/discord-dms');
});
beforeEach(async () => {
  await direct.flushdb();
});
afterAll(async () => {
  await direct.quit();
  (globalThis as { arrakisRedisClient?: { close(): void } }).arrakisRedisClient?.close();
});

describe('daily DM digest (#114) against a real Redis', () => {
  it('saves, lists and clears digest settings apart from the DM switches', async () => {
    expect(await store.readDigestSetting(ALICE)).toBeNull();
    await store.saveDigestSetting(ALICE, { hour: 8, timeZone: 'Europe/Berlin' });
    expect(await store.readDigestSetting(ALICE)).toEqual({ hour: 8, timeZone: 'Europe/Berlin' });
    expect([...(await store.readDigestMembers()).entries()]).toEqual([[ALICE, { hour: 8, timeZone: 'Europe/Berlin' }]]);
    await store.holdForDigest(ALICE, 'bounty:1', JSON.stringify({ id: 'bounty:1', kind: 'bounty' }));
    await store.saveDigestSetting(ALICE, null);
    expect(await store.readDigestSetting(ALICE)).toBeNull();
    // Switching back to instant DMs drops what was waiting.
    expect(await direct.exists(store.digestKeys.pending(ALICE))).toBe(0);
    expect((await store.readDigestMembers()).size).toBe(0);
  });

  it('treats a damaged setting as unreadable instead of switching to instant DMs', async () => {
    await direct.hset(store.digestKeys.settings, ALICE, '{"hour":99}');
    await expect(store.readDigestMembers()).rejects.toMatchObject({ statusCode: 503 });
  });

  it('collects a DM once across polls, cuts one digest a day and serves it until it expires', async () => {
    await store.saveDigestSetting(ALICE, { hour: 8, timeZone: 'UTC' });
    const before = Date.parse('2026-12-17T07:30:00Z');
    const after = Date.parse('2026-12-17T08:01:00Z');
    const alert = dm('market-price:a:1', 'market-price', [ALICE, BOB], { market: { item: 'Spice' } });
    // The same item on three polls before the hour: Bob gets it at once, Alice nothing yet.
    for (let poll = 0; poll < 3; poll++) {
      const { items } = await digest.routeDigests([alert], kinds.discordDmKindOf, before);
      expect(items).toEqual([{ ...alert, recipients: [BOB] }]);
    }
    expect(await direct.hlen(store.digestKeys.pending(ALICE))).toBe(1);

    const first = await digest.routeDigests([alert], kinds.discordDmKindOf, after);
    const sent = first.items.filter((item) => item.kind === 'inbox-digest');
    expect(sent).toHaveLength(1);
    expect(sent[0]).toMatchObject({
      id: `inbox-digest:${ALICE}:2026-12-17`,
      digest: { entries: [{ id: 'market-price:a:1' }], more: 0 },
    });
    // Still in the window: the same digest is served again (the bot sends each id once) and the alert, which is
    // still due, is not collected a second time for tomorrow.
    const again = await digest.routeDigests([alert], kinds.discordDmKindOf, after + 60_000);
    expect(again.items.filter((item) => item.kind === 'inbox-digest').map((item) => item.id)).toEqual([sent[0].id]);
    expect(await direct.exists(store.digestKeys.pending(ALICE))).toBe(0);
    expect(await direct.ttl(store.digestKeys.sealed(ALICE, '2026-12-17'))).toBeGreaterThan(2 * 3600);

    // A new alert after the cut waits for tomorrow, even if the member moves the hour later the same day.
    await digest.routeDigests([dm('bounty:b1', 'bounty', [ALICE])], kinds.discordDmKindOf, after + 120_000);
    await store.saveDigestSetting(ALICE, { hour: 9, timeZone: 'UTC' });
    await digest.routeDigests([], kinds.discordDmKindOf, Date.parse('2026-12-17T09:05:00Z'));
    expect(await direct.hlen(store.digestKeys.pending(ALICE))).toBe(1);
  });

  it('sends nothing for a day with nothing held', async () => {
    await store.saveDigestSetting(ALICE, { hour: 0, timeZone: 'UTC' });
    const { items } = await digest.routeDigests([], kinds.discordDmKindOf, Date.parse('2026-12-17T10:00:00Z'));
    expect(items).toEqual([]);
    expect(await direct.exists(store.digestKeys.done(ALICE, '2026-12-17'))).toBe(1);
  });

  it('lists at most 20 entries and counts the rest', async () => {
    for (let index = 0; index < 23; index++)
      expect(
        await store.holdForDigest(ALICE, `bounty:${index}`, JSON.stringify({ id: `bounty:${index}`, kind: 'bounty' })),
      ).toBe(true);
    expect(await direct.hlen(store.digestKeys.pending(ALICE))).toBe(21);
    expect(await direct.hget(store.digestKeys.pending(ALICE), '#overflow')).toBe('3');
    const sealed = await store.digestState(ALICE, '2026-12-17', '2026-12-16', true);
    const item = digest.buildDigestItem(ALICE, '2026-12-17', sealed['2026-12-17']!)!;
    expect(item.digest.entries).toHaveLength(20);
    expect(item.digest.more).toBe(3);
  });
});
