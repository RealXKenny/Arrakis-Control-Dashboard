import { beforeEach, describe, expect, it, vi } from 'vitest';

const data = new Map<string, { type: string; value: unknown; ttl?: number }>();
const commands: string[] = [];

function call(args: Array<string | number>): unknown {
  const [name, key, ...rest] = args.map(String);
  commands.push(name);
  const item = data.get(key);
  switch (name) {
    case 'TYPE':
      return item?.type ?? 'none';
    case 'TTL':
      return item ? (item.ttl ?? -1) : -2;
    case 'STRLEN':
      return String(item?.value ?? '').length;
    case 'GETRANGE':
      return String(item?.value ?? '').slice(Number(rest[0]), Number(rest[1]) + 1);
    case 'HLEN':
      return Object.keys(item?.value as object).length;
    case 'HSCAN':
      return ['0', Object.entries(item?.value as object).flat()];
    case 'LLEN':
      return (item?.value as unknown[]).length;
    case 'LRANGE':
      return (item?.value as unknown[]).slice(Number(rest[0]), Number(rest[1]) + 1);
    case 'ZCARD':
      return (item?.value as unknown[]).length / 2;
    case 'ZRANGE':
      return item?.value;
    case 'INFO':
      return key === 'server'
        ? 'redis_version:7.4.1\r\nuptime_in_seconds:172800\r\n'
        : key === 'memory'
          ? 'used_memory_human:12.5M\r\n'
          : 'cluster_enabled:0\r\n';
    default:
      throw new Error(`Unexpected command ${name}`);
  }
}

const client = {
  command: vi.fn(async (args: Array<string | number>) => call(args)),
  scanPage: vi.fn(async (cursor: string, { match }: { match: string }) => {
    const pattern = new RegExp(`^${match.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')}$`);
    const keys = [...data.keys()].filter((key) => pattern.test(key));
    // Two pages: the first half, then the rest.
    const half = Math.ceil(keys.length / 2);
    return cursor === '0' ? { cursor: '0:7', keys: keys.slice(0, half) } : { cursor: '0', keys: keys.slice(half) };
  }),
  dbsize: vi.fn(async () => data.size),
};
vi.mock('../../../src/lib/redis/client', () => ({ getRedisClient: () => client }));
const memoryView = {
  reading: null,
  alert: { alerting: false, since: null, peakPercent: null },
  report: null,
  firstReportDay: null,
};
vi.mock('../../../src/features/server-status/server/redis-memory', () => ({
  readRedisMemoryView: async () => memoryView,
}));

const { HIDDEN, isHiddenKey, presentValue, readRedisValue, redisOverview, scanRedisKeys } =
  await import('../../../src/features/database/server/redis-browser');

beforeEach(() => {
  data.clear();
  commands.length = 0;
});

describe('owner Redis browser', () => {
  it('hides credential fields inside JSON values', () => {
    const shown = presentValue(
      JSON.stringify({ id: '1', passwordHash: 'scrypt$abc', nested: { refreshToken: 'sealed', name: 'Paul' } }),
    );
    expect(JSON.parse(shown)).toEqual({
      id: '1',
      passwordHash: HIDDEN,
      nested: { refreshToken: HIDDEN, name: 'Paul' },
    });
    expect(presentValue('plain text')).toBe('plain text');
    expect(presentValue('{not json')).toBe('{not json');
  });

  it('hides whole values of sign-in and security keys', async () => {
    expect(isHiddenKey('arrakis:session:abc')).toBe(true);
    expect(isHiddenKey('arrakis:admin:v1:two-step:100000000000000001')).toBe(true);
    expect(isHiddenKey('arrakis:{staff}:v1:grants')).toBe(false);
    data.set('arrakis:session:abc', { type: 'string', value: '{"userId":"1"}', ttl: 3600 });
    const view = await readRedisValue('arrakis:session:abc');
    expect(view).toMatchObject({ hidden: true, value: null, ttl: 3600, type: 'string' });
    expect(commands).not.toContain('GETRANGE');
  });

  it('shows strings, hashes, lists and sorted sets with their size', async () => {
    data.set('s', { type: 'string', value: '{"a":1}' });
    data.set('h', { type: 'hash', value: { one: '1', secretKey: 'x' } });
    data.set('l', { type: 'list', value: ['a', 'b'] });
    data.set('z', { type: 'zset', value: ['m', '5'] });
    expect(await readRedisValue('s')).toMatchObject({ value: '{\n  "a": 1\n}', size: 7, ttl: null, truncated: false });
    expect((await readRedisValue('h')).entries).toEqual([
      { field: 'one', value: '1' },
      { field: 'secretKey', value: HIDDEN },
    ]);
    expect(await readRedisValue('l')).toMatchObject({
      size: 2,
      entries: [
        { field: '0', value: 'a' },
        { field: '1', value: 'b' },
      ],
    });
    expect((await readRedisValue('z')).entries).toEqual([{ field: null, value: 'm', score: '5' }]);
  });

  it('refuses a key that does not exist', async () => {
    await expect(readRedisValue('missing')).rejects.toMatchObject({ statusCode: 404 });
  });

  it('scans until it has a page and returns sorted keys with type and TTL', async () => {
    data.set('arrakis:b', { type: 'string', value: '1', ttl: 60 });
    data.set('arrakis:a', { type: 'hash', value: {} });
    data.set('other', { type: 'string', value: '1' });
    const page = await scanRedisKeys('arrakis:*', '0');
    expect(page.cursor).toBe('0');
    expect(page.keys).toEqual([
      { key: 'arrakis:a', type: 'hash', ttl: null },
      { key: 'arrakis:b', type: 'string', ttl: 60 },
    ]);
  });

  it('reads the overview from INFO and DBSIZE only', async () => {
    data.set('k', { type: 'string', value: '1' });
    expect(await redisOverview()).toEqual({
      keys: 1,
      version: '7.4.1',
      usedMemory: '12.5M',
      uptimeDays: 2,
      cluster: false,
      memory: memoryView,
    });
    expect(new Set(commands)).toEqual(new Set(['INFO']));
  });
});
