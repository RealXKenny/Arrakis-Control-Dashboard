import { beforeEach, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({
  hashes: new Map<string, Map<string, string>>(),
  sets: new Map<string, Set<string>>(),
  values: new Map<string, unknown>(),
  sessions: new Set<string>(),
  alerts: [] as Array<Record<string, unknown>>,
  sent: [] as Array<{ endpoint: string; payload: { title: string; body: string } }>,
  gone: new Set<string>(),
}));

vi.mock('../../../src/lib/assert-server', () => ({}));
vi.mock('../../../src/config/env', () => ({
  getServerEnv: () => ({ WEB_PUSH_PUBLIC_KEY: 'pub', WEB_PUSH_PRIVATE_KEY: 'priv', WEB_PUSH_SUBJECT: 'mailto:a@b.c' }),
}));
vi.mock('../../../src/lib/logger', () => ({ createLogger: () => ({ warn() {}, info() {}, error() {} }) }));
vi.mock('../../../src/lib/redis/client', () => ({
  getRedisClient: () => ({
    command: async ([name, key, ...rest]: string[]) => {
      const hash = state.hashes.get(key) ?? new Map<string, string>();
      const set = state.sets.get(key) ?? new Set<string>();
      switch (name) {
        case 'HGETALL':
          return [...hash].flat();
        case 'HSET':
          hash.set(rest[0], rest[1]);
          state.hashes.set(key, hash);
          return 1;
        case 'HDEL':
          hash.delete(rest[0]);
          return 1;
        case 'HLEN':
          return hash.size;
        case 'SADD':
          set.add(rest[0]);
          state.sets.set(key, set);
          return 1;
        case 'SREM':
          set.delete(rest[0]);
          return 1;
        case 'SRANDMEMBER':
          return [...set];
        default:
          return null;
      }
    },
    get: async (key: string) => state.values.get(key) ?? null,
    set: async (key: string, value: unknown) => state.values.set(key, value),
    del: async (key: string) => state.values.delete(key),
  }),
}));
vi.mock('../../../src/features/auth/server/session-store', () => ({
  sessionDigest: (id: string) => id,
  readSessionByDigest: async (userId: string, digest: string) =>
    state.sessions.has(digest) ? { user: { id: userId } } : null,
}));
vi.mock('../../../src/features/auth/server/session', () => ({ currentSessionId: async () => 'a'.repeat(64) }));
vi.mock('../../../src/server/http', () => ({ assertSameOrigin() {}, json: () => null, requireApiSession() {} }));
vi.mock('../../../src/lib/security/rate-limit', () => ({ checkRateLimit: async () => ({ allowed: true }) }));
vi.mock('../../../src/features/inbox/server/load', () => ({
  loadInbox: async () => ({ alerts: state.alerts }),
}));
vi.mock('../../../src/features/inbox/server/preferences-store', () => ({ readNotifications: async () => ({}) }));
vi.mock('../../../src/features/inbox/preferences', () => ({
  mutedReason: (alert: { category: string }) => (alert.category === 'roadmap' ? 'muted' : null),
  // Quiet hours (#131) are covered by tests/unit/inbox/push-quiet.test.ts; this worker test runs outside them.
  quietNow: () => false,
  urgentCategory: () => false,
}));
vi.mock('../../../src/features/inbox/server/web-push', () => ({
  validVapidKeys: () => true,
  allowedPushEndpoint: () => true,
  fromB64url: (text: string) => Buffer.from(text, 'base64url'),
  sendPush: async (row: { endpoint: string }, payload: { title: string; body: string }) => {
    if (state.gone.has(row.endpoint)) return 'gone';
    state.sent.push({ endpoint: row.endpoint, payload });
    return 'sent';
  },
}));

import { runPushPass } from '../../../src/features/inbox/server/push';

const USER = '123456789012345678';
const alert = (id: string, category = 'events', priority = 'attention') => ({
  id,
  category,
  priority,
  title: 'secret detail',
  detail: '',
  action: '',
  href: '/calendar',
});
function subscribe(endpoint: string, session: string) {
  const key = `arrakis:push:v1:subs:${USER}`;
  const hash = state.hashes.get(key) ?? new Map<string, string>();
  hash.set(endpoint, JSON.stringify({ endpoint, p256dh: 'k', auth: 'a', sessionDigest: session, createdAt: '' }));
  state.hashes.set(key, hash);
  state.sets.set('arrakis:push:v1:members', new Set([USER]));
}

beforeEach(() => {
  state.hashes.clear();
  state.sets.clear();
  state.values.clear();
  state.sessions.clear();
  state.sent.length = 0;
  state.gone.clear();
  state.alerts = [];
});

it('records existing alerts first, then pushes only new unmuted ones without their text (#28)', async () => {
  state.sessions.add('s1');
  subscribe('https://fcm.googleapis.com/a', 's1');
  state.alerts = [alert('event:1')];
  expect(await runPushPass()).toMatchObject({ members: 1, pushed: 0 });
  expect(state.sent).toHaveLength(0);

  state.alerts = [alert('event:1'), alert('event:2'), alert('roadmap:1', 'roadmap')];
  expect(await runPushPass()).toMatchObject({ pushed: 1 });
  expect(state.sent[0].payload).toMatchObject({ title: 'New inbox alert', body: 'Events (1)' });
  expect(JSON.stringify(state.sent[0].payload)).not.toContain('secret');

  expect(await runPushPass()).toMatchObject({ pushed: 0 });
});

it('drops subscriptions whose session signed out or whose browser unsubscribed', async () => {
  state.sessions.add('s1');
  subscribe('https://fcm.googleapis.com/live', 's1');
  subscribe('https://fcm.googleapis.com/signed-out', 's2');
  subscribe('https://fcm.googleapis.com/gone', 's1');
  state.gone.add('https://fcm.googleapis.com/gone');
  expect(await runPushPass()).toMatchObject({ removed: 1 });
  state.alerts = [alert('event:9', 'events', 'urgent')];
  expect(await runPushPass()).toMatchObject({ pushed: 1, removed: 1 });
  expect([...state.hashes.get(`arrakis:push:v1:subs:${USER}`)!.keys()]).toEqual(['https://fcm.googleapis.com/live']);
});
