import { randomUUID } from 'node:crypto';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  session: vi.fn(),
  linked: vi.fn(),
  request: vi.fn(),
  get: vi.fn(),
  eval: vi.fn(),
  limit: vi.fn(),
  budget: vi.fn(),
  audit: vi.fn(),
}));
vi.mock('../../src/features/auth/server/session', () => ({ currentSession: mocks.session }));
vi.mock('../../src/features/player/server/linked-player', () => ({ getLinkedPlayer: mocks.linked }));
vi.mock('../../src/server/integrations/dune', () => ({ getDuneClient: () => ({ request: mocks.request }) }));
// The real store runs against a mocked Redis client, so permission resolution (leader shortcut, fail-closed read,
// revision compare-and-set result handling) is exercised exactly as in production.
vi.mock('../../src/lib/redis/client', () => ({
  getRedisClient: () => ({ get: mocks.get, eval: mocks.eval }),
}));
vi.mock('../../src/lib/security/rate-limit', () => ({ checkRateLimit: mocks.limit }));
vi.mock('../../src/server/read-budget', () => ({ spendReadBudget: mocks.budget }));
vi.mock('../../src/lib/security/audit', () => ({ recordAudit: mocks.audit }));
vi.mock('../../src/config/env', () => ({
  getServerEnv: () => ({ APP_URL: 'https://dashboard.test', NODE_ENV: 'test', LOG_LEVEL: 'FATAL' }),
}));
import { GET, POST } from '../../src/app/api/v2/guilds/[guildId]/ranks/route';

const context = (guildId = '2') => ({ params: Promise.resolve({ guildId }) });
const read = () => GET(new Request('https://dashboard.test/api/v2/guilds/2/ranks'), context());
const write = (body: unknown, origin = 'https://dashboard.test') =>
  POST(
    new Request('https://dashboard.test/api/v2/guilds/2/ranks', {
      method: 'POST',
      headers: { origin, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }),
    context(),
  );
const asRole = (role: number) =>
  mocks.request.mockResolvedValue({
    rows: [{ player_id: 'pawn', controller_id: 'controller', role_id: role, character_name: 'Stilgar' }],
  });
const stored = (ranks: { officer: string[]; member: string[] } = { officer: ['bank'], member: [] }) => ({
  guildId: '2',
  revision: randomUUID(),
  ranks,
  updatedAt: '2026-12-16T00:00:00.000Z',
  updatedBy: 'Leader',
});

beforeEach(() => {
  vi.resetAllMocks();
  mocks.session.mockResolvedValue({ user: { id: 'member', username: 'Member' }, guildId: 'g', roleIds: ['v'] });
  mocks.linked.mockResolvedValue({ linked: true, pawnId: 'pawn', controllerId: 'controller' });
  mocks.limit.mockResolvedValue({ allowed: true });
  mocks.budget.mockResolvedValue({ allowed: true });
  mocks.get.mockResolvedValue(JSON.stringify(stored()));
  mocks.eval.mockResolvedValue('ok');
  asRole(100);
});

describe('guild rank permissions API (#116)', () => {
  it('lets any current member read the rules and their own permissions, but not who saved them', async () => {
    asRole(50);
    mocks.get.mockResolvedValue(null);
    const response = await read();
    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toBe('no-store');
    const body = await response.json();
    expect(body.data).toMatchObject({ canEdit: false, updatedBy: null, own: { bank: true, events: false } });
    mocks.request.mockResolvedValue({ rows: [{ player_id: 'someone-else', role_id: 100 }] });
    expect((await read()).status).toBe(403);
  });

  it('lets only the freshly verified leader save, from this origin, with the loaded revision', async () => {
    const current = stored();
    mocks.get.mockResolvedValue(JSON.stringify(current));
    const change = { revision: current.revision, ranks: { officer: ['events', 'bank'], member: [] } };
    const response = await write(change);
    expect(response.status).toBe(200);
    expect(mocks.eval).toHaveBeenCalledTimes(1);
    const [, keys, args] = mocks.eval.mock.calls[0];
    expect(keys).toEqual(['arrakis:{guilds}:ranks:2']);
    expect(args[0]).toBe(current.revision);
    // Saved in canonical order, with the leader's fresh roster name and a new revision.
    expect(JSON.parse(args[1])).toMatchObject({
      guildId: '2',
      ranks: { officer: ['bank', 'events'], member: [] },
      updatedBy: 'Stilgar',
    });
    expect(JSON.parse(args[1]).revision).not.toBe(current.revision);
    expect(mocks.audit).toHaveBeenCalledWith(expect.objectContaining({ event: 'guild.ranks_updated' }));
    expect((await response.json()).data).toMatchObject({ canEdit: true, updatedBy: 'Stilgar' });

    expect((await write(change, 'https://evil.test')).status).toBe(403);
    for (const role of [50, 1]) {
      asRole(role);
      const refused = await write(change);
      expect(refused.status).toBe(403);
      expect((await refused.json()).code).toBe('GUILD_LEADER_REQUIRED');
    }
    expect(mocks.eval).toHaveBeenCalledTimes(1);
  });

  it('gives officers and members no management permission when the settings cannot be read', async () => {
    asRole(50);
    mocks.get.mockRejectedValue(new Error('redis down'));
    expect((await (await read()).json()).ok).toBe(false);
    mocks.get.mockResolvedValue('{"not":"a rank document"}');
    expect((await read()).status).toBe(500);
  });

  it('refuses malformed settings before touching storage', async () => {
    for (const body of [
      { revision: null, ranks: { officer: ['admin'], member: [] } },
      { revision: null, ranks: { officer: [], member: [], leader: ['bank'] } },
      { revision: null },
    ])
      expect((await write(body)).status).toBe(400);
    expect(mocks.eval).not.toHaveBeenCalled();
  });

  it('passes a stale-revision conflict through unchanged', async () => {
    mocks.eval.mockResolvedValue('conflict');
    const response = await write({ revision: randomUUID(), ranks: { officer: [], member: [] } });
    expect(response.status).toBe(409);
    expect((await response.json()).code).toBe('GUILD_RANKS_CONFLICT');
  });
});
