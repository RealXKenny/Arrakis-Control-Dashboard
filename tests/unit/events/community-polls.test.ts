import { beforeEach, describe, expect, it, vi } from 'vitest';
import { pollResults, sortPolls, totalVotes, type CommunityPoll } from '../../../src/features/events/polls';

const hash = vi.hoisted(() => new Map<string, string>());
const redis = vi.hoisted(() => ({ on: true }));
vi.mock('../../../src/lib/assert-server', () => ({}));
vi.mock('../../../src/lib/redis/client', () => ({
  getRedisClient: () =>
    redis.on
      ? {
          command: async ([op, , ...args]: string[]) => {
            if (op === 'HGET') return hash.get(args[0]!) ?? null;
            if (op === 'HSET') return hash.set(args[0]!, args[1]!) && 1;
            if (op === 'HLEN') return hash.size;
            if (op === 'HGETALL') return [...hash.entries()].flat();
            if (op === 'HDEL') return args.filter((field) => hash.delete(field)).length;
            throw new Error(`Unexpected ${op}`);
          },
        }
      : null,
}));

const { KEEP_POLLS, SHOWN_POLLS, listCommunityPolls, saveCommunityPoll } =
  await import('../../../src/features/events/server/community-polls-store');

const poll = (overrides: Partial<CommunityPoll> = {}): CommunityPoll => ({
  id: 7,
  question: 'Which day?',
  options: [
    { label: 'Friday', votes: 1 },
    { label: 'Saturday', votes: 2 },
  ],
  role: null,
  status: 'open',
  createdAt: '2026-12-08T18:00:00.000Z',
  endsAt: '2026-12-09T18:00:00.000Z',
  closedAt: null,
  url: 'https://discord.com/channels/200000000000000001/600000000000000001/700000000000000007',
  ...overrides,
});

beforeEach(() => {
  hash.clear();
  redis.on = true;
});

describe('poll results', () => {
  it('gives each option its share and marks every leader, ties included', () => {
    const results = pollResults({
      options: [
        { label: 'A', votes: 2 },
        { label: 'B', votes: 2 },
        { label: 'C', votes: 1 },
      ],
    });
    expect(results.map((option) => [option.percent, option.leading])).toEqual([
      [40, true],
      [40, true],
      [20, false],
    ]);
    expect(totalVotes({ options: results })).toBe(5);
    expect(pollResults({ options: [{ label: 'A', votes: 0 }] })).toEqual([
      { label: 'A', votes: 0, percent: 0, leading: false },
    ]);
  });

  it('lists open polls closing soonest first, then the most recently closed', () => {
    const sorted = sortPolls([
      poll({ id: 1, status: 'closed', closedAt: '2026-12-01T00:00:00.000Z' }),
      poll({ id: 2, endsAt: '2026-12-10T00:00:00.000Z' }),
      poll({ id: 3, status: 'closed', closedAt: '2026-12-05T00:00:00.000Z' }),
      poll({ id: 4, endsAt: '2026-12-09T00:00:00.000Z' }),
    ]);
    expect(sorted.map((entry) => entry.id)).toEqual([4, 2, 3, 1]);
  });
});

describe('community poll store', () => {
  it('replaces a poll with its newer snapshot and never reopens a closed one', async () => {
    expect(await saveCommunityPoll(poll())).toBe(true);
    const closed = poll({ status: 'closed', closedAt: '2026-12-09T18:00:00.000Z' });
    expect(await saveCommunityPoll(closed)).toBe(true);
    expect(
      await saveCommunityPoll(
        poll({
          options: [
            { label: 'Friday', votes: 9 },
            { label: 'Saturday', votes: 0 },
          ],
        }),
      ),
    ).toBe(false);
    expect(await listCommunityPolls()).toEqual([closed]);
  });

  it(`keeps the newest ${KEEP_POLLS} polls and shows ${SHOWN_POLLS}`, async () => {
    for (let id = 1; id <= KEEP_POLLS + 3; id += 1)
      await saveCommunityPoll(poll({ id, createdAt: new Date(Date.UTC(2026, 11, 1, 0, id)).toISOString() }));
    expect(hash.size).toBe(KEEP_POLLS);
    expect(hash.has('1') || hash.has('2') || hash.has('3')).toBe(false);
    expect(await listCommunityPolls()).toHaveLength(SHOWN_POLLS);
  });

  it('skips a damaged entry and throws without Redis', async () => {
    hash.set('9', '{not json');
    await saveCommunityPoll(poll());
    expect((await listCommunityPolls()).map((entry) => entry.id)).toEqual([7]);
    redis.on = false;
    await expect(saveCommunityPoll(poll())).rejects.toThrow('Redis');
    await expect(listCommunityPolls()).rejects.toThrow('Redis');
  });
});
