import type { Redis } from 'ioredis';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { configureApplication, connectDirect, integrationTarget } from './helpers/redis-target';
import { firstCommunityEvent, type EventInput } from '../../src/features/events/contracts';

// Repeating events (#205) against a real Redis: series creation, extension by the minute scan, "this date only" and
// "this and all later dates" edits and deletes, and the rule that dates carrying member activity are never lost.
const target = integrationTarget();
configureApplication(target);
let direct: Redis;
let store: typeof import('../../src/features/events/server/store');
let series: typeof import('../../src/features/events/server/series-store');

const DAY = 86_400_000;
const NOW = Date.parse('2027-06-02T00:00:00.000Z');
const input = (overrides: Partial<EventInput> = {}): EventInput => {
  const { id: _id, revision: _r, createdAt: _c, updatedAt: _u, ...base } = firstCommunityEvent();
  return {
    ...base,
    title: 'Weekly raid night',
    featured: false,
    status: 'open',
    startsAt: '2027-06-02T19:00:00.000Z',
    endsAt: '2027-06-02T21:00:00.000Z',
    ...overrides,
  };
};
const seriesDates = async (id: string) =>
  (await store.listCommunityEvents(true))
    .filter((event) => event.series?.id === id)
    .sort((a, b) => a.series!.index - b.series!.index);

beforeAll(async () => {
  direct = connectDirect(target);
  store = await import('../../src/features/events/server/store');
  series = await import('../../src/features/events/server/series-store');
});
beforeEach(async () => {
  await direct.flushdb();
});
afterAll(async () => {
  await direct.quit();
  (globalThis as { arrakisRedisClient?: { close(): void } }).arrakisRedisClient?.close();
});

describe('repeating community events', () => {
  it('starts a series and creates only the dates inside the window, once', async () => {
    const first = await series.startSeries('raid-night', input(), 0, { every: 'week', until: null });
    expect(first.series).toEqual({ id: 'raid-night', index: 1, every: 'week', until: null, detached: false });
    const created = await series.extendSeries('raid-night', NOW);
    // 15 days ahead of 2 June: 9 and 16 June, not 23 June.
    expect(created).toEqual(['raid-night-2', 'raid-night-3']);
    expect(await series.extendSeries('raid-night', NOW)).toEqual([]);
    const dates = await seriesDates('raid-night');
    expect(dates.map((d) => d.startsAt)).toEqual([
      '2027-06-02T19:00:00.000Z',
      '2027-06-09T19:00:00.000Z',
      '2027-06-16T19:00:00.000Z',
    ]);
    expect(dates.every((d) => d.endsAt === new Date(Date.parse(d.startsAt!) + 2 * 3_600_000).toISOString())).toBe(true);
    expect(dates[2].status).toBe('open');
    expect((await series.readSeries('raid-night'))?.lastIndex).toBe(3);
  });

  it('lets two instances extend at once without creating a date twice', async () => {
    await series.startSeries('raid-night', input(), 0, { every: 'week', until: null });
    const [a, b] = await Promise.all([series.extendSeries('raid-night', NOW), series.extendSeries('raid-night', NOW)]);
    expect([...a, ...b].sort()).toEqual(['raid-night-2', 'raid-night-3']);
  });

  it('stops at the last day and skips dates that passed while the dashboard was down', async () => {
    await series.startSeries('raid-night', input(), 0, { every: 'week', until: '2027-06-09T00:00:00.000Z' });
    expect(await series.extendSeries('raid-night', NOW)).toEqual(['raid-night-2']);
    await direct.flushdb();
    await series.startSeries('raid-night', input(), 0, { every: 'week', until: null });
    // Six weeks later (14 July): dates 2 to 6 are in the past and never created; 14, 21 and 28 July are.
    expect(await series.extendSeries('raid-night', NOW + 42 * DAY)).toEqual([
      'raid-night-7',
      'raid-night-8',
      'raid-night-9',
    ]);
  });

  it('never re-creates a date that staff deleted on its own', async () => {
    await series.startSeries('raid-night', input(), 0, { every: 'week', until: null });
    await series.extendSeries('raid-night', NOW);
    const [, second] = await seriesDates('raid-night');
    await store.deleteCommunityEvent(second.id, second.revision);
    expect(await series.extendSeries('raid-night', NOW)).toEqual([]);
    expect((await seriesDates('raid-night')).map((d) => d.id)).toEqual(['raid-night', 'raid-night-3']);
  });

  it('changes one date only and leaves it alone on later all-dates edits', async () => {
    await series.startSeries('raid-night', input(), 0, { every: 'week', until: null });
    await series.extendSeries('raid-night', NOW);
    const [first, second, third] = await seriesDates('raid-night');
    const one = await series.saveSeriesDate(
      second.id,
      input({ ...second, title: 'Special raid' }),
      second.revision,
      'one',
      undefined,
    );
    expect(one.event?.series?.detached).toBe(true);
    // A plain save keeps the series info too.
    const plain = await store.saveCommunityEvent(
      third.id,
      input({ ...third, summary: 'Bring your own thumper.' }),
      third.revision,
    );
    expect(plain.series?.index).toBe(3);
    const following = await series.saveSeriesDate(
      first.id,
      input({ title: 'Raid night v2', startsAt: '2027-06-02T20:00:00.000Z', endsAt: '2027-06-02T23:00:00.000Z' }),
      first.revision,
      'following',
      undefined,
    );
    expect(following.changed.sort()).toEqual(['raid-night', 'raid-night-3']);
    const dates = await seriesDates('raid-night');
    expect(dates[1].title).toBe('Special raid');
    expect(dates[1].startsAt).toBe('2027-06-09T19:00:00.000Z');
    expect(dates[2].title).toBe('Raid night v2');
    expect(dates[2].startsAt).toBe('2027-06-16T20:00:00.000Z');
    expect(dates[2].endsAt).toBe('2027-06-16T23:00:00.000Z');
    expect((await series.readSeries('raid-night'))?.template.title).toBe('Raid night v2');
  });

  it('changes the rule from a date and trims later dates, keeping those with sign-ups', async () => {
    await series.startSeries('raid-night', input(), 0, { every: 'week', until: null });
    await series.extendSeries('raid-night', NOW);
    const [first, , third] = await seriesDates('raid-night');
    await direct.hset(
      'arrakis:{community-events}:registration:raid-night-3',
      '123456789012345678',
      JSON.stringify({ status: 'registered', joinedAt: '2027-06-01T10:00:00.000Z' }),
    );
    const change = await series.saveSeriesDate(first.id, input(), first.revision, 'following', null);
    expect(change.deleted).toEqual(['raid-night-2']);
    const dates = await seriesDates('raid-night');
    expect(dates.map((d) => d.id)).toEqual(['raid-night', 'raid-night-3']);
    expect(dates[1].series?.detached).toBe(true);
    expect(dates[1].revision).toBe(third.revision + 1);
    expect(await series.extendSeries('raid-night', NOW)).toEqual([]);
  });

  it('switches weekly to monthly from a date', async () => {
    await series.startSeries('raid-night', input(), 0, { every: 'week', until: null });
    await series.extendSeries('raid-night', NOW);
    const [first] = await seriesDates('raid-night');
    await series.saveSeriesDate(first.id, input(), first.revision, 'following', { every: 'month', until: null });
    const dates = await seriesDates('raid-night');
    expect(dates.map((d) => d.startsAt)).toEqual([
      '2027-06-02T19:00:00.000Z',
      '2027-07-02T19:00:00.000Z',
      '2027-08-02T19:00:00.000Z',
    ]);
    expect(dates.every((d) => d.series?.every === 'month')).toBe(true);
  });

  it('deletes this and all later dates, keeps paid dates and ends the series', async () => {
    await series.startSeries('raid-night', input(), 0, { every: 'week', until: null });
    await series.extendSeries('raid-night', NOW);
    const [, second] = await seriesDates('raid-night');
    await direct.hset(
      'arrakis:{community-events}:attendance:raid-night-3',
      'p:123456789012345678',
      JSON.stringify({ amount: '1000', at: '2027-06-16T21:00:00.000Z', by: '1' }),
    );
    const change = await series.deleteFollowingDates(second.id, second.revision);
    expect(change.deleted).toEqual(['raid-night-2']);
    expect(change.changed).toEqual(['raid-night-3']);
    const dates = await seriesDates('raid-night');
    expect(dates.map((d) => [d.id, d.series?.detached])).toEqual([
      ['raid-night', false],
      ['raid-night-3', true],
    ]);
    expect((await series.readSeries('raid-night'))?.ended).toBe(true);
    expect(await series.extendAllSeries(NOW + 30 * DAY)).toEqual([]);
  });

  it('refuses stale revisions and ids too long to repeat', async () => {
    await series.startSeries('raid-night', input(), 0, { every: 'week', until: null });
    const [first] = await seriesDates('raid-night');
    await expect(series.saveSeriesDate(first.id, input(), first.revision + 5, 'one', undefined)).rejects.toMatchObject({
      code: 'EVENT_CONFLICT',
    });
    await expect(
      series.startSeries(`a${'b'.repeat(76)}`, input(), 0, { every: 'week', until: null }),
    ).rejects.toMatchObject({ code: 'EVENT_INVALID' });
    await expect(
      series.startSeries('no-start', input({ startsAt: null, endsAt: null }), 0, { every: 'week', until: null }),
    ).rejects.toMatchObject({ code: 'EVENT_INVALID' });
  });
});
