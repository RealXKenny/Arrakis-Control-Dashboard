import type { Redis } from 'ioredis';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { configureApplication, connectDirect, integrationTarget } from './helpers/redis-target';

const target = integrationTarget();
configureApplication(target);
let direct: Redis;
let history: typeof import('../../src/features/race-history/server/history');

const WEEK = 7 * 86_400_000;
const NOW = Date.parse('2026-12-17T08:00:00Z');
const ID = '2026-12-07';
const START = Date.parse(`${ID}T00:00:00Z`);

beforeAll(async () => {
  direct = connectDirect(target);
  history = await import('../../src/features/race-history/server/history');
});
beforeEach(async () => {
  await direct.flushdb();
  history.resetRaceHistoryForTests();
});
afterAll(async () => {
  await direct.quit();
  (globalThis as { arrakisRedisClient?: { close(): void } }).arrakisRedisClient?.close();
});

describe('weekly race history archive in Redis (#117)', () => {
  it('copies a closed race week with its collected prize into one expiring document', async () => {
    await direct.set(
      `arrakis:races:pvp:${ID}`,
      JSON.stringify({
        v: 1,
        board: 'pvp',
        id: ID,
        startsAt: START,
        endsAt: START + WEEK,
        latestAt: 1,
        characters: {
          '501': { name: 'Feyd', base: 0, value: 9, at: 1 },
          '502': { name: 'Rabban', base: 0, value: 4, at: 2 },
        },
        closed: {
          at: START + WEEK,
          winners: [
            { place: 1, id: '501', name: 'Feyd', score: 9, prize: '700' },
            { place: 2, id: '502', name: 'Rabban', score: 4, prize: '300' },
          ],
        },
      }),
    );
    await direct.set(`arrakis:races:pvp:${ID}:prize:1`, JSON.stringify({ state: 'paid', owner: 'x', at: 1 }));
    expect(await history.syncRaceHistory('pvp', NOW)).toEqual({ synced: 1, skipped: false });
    const key = history.historyKey('pvp');
    const ttl = await direct.pttl(key);
    expect(ttl).toBeGreaterThan(26 * WEEK);
    const stored = JSON.parse((await direct.get(key))!);
    expect(stored.v).toBe(1);
    expect(JSON.stringify(stored)).not.toContain('501');
    const [week] = await history.readRaceHistory('pvp', NOW);
    expect(week).toMatchObject({
      weekId: ID,
      entrants: 2,
      top: [
        { rank: 1, name: 'Feyd', score: '9' },
        { rank: 2, name: 'Rabban', score: '4' },
      ],
      prizes: [
        { place: 1, name: 'Feyd', amount: '700', payment: 'paid' },
        { place: 2, name: 'Rabban', amount: '300', payment: 'waiting' },
      ],
    });
  });

  it('drops a damaged document and malformed weeks instead of serving them', async () => {
    await direct.set(history.historyKey('playtime'), 'not json');
    expect(await history.readRaceHistory('playtime', NOW)).toEqual([]);
    await direct.set(
      history.historyKey('playtime'),
      JSON.stringify({ v: 1, weeks: { [ID]: { weekId: ID, top: 'nope' } } }),
    );
    expect(await history.readRaceHistory('playtime', NOW)).toEqual([]);
  });
});
