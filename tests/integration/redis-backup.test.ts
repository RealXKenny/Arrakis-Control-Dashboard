import type { Redis } from 'ioredis';
import { mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { configureApplication, connectDirect, integrationTarget } from './helpers/redis-target';

const target = integrationTarget();
configureApplication(target);
vi.mock('../../src/lib/assert-server', () => ({}));
let direct: Redis;
let backup: typeof import('../../src/lib/redis/backup');
let directory: string;

beforeAll(async () => {
  direct = connectDirect(target);
  backup = await import('../../src/lib/redis/backup');
});
beforeEach(async () => {
  await direct.flushdb();
  directory = await mkdtemp(join(tmpdir(), 'arrakis-backup-'));
});
afterAll(async () => {
  await direct.quit();
});

function connection() {
  const client = backup.openBackupConnection({
    REDIS_URL: process.env.TEST_REDIS_URL,
    REDIS_CLUSTER_NODES: process.env.TEST_REDIS_CLUSTER_NODES,
  });
  client.on('error', () => undefined);
  return client;
}

describe('scheduled Redis backups (#30)', () => {
  it('backs up durable keys, skips short-lived ones, verifies and restores without clobbering', async () => {
    await direct.set('arrakis:{guilds}:requirements:g1', '{"text":"hi"}');
    await direct.hset('arrakis:{bm}:v2:listing:a', 'title', 'Fort', 'votes', '3');
    await direct.zadd('arrakis:{roadmap-votes}:v1:counts', 5, 'issue-19');
    await direct.set('arrakis:market-alerts:v1:u1', 'x', 'PX', 3_600_000);
    await direct.set('arrakis:session:abc', 'secret');
    await direct.set('arrakis:rate:x', '1');
    const client = connection();
    try {
      const manifest = await backup.createBackup(client, { directory, retention: 2 });
      expect(manifest.keys).toBe(4);
      expect(manifest.skipped).toBe(2);
      const file = join(directory, manifest.file);
      expect((await backup.verifyBackup(file)).ok).toBe(true);
      // Restore check (#120): every real DUMP payload passes the CRC-64 that RESTORE checks.
      const check = await backup.checkBackupRestore(file);
      expect(check).toMatchObject({ ok: true, keys: 4 });
      expect(check.rdbVersion).toBeGreaterThan(0);

      await direct.flushdb();
      await direct.set('arrakis:{guilds}:requirements:g1', 'newer');
      const dry = await backup.restoreBackup(client, file, { apply: false, replace: false });
      expect(dry).toMatchObject({ total: 4, existing: 1, restored: 0 });
      // A dry run writes nothing. (DBSIZE would only count one node of a cluster, so check each key.)
      for (const key of [
        'arrakis:{bm}:v2:listing:a',
        'arrakis:{roadmap-votes}:v1:counts',
        'arrakis:market-alerts:v1:u1',
      ])
        expect(await direct.exists(key)).toBe(0);

      const applied = await backup.restoreBackup(client, file, { apply: true, replace: false });
      expect(applied).toMatchObject({ restored: 3, existing: 1 });
      expect(await direct.get('arrakis:{guilds}:requirements:g1')).toBe('newer');
      expect(await direct.hget('arrakis:{bm}:v2:listing:a', 'title')).toBe('Fort');
      expect(await direct.zscore('arrakis:{roadmap-votes}:v1:counts', 'issue-19')).toBe('5');
      expect(await direct.pttl('arrakis:market-alerts:v1:u1')).toBeGreaterThan(3_000_000);
      expect(await direct.exists('arrakis:session:abc')).toBe(0);

      await backup.restoreBackup(client, file, { apply: true, replace: true });
      expect(await direct.get('arrakis:{guilds}:requirements:g1')).toBe('{"text":"hi"}');

      // A tampered archive is refused before anything is written.
      await writeFile(file, 'tampered');
      await expect(backup.restoreBackup(client, file, { apply: true, replace: true })).rejects.toThrow(/size|checksum/);
    } finally {
      client.disconnect();
      await rm(directory, { recursive: true, force: true });
    }
  });

  it('keeps only the newest backups', async () => {
    await direct.set('arrakis:{guilds}:requirements:g1', 'x');
    const client = connection();
    try {
      for (let hour = 1; hour <= 4; hour += 1)
        await backup.createBackup(client, { directory, retention: 2, now: new Date(Date.UTC(2026, 11, 1, hour)) });
      const names = (await readdir(directory)).sort();
      expect(names).toEqual([
        'arrakis-redis-20261201T030000Z.json',
        'arrakis-redis-20261201T030000Z.ndjson.gz',
        'arrakis-redis-20261201T040000Z.json',
        'arrakis-redis-20261201T040000Z.ndjson.gz',
      ]);
    } finally {
      client.disconnect();
      await rm(directory, { recursive: true, force: true });
    }
  });
});
