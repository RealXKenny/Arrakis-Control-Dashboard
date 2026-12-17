import { Cluster, type Redis } from 'ioredis';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { configureApplication, connectDirect, integrationTarget } from './helpers/redis-target';

const target = integrationTarget();
configureApplication(target);

let direct: Redis | Cluster;
let history: typeof import('../../src/features/bot/server/settings-history');
const masters = () => (direct instanceof Cluster ? direct.nodes('master') : [direct]);
const KEY = 'arrakis:bot-control:v1:history';
const ACTOR = '100000000000000001';

beforeAll(async () => {
  direct = connectDirect(target);
  history = await import('../../src/features/bot/server/settings-history');
});
beforeEach(async () => {
  await Promise.all(masters().map((node) => node.flushdb()));
});
afterAll(async () => {
  await direct.quit();
  (globalThis as { arrakisRedisClient?: { close(): void } }).arrakisRedisClient?.close();
});

describe('bot settings history (#153) against a real Redis', () => {
  it('keeps the newest 200 changes, newest first, without expiry, and finds one by id', async () => {
    const first = await history.recordSettingsChange({
      kind: 'setting',
      target: 'WELCOME_CHANNEL_ID',
      before: null,
      after: '300000000000000001',
      actor: ACTOR,
      at: 1,
    });
    for (let index = 0; index < 205; index += 1)
      await history.recordSettingsChange({
        kind: 'module',
        target: 'chatbot',
        before: index % 2 ? 'paused' : 'running',
        after: index % 2 ? 'running' : 'paused',
        actor: ACTOR,
        at: 2 + index,
      });
    expect(await direct.llen(KEY)).toBe(200);
    expect(await direct.pttl(KEY)).toBe(-1);
    const page = await history.readSettingsHistory();
    expect(page).toHaveLength(50);
    expect(page[0]!.at).toBe(206);
    // The first change aged out of the 200 kept.
    expect(await history.findSettingsChange(first.id)).toBeNull();
    expect(await history.findSettingsChange(page[3]!.id)).toEqual(page[3]);
  });

  it('skips an entry it cannot read instead of failing the page', async () => {
    await history.recordSettingsChange({
      kind: 'setting',
      target: 'WELCOME_CHANNEL_ID',
      before: null,
      after: '300000000000000001',
      actor: ACTOR,
    });
    await direct.lpush(KEY, '{not json', JSON.stringify({ id: 'x' }));
    const entries = await history.readSettingsHistory();
    expect(entries).toHaveLength(1);
    expect(entries[0]!.target).toBe('WELCOME_CHANNEL_ID');
  });
});
