import type { Redis } from 'ioredis';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { configureApplication, connectDirect, integrationTarget } from './helpers/redis-target';
import { calendarFeedKeys } from '../../src/lib/redis/keys';

const target = integrationTarget();
configureApplication(target);
process.env.AUTH_SECRET ??= 'integration-test-secret-integration-test-secret';

const OWNER = '301914254000000001';
const mocks = vi.hoisted(() => ({
  member: vi.fn(async () => ({ id: '301914254000000001', username: 'kenny', roles: ['verified'] }) as unknown),
  restricted: vi.fn(async () => false),
  registration: vi.fn(async (event: { id: string }) => ({
    ownStatus: event.id === 'joined' ? 'registered' : event.id === 'waiting' ? 'waiting' : null,
    ownWaitlistPosition: 2,
  })),
  commitments: vi.fn(async () => ({ items: [] as unknown[], state: 'available' })),
}));
vi.mock('../../src/features/auth/server/discord-roles', () => ({ readGuildMember: mocks.member }));
vi.mock('../../src/features/staff/server/store', () => ({ isRestricted: mocks.restricted }));
vi.mock('../../src/features/events/server/public-origin', () => ({
  publicOrigin: async () => 'https://arrakis.example.com',
}));
vi.mock('../../src/features/events/server/registrations-store', () => ({ getEventRegistration: mocks.registration }));
vi.mock('../../src/features/calendar/server/load', () => ({ commitments: mocks.commitments }));
vi.mock('../../src/features/events/server/store', () => ({
  listCommunityEvents: async () =>
    ['joined', 'waiting', 'other'].map((id) => ({
      id,
      title: `Event ${id}`,
      summary: '',
      startsAt: '2027-03-06T18:00:00.000Z',
      endsAt: null,
      status: 'scheduled',
    })),
}));

let direct: Redis;
let feed: typeof import('../../src/features/calendar/server/personal-feed');
beforeAll(async () => {
  process.env.DISCORD_GUILD_ID = '301914254000000099';
  process.env.VERIFIED_MEMBER_ROLE_ID = 'verified';
  direct = connectDirect(target);
  feed = await import('../../src/features/calendar/server/personal-feed');
});
beforeEach(async () => {
  await direct.flushdb();
  vi.clearAllMocks();
});
afterAll(async () => {
  await direct.quit();
  (globalThis as { arrakisRedisClient?: { close(): void } }).arrakisRedisClient?.close();
});

const read = (token: string) =>
  feed.personalCalendarFeed(new Request(`https://arrakis.example.com/api/v2/calendar/personal/${token}.ics`), {
    params: Promise.resolve({ token: `${token}.ics` }),
  });

describe('personal calendar feed storage and feed (#162)', () => {
  it('creates a link, stores only a hash and a sealed copy, and expires unused links', async () => {
    const { token } = await feed.rotateFeedToken(OWNER);
    expect(token).toMatch(/^[A-Za-z0-9_-]{43}$/);
    const keys = await direct.keys('arrakis:{calendar-feed}:*');
    expect(keys).toHaveLength(2);
    expect(keys.join(' ')).not.toContain(token);
    expect(await direct.get(calendarFeedKeys.owner(OWNER))).not.toContain(token);
    expect(await direct.ttl(calendarFeedKeys.owner(OWNER))).toBeGreaterThan(89 * 86_400);
    expect((await feed.readFeedToken(OWNER))?.token).toBe(token);
  });

  it('lists only joined events and drops a left event on the next read', async () => {
    const { token } = await feed.rotateFeedToken(OWNER);
    const response = await read(token);
    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toBe('private, no-store');
    const body = await response.text();
    expect(body).toContain('SUMMARY:Event joined');
    expect(body).toContain('SUMMARY:Event waiting');
    expect(body).toContain('STATUS:TENTATIVE');
    expect(body).not.toContain('Event other');
    // The member leaves "joined": the next refresh no longer lists it.
    mocks.registration.mockImplementation(async (event: { id: string }) => ({
      ownStatus: event.id === 'waiting' ? 'waiting' : null,
      ownWaitlistPosition: 2,
    }));
    expect(await (await read(token)).text()).not.toContain('Event joined');
  });

  it('reset stops the old link at once; remove stops every link', async () => {
    const first = await feed.rotateFeedToken(OWNER);
    const second = await feed.rotateFeedToken(OWNER);
    expect(second.token).not.toBe(first.token);
    await expect(read(first.token)).rejects.toMatchObject({ statusCode: 404 });
    expect((await read(second.token)).status).toBe(200);
    expect(await direct.keys('arrakis:{calendar-feed}:token:*')).toHaveLength(1);
    await feed.removeFeedToken(OWNER);
    await expect(read(second.token)).rejects.toMatchObject({ statusCode: 404 });
    expect(await direct.keys('arrakis:{calendar-feed}:*')).toHaveLength(0);
    expect(await feed.readFeedToken(OWNER)).toBeNull();
  });

  it('re-checks the owner with Discord and staff restrictions on every read', async () => {
    const { token } = await feed.rotateFeedToken(OWNER);
    mocks.member.mockResolvedValueOnce(null);
    await expect(read(token)).rejects.toMatchObject({ statusCode: 503 });
    mocks.member.mockResolvedValueOnce({ id: OWNER, username: 'kenny', roles: [] });
    await expect(read(token)).rejects.toMatchObject({ statusCode: 404 });
    mocks.restricted.mockResolvedValueOnce(true);
    await expect(read(token)).rejects.toMatchObject({ statusCode: 404 });
    await expect(read('x'.repeat(43))).rejects.toMatchObject({ statusCode: 404 });
    await expect(read('short')).rejects.toMatchObject({ statusCode: 404 });
  });
});
