import '../assert-server';
import { Cluster, Redis, type ClusterOptions, type RedisOptions } from 'ioredis';
import { getServerEnv } from '../../config/env';
import { describeOperationalError } from '../errors';
import { createLogger } from '../logger';
import { assertSingleSlot, clusterNodesFromEnv, parseRedisUrl } from './connection';
import { observeSeconds } from '../metrics/registry';

function decode<T>(value: string): T {
  try {
    return JSON.parse(value) as T;
  } catch {
    return value as T;
  }
}

function encode(value: unknown): string {
  // Dev note: strings stay strings; surprise JSON is how sandworms happen.
  return typeof value === 'string' ? value : JSON.stringify(value);
}

/** How long a command waits for a (re)connection before failing fast instead of hanging a request. */
const READY_WAIT_MS = 1_500;

type Connection = Redis | Cluster;

const log = createLogger('REDIS');

/** Reconnect forever with a short, capped, jittered backoff: a later request can always recover. */
function endlessRetry(attempt: number): number {
  return Math.min(attempt * 150, 2_000) + Math.floor(Math.random() * 100);
}

function standaloneOptions(url: string): RedisOptions {
  return { ...parseRedisUrl(url), retryStrategy: endlessRetry, maxRetriesPerRequest: 1 };
}

function createConnection(url: string | undefined, clusterNodes: string | undefined): Connection {
  if (clusterNodes) {
    const base: RedisOptions = url ? parseRedisUrl(url) : {};
    const options: ClusterOptions = {
      lazyConnect: true,
      enableOfflineQueue: false,
      enableReadyCheck: true,
      maxRedirections: 16,
      retryDelayOnFailover: 300,
      retryDelayOnClusterDown: 500,
      slotsRefreshTimeout: 5_000,
      clusterRetryStrategy: endlessRetry,
      redisOptions: {
        connectTimeout: base.connectTimeout,
        keepAlive: base.keepAlive,
        noDelay: base.noDelay,
        maxRetriesPerRequest: 1,
        tls: base.tls,
        username: base.username,
        password: base.password,
        // Redis Cluster has a single database; `db` is deliberately not forwarded.
      },
    };
    return new Cluster(clusterNodesFromEnv(clusterNodes), options);
  }
  if (!url) throw new Error('REDIS_URL is required.');
  return new Redis(standaloneOptions(url));
}

/** Carry the last socket/auth failure so callers can log why Redis is down, not only that it is. */
export function unavailableError(cause: Error | undefined): Error {
  if (!cause) return new Error('Redis is unavailable.');
  return new Error(`Redis is unavailable: ${describeOperationalError(cause)}`, { cause });
}

/** One shared wait per connection; see ready(). */
const pendingReady = new WeakMap<Connection, Promise<void>>();

/**
 * Make sure the connection is usable, connecting lazily on first use. Offline queueing is off, so
 * a dead Redis fails within READY_WAIT_MS rather than stalling requests, and a recovered Redis is
 * picked up by the very next command.
 *
 * Every command issued while the connection is still coming up shares one wait (one `ready` and one
 * `end` listener), however many there are. A listener per command used to pass Node's limit of ten
 * when startup work (workers, the #176 cache warm-up) sent its first commands together, which printed
 * a MaxListenersExceededWarning.
 */
async function ready(connection: Connection, lastError: () => Error | undefined): Promise<void> {
  if (connection.status === 'ready') return;
  if (connection.status === 'end') throw new Error('Redis connection is closed.');
  const pending = pendingReady.get(connection);
  if (pending) return pending;
  if (connection.status === 'wait') void connection.connect().catch(() => undefined);

  let settled = false;
  const wait = new Promise<void>((resolve, reject) => {
    const finish = (error?: Error) => {
      settled = true;
      clearTimeout(timer);
      connection.off('ready', onReady);
      connection.off('end', onEnd);
      pendingReady.delete(connection);
      if (error) reject(error);
      else resolve();
    };
    const onReady = () => finish();
    const onEnd = () => finish(new Error('Redis connection is closed.'));
    const timer = setTimeout(() => finish(unavailableError(lastError())), READY_WAIT_MS);
    connection.on('ready', onReady);
    connection.on('end', onEnd);
    // The state may have flipped between the check above and registering listeners.
    if (connection.status === 'ready') finish();
  });
  // Only share a wait that is still running (finish() may already have run inside the executor).
  if (!settled) pendingReady.set(connection, wait);
  return wait;
}

/**
 * Small command surface used across the app, backed by ioredis. Works against a single node or a
 * Redis Cluster (when `clusterNodes` is given) without callers knowing which.
 */
export function createDashboardRedis(url: string | undefined, options: { clusterNodes?: string } = {}) {
  const clustered = Boolean(options.clusterNodes);
  const connection = createConnection(url, options.clusterNodes);
  // Errors reach callers through unavailableError(); this only reports state changes, once each,
  // so a Redis outage is visible in the console without one line per retry.
  let lastError: Error | undefined;
  let reportedDown = false;
  connection.on('error', (error: Error) => {
    lastError = error;
    if (reportedDown) return;
    reportedDown = true;
    log.warn('Redis connection unavailable; retrying automatically.', { reason: describeOperationalError(error) });
  });
  connection.on('ready', () => {
    lastError = undefined;
    if (!reportedDown) return;
    reportedDown = false;
    // Dev note: the spice is flowing again.
    log.info('Redis connection restored.');
  });

  async function command(args: Array<string | number>): Promise<unknown> {
    const started = performance.now();
    const [name, ...rest] = args;
    let outcome = 'ok';
    try {
      await ready(connection, () => lastError);
      return await connection.call(String(name), ...rest.map(String));
    } catch (error) {
      outcome = 'error';
      throw error;
    } finally {
      // Command name only (#23); keys and values never become labels.
      observeSeconds(
        'arrakis_redis_command_duration_seconds',
        { command: String(name).toUpperCase(), outcome },
        (performance.now() - started) / 1000,
      );
    }
  }

  return {
    command,
    async get<T = unknown>(key: string): Promise<T | null> {
      const value = await command(['GET', key]);
      return value === null ? null : decode<T>(String(value));
    },
    set(key: string, value: unknown, options: { ex?: number; nx?: boolean; xx?: boolean } = {}) {
      const args: Array<string | number> = ['SET', key, encode(value)];
      if (options.ex !== undefined) args.push('EX', options.ex);
      if (options.nx) args.push('NX');
      if (options.xx) args.push('XX');
      return command(args);
    },
    del(key: string) {
      return command(['DEL', key]);
    },
    eval(script: string, keys: string[], args: Array<string | number>) {
      if (clustered) assertSingleSlot(keys);
      return command(['EVAL', script, keys.length, ...keys, ...args]);
    },
    zadd(key: string, entry: { score: number; member: unknown }) {
      return command(['ZADD', key, entry.score, encode(entry.member)]);
    },
    async zrange<T extends unknown[]>(
      key: string,
      min: number,
      max: number,
      options: { byScore: boolean; limit?: number; reverse?: boolean },
    ): Promise<T> {
      const args: (string | number)[] = options.byScore
        ? options.reverse
          ? ['ZREVRANGEBYSCORE', key, max, min]
          : ['ZRANGEBYSCORE', key, min, max]
        : ['ZRANGE', key, min, max];
      if (options.byScore && options.limit !== undefined) args.push('LIMIT', 0, options.limit);
      const values = await command(args);
      if (!Array.isArray(values)) throw new Error('Invalid Redis sorted-set response');
      return values.map((value) => decode(String(value))) as T;
    },
    zremrangebyscore(key: string, min: number, max: number) {
      return command(['ZREMRANGEBYSCORE', key, min, max]);
    },
    expire(key: string, seconds: number) {
      return command(['EXPIRE', key, seconds]);
    },
    /**
     * One SCAN step for the owner's database viewer. On a Cluster SCAN only sees one node, so the cursor is
     * `<master index>:<node cursor>` and walks every master in turn; `0` starts and ends the walk.
     */
    async scanPage(
      cursor: string,
      options: { match: string; count: number },
    ): Promise<{ cursor: string; keys: string[] }> {
      await ready(connection, () => lastError);
      const nodes: Redis[] = connection instanceof Cluster ? connection.nodes('master') : [connection];
      const [rawIndex, rawPosition] = cursor.includes(':') ? cursor.split(':', 2) : ['0', cursor];
      let index = Number(rawIndex);
      if (!Number.isSafeInteger(index) || index < 0 || index >= nodes.length) return { cursor: '0', keys: [] };
      const node = nodes[index] as Redis;
      const [next, keys] = await node.scan(rawPosition || '0', 'MATCH', options.match, 'COUNT', options.count);
      let position = String(next);
      if (position === '0') {
        index += 1;
        position = '0';
      }
      return { cursor: index >= nodes.length ? '0' : `${index}:${position}`, keys };
    },
    /**
     * `INFO <section>` from every master, in master order (one entry on a single node). Memory limits and usage are per
     * node in a Cluster, so callers that judge memory pressure need each node's own reading, not one random node's.
     */
    async infoEachNode(section: string): Promise<string[]> {
      await ready(connection, () => lastError);
      const nodes: Redis[] = connection instanceof Cluster ? connection.nodes('master') : [connection];
      return Promise.all(nodes.map(async (node) => String(await node.call('INFO', section))));
    },
    /**
     * One SCAN step that also estimates each key's memory (`MEMORY USAGE`, Redis' default sampling), for the weekly
     * key-group growth report (#158). Same cursor format as `scanPage`. `MEMORY USAGE` is sent to the node the key
     * was found on in one pipeline, so a Cluster never has to route it; a key that vanished between SCAN and
     * `MEMORY USAGE` comes back with 0 bytes.
     */
    async memoryScanPage(cursor: string, count: number): Promise<{ cursor: string; keys: Array<[string, number]> }> {
      await ready(connection, () => lastError);
      const nodes: Redis[] = connection instanceof Cluster ? connection.nodes('master') : [connection];
      const [rawIndex, rawPosition] = cursor.includes(':') ? cursor.split(':', 2) : ['0', cursor];
      let index = Number(rawIndex);
      if (!Number.isSafeInteger(index) || index < 0 || index >= nodes.length) return { cursor: '0', keys: [] };
      const node = nodes[index] as Redis;
      const [next, found] = await node.scan(rawPosition || '0', 'COUNT', count);
      const keys: Array<[string, number]> = [];
      if (found.length) {
        const pipeline = node.pipeline();
        for (const key of found) pipeline.call('MEMORY', 'USAGE', key);
        const replies = (await pipeline.exec()) ?? [];
        found.forEach((key, at) => {
          const [error, bytes] = replies[at] ?? [null, 0];
          const size = error ? 0 : Number(bytes);
          keys.push([key, Number.isFinite(size) && size > 0 ? size : 0]);
        });
      }
      let position = String(next);
      if (position === '0') {
        index += 1;
        position = '0';
      }
      return { cursor: index >= nodes.length ? '0' : `${index}:${position}`, keys };
    },
    /** Keys across every master (DBSIZE on each). */
    async dbsize(): Promise<number> {
      await ready(connection, () => lastError);
      const nodes: Redis[] = connection instanceof Cluster ? connection.nodes('master') : [connection];
      const sizes = await Promise.all(nodes.map((node) => node.dbsize()));
      return sizes.reduce((sum, size) => sum + size, 0);
    },
    close() {
      connection.disconnect();
    },
  };
}

type DashboardRedis = ReturnType<typeof createDashboardRedis>;
const globals = globalThis as typeof globalThis & { arrakisRedisClient?: DashboardRedis };
export function getRedisClient(): DashboardRedis | null {
  const env = getServerEnv();
  if (!env.REDIS_URL && !env.REDIS_CLUSTER_NODES) {
    if (env.NODE_ENV === 'production') throw new Error('REDIS_URL is required in production.');
    return null;
  }
  // Dev note: one Redis connection is enough spice for every Next.js bundle.
  return (globals.arrakisRedisClient ??= createDashboardRedis(env.REDIS_URL, {
    clusterNodes: env.REDIS_CLUSTER_NODES,
  }));
}
