import { createHash } from 'node:crypto';
import { createReadStream, createWriteStream } from 'node:fs';
import { mkdir, readFile, readdir, rename, rm, stat, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { createInterface } from 'node:readline';
import { Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { createGunzip, createGzip } from 'node:zlib';
import { Cluster, Redis } from 'ioredis';
import { clusterNodesFromEnv, parseRedisUrl } from './connection';

/**
 * Scheduled Redis backups and restore (#30). Works on a single node and on a Cluster (every master is scanned).
 *
 * A backup is `arrakis-redis-<time>.ndjson.gz` plus a `.json` manifest with its SHA-256, key count and size. Each line
 * after the header holds one key (base64 name, remaining TTL, base64 `DUMP` payload). Short-lived or sensitive state
 * that must never be resurrected is skipped: sessions, rate-limit counters, caches, worker leases, admin step-up and
 * one-time-code markers, locks and the avatar cache. Restoring therefore signs everybody out.
 *
 * No `import 'server-only'` style guard here: the restore CLI (`npm run redis:backup`) imports this module directly.
 */
export const BACKUP_PREFIX = 'arrakis-redis-';
const FORMAT = 'arrakis-redis-backup';

export const EXCLUDED_KEYS: readonly RegExp[] = [
  /^arrakis:session:/,
  /^arrakis:rate:/,
  /^arrakis:cache:/,
  /^arrakis:read:/,
  /^arrakis:auth:reverify:/,
  /^arrakis:chat:live:/,
  /^arrakis:\{workers\}:lease:/,
  /^arrakis:\{avatars\}/,
  /^arrakis:admin:v\d+:(step-up|used-code|two-step-pending):/,
  /:resolve-lock:/,
  /^arrakis:\{casino-admin\}:resolve-lock/,
];

export function backupIncludes(key: string): boolean {
  return !EXCLUDED_KEYS.some((pattern) => pattern.test(key));
}

export type BackupManifest = {
  format: typeof FORMAT;
  version: 1;
  file: string;
  createdAt: string;
  keys: number;
  skipped: number;
  bytes: number;
  sha256: string;
  cluster: boolean;
};

export type RedisConnection = Redis | Cluster;

/** A dedicated connection for one backup or restore, closed by the caller. */
export function openBackupConnection(env: { REDIS_URL?: string; REDIS_CLUSTER_NODES?: string }): RedisConnection {
  if (env.REDIS_CLUSTER_NODES) {
    const base = env.REDIS_URL ? parseRedisUrl(env.REDIS_URL) : {};
    return new Cluster(clusterNodesFromEnv(env.REDIS_CLUSTER_NODES), {
      lazyConnect: true,
      redisOptions: { tls: base.tls, username: base.username, password: base.password, connectTimeout: 5_000 },
    });
  }
  if (!env.REDIS_URL) throw new Error('REDIS_URL is not set.');
  return new Redis({ ...parseRedisUrl(env.REDIS_URL), enableOfflineQueue: true, lazyConnect: true });
}

function masters(connection: RedisConnection): Redis[] {
  return connection instanceof Cluster ? connection.nodes('master') : [connection];
}

async function* scanKeys(node: Redis): AsyncGenerator<Buffer> {
  let cursor = '0';
  do {
    const [next, keys] = await node.scanBuffer(cursor, 'COUNT', 500);
    cursor = String(next);
    for (const key of keys) yield key;
  } while (cursor !== '0');
}

function stamp(date: Date): string {
  return date
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d+Z$/, 'Z');
}

/** Writes a new backup into `directory`, then keeps only the newest `retention` backups. */
export async function createBackup(
  connection: RedisConnection,
  options: { directory: string; retention: number; now?: Date },
): Promise<BackupManifest> {
  const directory = resolve(options.directory);
  await mkdir(directory, { recursive: true, mode: 0o700 });
  const created = options.now ?? new Date();
  const file = `${BACKUP_PREFIX}${stamp(created)}.ndjson.gz`;
  const partial = join(directory, `${file}.partial`);
  let keys = 0;
  let skipped = 0;
  const cluster = connection instanceof Cluster;
  if (connection.status === 'wait') await connection.connect();

  async function* lines(): AsyncGenerator<string> {
    yield `${JSON.stringify({ format: FORMAT, version: 1, createdAt: created.toISOString(), cluster })}\n`;
    for (const node of masters(connection)) {
      for await (const key of scanKeys(node)) {
        if (!backupIncludes(key.toString('utf8'))) {
          skipped += 1;
          continue;
        }
        const [dump, ttl] = await Promise.all([node.dumpBuffer(key), node.pttl(key)]);
        if (!dump || ttl === -2) continue; // expired between SCAN and DUMP
        keys += 1;
        yield `${JSON.stringify({ k: key.toString('base64'), t: ttl > 0 ? ttl : 0, d: dump.toString('base64') })}\n`;
      }
    }
  }

  const hash = createHash('sha256');
  let bytes = 0;
  const measure = new Transform({
    transform(chunk: Buffer, _encoding, done) {
      hash.update(chunk);
      bytes += chunk.length;
      done(null, chunk);
    },
  });
  try {
    await pipeline(lines(), createGzip(), measure, createWriteStream(partial, { mode: 0o600 }));
    await rename(partial, join(directory, file));
  } catch (error) {
    await rm(partial, { force: true });
    throw error;
  }
  const manifest: BackupManifest = {
    format: FORMAT,
    version: 1,
    file,
    createdAt: created.toISOString(),
    keys,
    skipped,
    bytes,
    sha256: hash.digest('hex'),
    cluster,
  };
  await writeFile(join(directory, file.replace(/\.ndjson\.gz$/, '.json')), `${JSON.stringify(manifest, null, 2)}\n`, {
    mode: 0o600,
  });
  await pruneBackups(directory, options.retention);
  return manifest;
}

export async function listBackups(directory: string): Promise<BackupManifest[]> {
  const root = resolve(directory);
  let names: string[];
  try {
    names = await readdir(root);
  } catch {
    return [];
  }
  const manifests = await Promise.all(
    names
      .filter((name) => name.startsWith(BACKUP_PREFIX) && name.endsWith('.json'))
      .map(async (name) => {
        try {
          const value = JSON.parse(await readFile(join(root, name), 'utf8')) as BackupManifest;
          return value.format === FORMAT && typeof value.file === 'string' ? value : null;
        } catch {
          return null;
        }
      }),
  );
  return manifests
    .filter((value): value is BackupManifest => value !== null)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function pruneBackups(directory: string, retention: number): Promise<number> {
  const backups = await listBackups(directory);
  const old = backups.slice(Math.max(1, retention));
  for (const backup of old) {
    await rm(join(resolve(directory), backup.file), { force: true });
    await rm(join(resolve(directory), backup.file.replace(/\.ndjson\.gz$/, '.json')), { force: true });
  }
  return old.length;
}

/** Re-reads the archive and compares its SHA-256 and size with the manifest. */
export async function verifyBackup(
  path: string,
): Promise<{ ok: boolean; manifest: BackupManifest | null; reason?: string }> {
  const manifestPath = path.replace(/\.ndjson\.gz$/, '.json');
  let manifest: BackupManifest;
  try {
    manifest = JSON.parse(await readFile(manifestPath, 'utf8')) as BackupManifest;
  } catch {
    return { ok: false, manifest: null, reason: 'The manifest next to the backup is missing or unreadable.' };
  }
  const hash = createHash('sha256');
  let bytes = 0;
  for await (const chunk of createReadStream(path)) {
    hash.update(chunk as Buffer);
    bytes += (chunk as Buffer).length;
  }
  if (bytes !== manifest.bytes) return { ok: false, manifest, reason: 'The file size does not match the manifest.' };
  if (hash.digest('hex') !== manifest.sha256)
    return { ok: false, manifest, reason: 'The checksum does not match the manifest.' };
  return { ok: true, manifest };
}

export type RestoreReport = { total: number; restored: number; existing: number; skipped: number };

/**
 * Restores a verified backup. Dry run by default: counts what would be written and which keys already exist. With
 * `apply`, keys are written with `RESTORE` (their remaining TTL kept); existing keys are left alone unless `replace`.
 */
export async function restoreBackup(
  connection: RedisConnection,
  path: string,
  options: { apply: boolean; replace: boolean },
): Promise<RestoreReport> {
  const check = await verifyBackup(path);
  if (!check.ok) throw new Error(check.reason);
  if (connection.status === 'wait') await connection.connect();
  const report: RestoreReport = { total: 0, restored: 0, existing: 0, skipped: 0 };
  const reader = createInterface({ input: createReadStream(path).pipe(createGunzip()), crlfDelay: Infinity });
  let header = true;
  for await (const line of reader) {
    if (!line) continue;
    const row = JSON.parse(line) as { format?: string; version?: number; k?: string; t?: number; d?: string };
    if (header) {
      header = false;
      if (row.format !== FORMAT || row.version !== 1) throw new Error('This is not an Arrakis Redis backup.');
      continue;
    }
    if (typeof row.k !== 'string' || typeof row.d !== 'string' || typeof row.t !== 'number')
      throw new Error('The backup contains a malformed entry.');
    report.total += 1;
    const key = Buffer.from(row.k, 'base64');
    if (!backupIncludes(key.toString('utf8'))) {
      report.skipped += 1;
      continue;
    }
    const exists = (await connection.exists(key)) === 1;
    if (exists) report.existing += 1;
    if (!options.apply || (exists && !options.replace)) continue;
    const args: Array<string | number | Buffer> = [key, row.t, Buffer.from(row.d, 'base64')];
    if (options.replace) args.push('REPLACE');
    await connection.call('RESTORE', ...args);
    report.restored += 1;
  }
  return report;
}

export async function backupFileSize(path: string): Promise<number | null> {
  try {
    return (await stat(path)).size;
  } catch {
    return null;
  }
}
