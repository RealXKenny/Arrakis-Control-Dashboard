import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppError } from '../../../src/lib/errors';

const access = { session: { user: { id: '100000000000000001' } }, sessionId: 's', level: 'owner' };
vi.mock('../../../src/features/staff/server/access', () => ({ requireStaffApi: vi.fn(async () => access) }));
vi.mock('../../../src/features/admin/server/step-up', () => ({ requireStepUp: vi.fn() }));
vi.mock('../../../src/lib/security/audit', () => ({ recordAudit: vi.fn() }));
vi.mock('../../../src/features/database/server/postgres-queue', async (original) => ({
  ...(await original<typeof import('../../../src/features/database/server/postgres-queue')>()),
  queuePostgresRequest: vi.fn(async () => '4f1c2a8e-3b7d-4c6a-9e21-0d5b8f7a6c31'),
  postgresBotState: vi.fn(async () => ({ lastSeenAt: null, online: false })),
}));
vi.mock('../../../src/features/database/server/redis-browser', () => ({
  readRedisValue: vi.fn(async (key: string) => ({ key })),
  scanRedisKeys: vi.fn(),
  redisOverview: vi.fn(async () => ({ keys: 0 })),
}));

const { requireStaffApi } = await import('../../../src/features/staff/server/access');
const { requireStepUp } = await import('../../../src/features/admin/server/step-up');
const { recordAudit } = await import('../../../src/lib/security/audit');
const { getRedisDatabase, postPostgresDatabase } = await import('../../../src/features/database/server/http');

const post = (body: unknown) =>
  new Request('https://dashboard.example.com/api/v2/staff/database/postgres', {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: 'https://dashboard.example.com' },
    body: JSON.stringify(body),
  });

beforeEach(() => vi.clearAllMocks());

describe('owner database viewer API', () => {
  it('is for owners only', async () => {
    await getRedisDatabase(new Request('https://dashboard.example.com/api/v2/staff/database/redis'));
    expect(requireStaffApi).toHaveBeenCalledWith('owner', undefined, 120);
  });

  it('asks for the step-up and audits before showing a Redis value', async () => {
    vi.mocked(requireStepUp).mockRejectedValueOnce(new AppError('Confirm', 403, 'STEP_UP_VERIFY_CODE', true));
    await expect(
      getRedisDatabase(new Request('https://dashboard.example.com/api/v2/staff/database/redis?key=arrakis:x')),
    ).rejects.toMatchObject({ code: 'STEP_UP_VERIFY_CODE' });
    expect(recordAudit).not.toHaveBeenCalled();
    await getRedisDatabase(new Request('https://dashboard.example.com/api/v2/staff/database/redis?key=arrakis:x'));
    expect(recordAudit).toHaveBeenCalledWith(expect.objectContaining({ event: 'owner.database_redis_key' }));
  });

  it('needs the step-up for table rows but not for the table list', async () => {
    const tables = await postPostgresDatabase(post({ request: { kind: 'tables' } }));
    expect(tables.status).toBe(202);
    expect(requireStepUp).not.toHaveBeenCalled();
    await postPostgresDatabase(
      post({
        request: {
          kind: 'rows',
          schema: 'public',
          table: 'tickets',
          offset: 0,
          limit: 25,
          orderBy: null,
          descending: false,
          filter: null,
        },
      }),
    );
    expect(requireStepUp).toHaveBeenCalledOnce();
    expect(recordAudit).toHaveBeenCalledWith(
      expect.objectContaining({
        event: 'owner.database_postgres_rows',
        data: { table: 'public.tickets', filtered: false },
      }),
    );
  });

  it('refuses table names that are not plain identifiers', async () => {
    await expect(
      postPostgresDatabase(
        post({
          request: {
            kind: 'rows',
            schema: 'public',
            table: 'tickets; drop table x',
            offset: 0,
            limit: 25,
            orderBy: null,
            descending: false,
            filter: null,
          },
        }),
      ),
    ).rejects.toMatchObject({ statusCode: 400 });
  });
});
