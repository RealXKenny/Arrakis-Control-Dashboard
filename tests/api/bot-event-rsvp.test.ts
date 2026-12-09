import { beforeEach, expect, it, vi } from 'vitest';
import route from '../../src/pages/api/v1/bot/events/rsvp';
import { responseMock } from '../helpers/response';
import { checkRateLimit } from '../../src/lib/security/rate-limit';
import { firstCommunityEvent } from '../../src/features/events/contracts';
import { AppError } from '../../src/lib/errors';

const config = vi.hoisted(() => ({
  BOT_API_TOKEN: 'independent-bot-credential-32-characters' as string | undefined,
  APP_URL: 'https://dash.example',
}));
const mocks = vi.hoisted(() => ({
  list: vi.fn(),
  read: vi.fn(),
  mutate: vi.fn(),
  sync: vi.fn(),
}));
vi.mock('../../src/config/env', () => ({ getServerEnv: () => ({ NODE_ENV: 'test', LOG_LEVEL: 'FATAL', ...config }) }));
vi.mock('../../src/lib/security/rate-limit', () => ({ checkRateLimit: vi.fn(), getClientAddress: () => 'test' }));
vi.mock('../../src/lib/security/audit', () => ({ recordAudit: vi.fn() }));
vi.mock('../../src/features/events/server/store', () => ({ listCommunityEvents: mocks.list }));
vi.mock('../../src/features/events/server/announce', () => ({ syncCommunityEvent: mocks.sync }));
vi.mock('../../src/features/events/server/registrations-store', () => ({
  readEventRegistration: mocks.read,
  mutateEventRegistration: mocks.mutate,
}));

const USER = '123456789012345678';
const event = {
  ...firstCommunityEvent('2026-12-01T00:00:00.000Z'),
  startsAt: '2099-01-01T18:00:00.000Z',
  status: 'open' as const,
};
const summary = (own: 'registered' | 'waiting' | null, registered = 3) => ({
  revision: '00000000-0000-4000-8000-000000000001',
  capacity: 100,
  waitlistCapacity: 100,
  registered,
  waiting: 0,
  ownStatus: own,
  ownWaitlistPosition: null,
  state: 'open',
  canRegister: !own,
  canCancel: Boolean(own),
});

async function call(body: unknown, authorization: string | undefined = `Bearer ${config.BOT_API_TOKEN}`) {
  const res = responseMock();
  await route({ method: 'POST', url: '/api/v1/bot/events/rsvp', headers: { authorization }, body }, res);
  return { res, body: typeof res.body === 'string' ? JSON.parse(res.body) : res.body };
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(checkRateLimit).mockResolvedValue({ allowed: true, remaining: 29, retryAfter: 60 });
  mocks.list.mockResolvedValue([event]);
  mocks.read.mockResolvedValue({ revision: null, entries: [] });
  mocks.sync.mockResolvedValue({ status: 'sent' });
});

it('needs the bot token and a strict body', async () => {
  const refused = await call({ eventId: event.id, userId: USER, action: 'join' }, '');
  expect(refused.res.statusCode, JSON.stringify(refused.body)).toBe(401);
  expect((await call({ eventId: event.id, userId: 'nobody', action: 'join' })).res.statusCode).toBe(400);
  expect((await call({ eventId: event.id, userId: USER, action: 'join', extra: 1 })).res.statusCode).toBe(400);
  expect(mocks.mutate).not.toHaveBeenCalled();
});

it('signs the Discord member up under their Discord ID and refreshes the post', async () => {
  mocks.mutate.mockResolvedValue(summary('registered', 4));
  const { res, body } = await call({ eventId: event.id, userId: USER, action: 'join' });
  expect(res.statusCode).toBe(200);
  expect(mocks.mutate).toHaveBeenCalledWith(event, { action: 'register', revision: null }, USER);
  expect(body).toMatchObject({
    outcome: 'joined',
    registration: { status: 'registered', registered: 4, capacity: 100 },
    event: { id: event.id, url: `https://dash.example/events#${event.id}` },
  });
  expect(body.event.calendar.google).toContain('calendar.google.com');
  expect(body.event.calendar.ics).toBe(`https://dash.example/api/v2/events/${event.id}/calendar.ics`);
  expect(mocks.sync).toHaveBeenCalledWith(event.id);
  expect(JSON.stringify(body)).not.toContain('entries');
});

it('does nothing when the member is already in, or leaves when asked', async () => {
  mocks.read.mockResolvedValue({
    revision: '00000000-0000-4000-8000-000000000001',
    entries: [{ owner: USER, status: 'registered', joinedAt: '2026-12-01T00:00:00.000Z' }],
  });
  expect((await call({ eventId: event.id, userId: USER, action: 'join' })).body.outcome).toBe('unchanged');
  expect(mocks.mutate).not.toHaveBeenCalled();
  mocks.mutate.mockResolvedValue(summary(null, 2));
  expect((await call({ eventId: event.id, userId: USER, action: 'leave' })).body.outcome).toBe('left');
  expect(mocks.mutate).toHaveBeenCalledWith(
    event,
    { action: 'cancel', revision: '00000000-0000-4000-8000-000000000001' },
    USER,
  );
});

it('reports closed registration and unknown events', async () => {
  mocks.mutate.mockRejectedValue(new AppError('Registration is closed.', 409, 'REGISTRATION_CLOSED', true));
  expect((await call({ eventId: event.id, userId: USER, action: 'join' })).body.outcome).toBe('closed');
  expect((await call({ eventId: 'missing-event', userId: USER, action: 'join' })).res.statusCode).toBe(404);
  expect(mocks.sync).not.toHaveBeenCalled();
});
