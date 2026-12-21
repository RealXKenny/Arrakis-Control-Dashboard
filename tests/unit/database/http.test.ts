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
  readPostgresRequest: vi.fn(),
}));
vi.mock('../../../src/features/database/server/redis-browser', () => ({
  readRedisValue: vi.fn(async (key: string) => ({ key })),
  scanRedisKeys: vi.fn(),
  redisOverview: vi.fn(async () => ({ keys: 0 })),
}));

const { requireStaffApi } = await import('../../../src/features/staff/server/access');
const { requireStepUp } = await import('../../../src/features/admin/server/step-up');
const { recordAudit } = await import('../../../src/lib/security/audit');
const { getPostgresDatabase, getRedisDatabase, postPostgresDatabase } =
  await import('../../../src/features/database/server/http');
const { readPostgresRequest } = await import('../../../src/features/database/server/postgres-queue');
const { readRedisValue } = await import('../../../src/features/database/server/redis-browser');
const ROWS_ID = '4f1c2a8e-3b7d-4c6a-9e21-0d5b8f7a6c31';
const csvUrl = (id = ROWS_ID) =>
  new Request(`https://dashboard.example.com/api/v2/staff/database/postgres?id=${id}&format=csv`);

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
  it('downloads the rows on screen as CSV after the same step-up, with hidden columns kept hidden', async () => {
    vi.mocked(readPostgresRequest).mockResolvedValue({
      id: ROWS_ID,
      status: 'done',
      createdAt: 1,
      answeredAt: 2,
      error: null,
      result: {
        kind: 'rows',
        schema: 'public',
        table: 'tickets',
        columns: [
          { name: 'id', type: 'int4', nullable: false, hidden: false },
          { name: 'note', type: 'text', nullable: true, hidden: false },
          { name: 'token', type: 'text', nullable: true, hidden: true },
        ],
        rows: [
          ['1', 'Hello, "Fremen"', 'leaked-if-not-masked'],
          ['2', null, '[hidden]'],
        ],
        offset: 25,
        limit: 25,
        total: 27,
        totalCapped: false,
        orderBy: null,
        descending: false,
      },
    });
    vi.mocked(requireStepUp).mockRejectedValueOnce(new AppError('Confirm', 403, 'STEP_UP_VERIFY_CODE', true));
    await expect(getPostgresDatabase(csvUrl())).rejects.toMatchObject({ code: 'STEP_UP_VERIFY_CODE' });
    expect(readPostgresRequest).not.toHaveBeenCalled();
    expect(recordAudit).not.toHaveBeenCalled();

    const response = await getPostgresDatabase(csvUrl());
    expect(response.headers.get('content-type')).toBe('text/csv; charset=utf-8');
    expect(response.headers.get('content-disposition')).toBe('attachment; filename="public.tickets-rows-26-27.csv"');
    expect(response.headers.get('cache-control')).toBe('no-store');
    const text = await response.text();
    expect(text).toBe('id,note,token\r\n1,"Hello, ""Fremen""",[hidden]\r\n2,,[hidden]\r\n');
    expect(text).not.toContain('leaked');
    expect(readPostgresRequest).toHaveBeenCalledWith(ROWS_ID, access.session.user.id);
    expect(recordAudit).toHaveBeenCalledWith(
      expect.objectContaining({
        event: 'owner.database_postgres_csv',
        data: { table: 'public.tickets', rows: 2, offset: 25 },
      }),
    );
  });

  it('refuses a CSV for a request that is not a finished page of rows', async () => {
    vi.mocked(readPostgresRequest).mockResolvedValue({
      id: ROWS_ID,
      status: 'queued',
      createdAt: 1,
      answeredAt: null,
      error: null,
      result: null,
    });
    await expect(getPostgresDatabase(csvUrl())).rejects.toMatchObject({ code: 'NO_ROWS' });
    vi.mocked(readPostgresRequest).mockResolvedValue(null);
    await expect(getPostgresDatabase(csvUrl())).rejects.toMatchObject({ code: 'NOT_FOUND' });
    expect(recordAudit).not.toHaveBeenCalled();
  });

  it('downloads a Redis value as CSV after the step-up, and a hidden one stays hidden', async () => {
    vi.mocked(readRedisValue).mockResolvedValueOnce({
      key: 'arrakis:session:abc',
      type: 'string',
      ttl: null,
      size: 10,
      hidden: true,
      truncated: false,
      value: '[hidden]',
      entries: [],
    });
    const url = 'https://dashboard.example.com/api/v2/staff/database/redis?key=arrakis:session:abc&format=csv';
    const response = await getRedisDatabase(new Request(url));
    expect(requireStepUp).toHaveBeenCalledOnce();
    expect(await response.text()).toBe('key,value\r\narrakis:session:abc,[hidden]\r\n');
    expect(response.headers.get('content-disposition')).toBe('attachment; filename="arrakis_session_abc.csv"');
    expect(recordAudit).toHaveBeenCalledWith(
      expect.objectContaining({ event: 'owner.database_redis_csv', data: { key: 'arrakis:session:abc' } }),
    );
  });
});
