import { beforeEach, describe, expect, it, vi } from 'vitest';

const store = new Map<string, unknown>();
const lists = new Map<string, string[]>();
const client = {
  get: vi.fn(async (key: string) => (store.has(key) ? structuredClone(store.get(key)) : null)),
  set: vi.fn(async (key: string, value: unknown) => {
    store.set(
      key,
      typeof value === 'string'
        ? JSON.parse(JSON.stringify(Number.isNaN(Number(value)) ? value : Number(value)))
        : structuredClone(value),
    );
    return 'OK';
  }),
  expire: vi.fn(async () => 1),
  command: vi.fn(async ([name, key, value]: Array<string | number>) => {
    const list = lists.get(String(key)) ?? [];
    lists.set(String(key), list);
    if (name === 'LLEN') return list.length;
    if (name === 'LPUSH') return list.unshift(String(value));
    if (name === 'RPOP') return list.pop() ?? null;
    throw new Error(`Unexpected ${name}`);
  }),
};
vi.mock('../../../src/lib/redis/client', () => ({ getRedisClient: () => client }));

const { exchangeWithBot, FAST_POLL_MS, IDLE_POLL_MS, postgresBotState, queuePostgresRequest, readPostgresRequest } =
  await import('../../../src/features/database/server/postgres-queue');

const OWNER = '100000000000000001';
const rows = {
  kind: 'rows' as const,
  schema: 'public',
  table: 'tickets',
  offset: 0,
  limit: 25,
  orderBy: null,
  descending: false,
  filter: null,
};

beforeEach(() => {
  store.clear();
  lists.clear();
});

describe('owner PostgreSQL request queue', () => {
  it('hands each request to the bot once and keeps its answer for the owner who asked', async () => {
    const id = await queuePostgresRequest(OWNER, rows, 1_000);
    const first = await exchangeWithBot([], 3, 2_000);
    expect(first).toEqual({ pollMs: FAST_POLL_MS, requests: [{ id, ...rows }] });
    expect((await exchangeWithBot([], 3, 3_000)).requests).toEqual([]);
    expect((await readPostgresRequest(id, OWNER))?.status).toBe('running');

    const result = {
      kind: 'rows' as const,
      schema: 'public',
      table: 'tickets',
      columns: [{ name: 'id', type: 'integer', nullable: false, hidden: false }],
      rows: [['1']],
      offset: 0,
      limit: 25,
      total: 1,
      totalCapped: false,
      orderBy: 'id',
      descending: false,
    };
    await exchangeWithBot([{ id, ok: true, result }], 3, 4_000);
    expect(await readPostgresRequest(id, OWNER)).toMatchObject({ status: 'done', answeredAt: 4_000, result });
    // Nobody else can read it.
    expect(await readPostgresRequest(id, '100000000000000002')).toBeNull();
  });

  it('records a refusal and ignores answers to requests it never handed out', async () => {
    const id = await queuePostgresRequest(OWNER, { kind: 'tables' });
    await exchangeWithBot([]);
    await exchangeWithBot([
      { id, ok: false, error: 'That table does not exist.' },
      { id: '00000000-0000-4000-8000-000000000000', ok: false, error: 'nope' },
    ]);
    expect(await readPostgresRequest(id, OWNER)).toMatchObject({
      status: 'failed',
      error: 'That table does not exist.',
    });
  });

  it('slows the bot down when no owner is watching and reports when it last checked', async () => {
    expect(await postgresBotState(10_000)).toEqual({ lastSeenAt: null, online: false });
    expect((await exchangeWithBot([], 3, 10_000)).pollMs).toBe(IDLE_POLL_MS);
    expect(await postgresBotState(20_000)).toEqual({ lastSeenAt: 10_000, online: true });
    expect((await postgresBotState(100_000)).online).toBe(false);
  });

  it('refuses new requests while the bot has a backlog', async () => {
    for (let index = 0; index < 20; index += 1) await queuePostgresRequest(OWNER, { kind: 'tables' });
    await expect(queuePostgresRequest(OWNER, { kind: 'tables' })).rejects.toMatchObject({ statusCode: 429 });
  });
});
