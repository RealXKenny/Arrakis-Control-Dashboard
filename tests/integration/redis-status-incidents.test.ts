import type { Redis } from 'ioredis';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { configureApplication, connectDirect, integrationTarget } from './helpers/redis-target';
import { statusIncidentKeys } from '../../src/lib/redis/keys';

const target = integrationTarget();
configureApplication(target);

const access = { session: { user: { id: '301914254000000001' } }, sessionId: 's', level: 'moderator' as string };
vi.mock('../../src/features/staff/server/access', () => ({
  requireStaffApi: vi.fn(async (tier: string) => {
    const order = ['member', 'moderator', 'admin', 'owner'];
    if (order.indexOf(access.level) < order.indexOf(tier)) {
      const { AppError } = await import('../../src/lib/errors');
      throw new AppError('denied', 403, 'ADMIN_REQUIRED', true);
    }
    return access;
  }),
}));
vi.mock('../../src/server/http', async (original) => ({
  ...(await original<typeof import('../../src/server/http')>()),
  requireApiSession: vi.fn(async () => ({ user: { id: '301914254000000002' } })),
}));
vi.mock('../../src/lib/security/audit', () => ({ recordAudit: vi.fn(async () => undefined) }));

let direct: Redis;
let store: typeof import('../../src/features/server-status/server/incidents-store');
let http: typeof import('../../src/features/server-status/server/incidents-http');
beforeAll(async () => {
  direct = connectDirect(target);
  store = await import('../../src/features/server-status/server/incidents-store');
  http = await import('../../src/features/server-status/server/incidents-http');
});
beforeEach(async () => {
  await direct.flushdb();
  access.level = 'moderator';
});
afterAll(async () => {
  await direct.quit();
  (globalThis as { arrakisRedisClient?: { close(): void } }).arrakisRedisClient?.close();
});

const post = (body: unknown) =>
  new Request('https://dashboard.example.com/api/v2/status/incidents', {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: 'https://dashboard.example.com' },
    body: JSON.stringify(body),
  });
const opening = {
  action: 'open',
  title: 'Game server lagging',
  impact: 'major',
  state: 'investigating',
  message: 'Checking the host',
};

describe('service status incidents storage and API (#156)', () => {
  it('stores incidents without expiry, refuses a stale revision and keeps history readable', async () => {
    const first = await store.changeIncidents({ ...opening, revision: null } as never);
    expect(await direct.ttl(statusIncidentKeys.board)).toBe(-1);
    await expect(store.changeIncidents({ ...opening, revision: null } as never)).rejects.toMatchObject({
      statusCode: 409,
      code: 'INCIDENTS_CONFLICT',
    });
    const id = first.incidents[0]!.id;
    const resolved = await store.changeIncidents({
      action: 'update',
      revision: first.revision,
      id,
      state: 'resolved',
      message: 'Host replaced',
    });
    const board = await store.readIncidentBoard();
    expect(board.revision).toBe(resolved.revision);
    expect(board.incidents[0]).toMatchObject({ state: 'resolved' });
  });

  it('lets members read, moderators post and only administrators remove', async () => {
    let view = (await (await http.getIncidents()).json()) as { revision: string | null; open: { id: string }[] };
    expect(view).toMatchObject({ revision: null, open: [], history: [] });
    view = (await (await http.postIncidents(post({ ...opening, revision: null }))).json()) as typeof view;
    expect(view.open).toHaveLength(1);
    const id = view.open[0]!.id;
    await expect(http.postIncidents(post({ action: 'remove', revision: view.revision, id }))).rejects.toMatchObject({
      statusCode: 403,
    });
    access.level = 'admin';
    view = (await (
      await http.postIncidents(post({ action: 'remove', revision: view.revision, id }))
    ).json()) as typeof view;
    expect(view.open).toHaveLength(0);
    await expect(http.postIncidents(post({ action: 'open', revision: view.revision }))).rejects.toMatchObject({
      statusCode: 400,
    });
  });

  it('refuses a damaged board rather than showing it as empty', async () => {
    await direct.set(statusIncidentKeys.board, '{"revision":"x","incidents":[{"bad":true}]}');
    await expect(store.readIncidentBoard()).rejects.toThrow();
    await expect(http.getIncidents()).rejects.toMatchObject({ statusCode: 503 });
  });
});
