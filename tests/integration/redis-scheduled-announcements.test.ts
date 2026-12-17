import { Cluster, type Redis } from 'ioredis';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { configureApplication, connectDirect, integrationTarget } from './helpers/redis-target';

const target = integrationTarget();
configureApplication(target);

let direct: Redis | Cluster;
let scheduled: typeof import('../../src/features/bot/server/scheduled-announcements');
let control: typeof import('../../src/features/bot/server/control-store');
const masters = () => (direct instanceof Cluster ? direct.nodes('master') : [direct]);
const KEY = 'arrakis:bot-control:v1:scheduled';
const ACTOR = '100000000000000001';
const NOW = Date.parse('2027-03-10T12:00:00.000Z');
const params = (title: string) => ({ channelId: '300000000000000001', title, body: 'Body.' });

beforeAll(async () => {
  direct = connectDirect(target);
  scheduled = await import('../../src/features/bot/server/scheduled-announcements');
  control = await import('../../src/features/bot/server/control-store');
});
beforeEach(async () => {
  await Promise.all(masters().map((node) => node.flushdb()));
});
afterAll(async () => {
  await direct.quit();
  (globalThis as { arrakisRedisClient?: { close(): void } }).arrakisRedisClient?.close();
});

describe('scheduled announcements (#152) against a real Redis', () => {
  it('queues each due announcement once as an announce job, soonest first, and leaves later ones waiting', async () => {
    const later = await scheduled.scheduleAnnouncement({
      params: params('Later'),
      summary: 'Later → #news',
      postAt: NOW + 3_600_000,
      actor: ACTOR,
      now: NOW,
    });
    const second = await scheduled.scheduleAnnouncement({
      params: params('Second'),
      summary: 'Second → #news',
      postAt: NOW + 120_000,
      actor: ACTOR,
      now: NOW,
    });
    const first = await scheduled.scheduleAnnouncement({
      params: params('First'),
      summary: 'First → #news',
      postAt: NOW + 60_000,
      actor: ACTOR,
      now: NOW,
    });
    expect((await scheduled.readScheduledAnnouncements()).map((entry) => entry.id)).toEqual([
      first.id,
      second.id,
      later.id,
    ]);

    expect(await scheduled.postDueAnnouncements(NOW + 30_000)).toMatchObject({ queued: 0 });
    expect(await scheduled.postDueAnnouncements(NOW + 150_000)).toMatchObject({ queued: 2, failed: 0 });
    // A second run in the same minute finds nothing new: each entry becomes a job once.
    expect(await scheduled.postDueAnnouncements(NOW + 160_000)).toMatchObject({ queued: 0 });

    const jobs = await control.readBotActions();
    expect(jobs.map((job) => [job.type, job.params.title, job.createdBy])).toEqual([
      ['announce', 'First', ACTOR],
      ['announce', 'Second', ACTOR],
    ]);
    const view = await scheduled.readScheduledAnnouncements();
    expect(view[0]).toMatchObject({ id: later.id, status: 'scheduled' });
    expect(view.find((entry) => entry.id === first.id)).toMatchObject({ status: 'queued', jobId: jobs[0].id });
    expect(await direct.pttl(KEY)).toBe(-1);
  });

  it('cancels only a waiting announcement, and the worker never posts a cancelled one', async () => {
    const entry = await scheduled.scheduleAnnouncement({
      params: params('Oops'),
      summary: 'Oops',
      postAt: NOW + 60_000,
      actor: ACTOR,
      now: NOW,
    });
    await scheduled.cancelScheduledAnnouncement(entry.id, NOW + 1_000);
    await expect(scheduled.cancelScheduledAnnouncement(entry.id, NOW + 2_000)).rejects.toMatchObject({
      code: 'NOT_SCHEDULED',
    });
    await expect(scheduled.cancelScheduledAnnouncement('00000000-0000-4000-8000-000000000000')).rejects.toMatchObject({
      code: 'NOT_SCHEDULED',
    });
    expect(await scheduled.postDueAnnouncements(NOW + 120_000)).toMatchObject({ queued: 0 });
    expect(await control.readBotActions()).toEqual([]);
    expect((await scheduled.readScheduledAnnouncements())[0]).toMatchObject({
      status: 'cancelled',
      result: 'Cancelled.',
    });
  });

  it('limits waiting announcements, fails stuck ones and drops finished ones after seven days', async () => {
    for (let index = 0; index < 20; index += 1)
      await scheduled.scheduleAnnouncement({
        params: params(`N${index}`),
        summary: `N${index}`,
        postAt: NOW + 86_400_000 + index,
        actor: ACTOR,
        now: NOW,
      });
    await expect(
      scheduled.scheduleAnnouncement({
        params: params('One too many'),
        summary: 'x',
        postAt: NOW + 90_000_000,
        actor: ACTOR,
        now: NOW,
      }),
    ).rejects.toMatchObject({ code: 'TOO_MANY_SCHEDULED' });

    // An entry taken by a run that died before queueing stays "posting"; five minutes later it is marked failed.
    await direct.flushdb();
    const taken = await scheduled.scheduleAnnouncement({
      params: params('Taken'),
      summary: 'Taken',
      postAt: NOW,
      actor: ACTOR,
      now: NOW,
    });
    await direct.hset(KEY, taken.id, JSON.stringify({ ...taken, status: 'posting', finishedAt: NOW }));
    expect(await scheduled.postDueAnnouncements(NOW + 60_000)).toMatchObject({ stuck: 0 });
    expect(await scheduled.postDueAnnouncements(NOW + 6 * 60_000)).toMatchObject({ stuck: 1, queued: 0 });
    expect((await scheduled.readScheduledAnnouncements())[0]).toMatchObject({ status: 'failed' });
    expect(await control.readBotActions()).toEqual([]);
    expect(await scheduled.postDueAnnouncements(NOW + 8 * 86_400_000)).toMatchObject({ pruned: 1 });
    expect(await scheduled.readScheduledAnnouncements()).toEqual([]);
  });

  it('marks an announcement failed, without retrying, when the bot job queue is full', async () => {
    for (let index = 0; index < 10; index += 1)
      await control.queueBotAction({ type: 'refresh-all-panels', params: {}, summary: 'x', actor: ACTOR, now: NOW });
    const entry = await scheduled.scheduleAnnouncement({
      params: params('Full'),
      summary: 'Full',
      postAt: NOW + 60_000,
      actor: ACTOR,
      now: NOW,
    });
    expect(await scheduled.postDueAnnouncements(NOW + 60_000)).toMatchObject({ queued: 0, failed: 1 });
    expect((await scheduled.readScheduledAnnouncements()).find((item) => item.id === entry.id)).toMatchObject({
      status: 'failed',
      result: 'Ten jobs are already waiting for the bot. Try again in a minute.',
    });
    expect(await scheduled.postDueAnnouncements(NOW + 120_000)).toMatchObject({ queued: 0, failed: 0 });
  });
});
