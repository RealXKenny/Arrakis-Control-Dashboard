import '../../../lib/assert-server';
import { AppError } from '../../../lib/errors';
import { getRedisClient } from '../../../lib/redis/client';
import { readRedisMemoryView } from '../../server-status/server/redis-memory';
import {
  REDIS_ENTRY_LIMIT,
  REDIS_STRING_LIMIT,
  type RedisEntry,
  type RedisKeyRow,
  type RedisKeyType,
  type RedisOverview,
  type RedisScanPage,
  type RedisValueView,
} from '../model';

/**
 * Read-only Redis browser for the owner database viewer. Only SCAN, TYPE, TTL, the read commands per type and
 * INFO/DBSIZE are ever sent; nothing here writes, renames or deletes a key.
 *
 * Owners see everything except secrets: keys that hold sign-in or security state show no value at all, and inside any
 * JSON value a field whose name looks like a credential reads `[hidden]`.
 */

/** Keys whose values are never shown: sessions, two-step/step-up state, poker bearer tokens, image bytes. */
const HIDDEN_KEYS: readonly RegExp[] = [
  /^arrakis:session:/,
  /^arrakis:session-epoch:/,
  /^arrakis:admin:/,
  /^arrakis:auth:reverify:/,
  /^arrakis:poker:session:/,
  /^arrakis:\{avatars\}/,
  /^arrakis:push:/,
];

/** JSON field names that hold credentials (password hashes, sealed tokens, TOTP secrets, recovery codes, keys). */
const SECRET_FIELD = /(password|secret|token|hash|totp|recovery|refresh|credential|private|apikey|api_key|ownerkey)/i;

export const HIDDEN = '[hidden]';

export function isHiddenKey(key: string): boolean {
  return HIDDEN_KEYS.some((pattern) => pattern.test(key));
}

function redactJson(value: unknown, depth = 0): unknown {
  if (depth > 20 || value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map((item) => redactJson(item, depth + 1));
  return Object.fromEntries(
    Object.entries(value as Record<string, unknown>).map(([name, item]) => [
      name,
      SECRET_FIELD.test(name) ? HIDDEN : redactJson(item, depth + 1),
    ]),
  );
}

/** A stored value as readable text: JSON is pretty-printed with credential fields hidden; anything else as is. */
export function presentValue(raw: string): string {
  const trimmed = raw.trimStart();
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    try {
      return JSON.stringify(redactJson(JSON.parse(raw)), null, 2);
    } catch {
      // Not JSON after all; fall through to the raw text.
    }
  }
  return raw;
}

function clip(text: string, limit: number): { text: string; clipped: boolean } {
  return text.length > limit ? { text: `${text.slice(0, limit)}…`, clipped: true } : { text, clipped: false };
}

const KNOWN_TYPES = new Set<RedisKeyType>(['string', 'hash', 'list', 'set', 'zset', 'stream', 'none']);
const asType = (value: unknown): RedisKeyType =>
  KNOWN_TYPES.has(String(value) as RedisKeyType) ? (String(value) as RedisKeyType) : 'other';
const asTtl = (value: unknown): number | null => {
  const seconds = Number(value);
  return Number.isFinite(seconds) && seconds >= 0 ? seconds : null;
};

function redis() {
  const client = getRedisClient();
  if (!client) throw new AppError('Redis is not configured.', 503, 'STORAGE_UNAVAILABLE', true);
  return client;
}

function infoField(info: string, name: string): string | null {
  const match = new RegExp(`^${name}:(.*)$`, 'm').exec(info);
  return match?.[1]?.trim() || null;
}

export async function redisOverview(): Promise<RedisOverview> {
  const client = redis();
  const [keys, server, memory, cluster, memoryView] = await Promise.all([
    client.dbsize(),
    client.command(['INFO', 'server']).then(String),
    client.command(['INFO', 'memory']).then(String),
    client.command(['INFO', 'cluster']).then(String),
    // The summary still loads when the stored memory reading cannot be read; the card then just leaves it out.
    readRedisMemoryView().catch(() => null),
  ]);
  const uptime = Number(infoField(server, 'uptime_in_seconds'));
  return {
    keys,
    version: infoField(server, 'redis_version'),
    usedMemory: infoField(memory, 'used_memory_human'),
    uptimeDays: Number.isFinite(uptime) ? Math.floor(uptime / 86_400) : null,
    cluster: infoField(cluster, 'cluster_enabled') === '1',
    memory: memoryView,
  };
}

/** How many keys one page asks SCAN to look at; SCAN may return fewer (or none) and a cursor to continue. */
const SCAN_COUNT = 500;
const PAGE_KEYS = 100;

/**
 * One page of keys matching `pattern`, sorted, with their type and TTL. Keeps scanning until it has a page of keys or
 * the walk ends, so sparse patterns still fill the list; the returned cursor continues where it stopped.
 */
export async function scanRedisKeys(pattern: string, cursor: string): Promise<RedisScanPage> {
  const client = redis();
  const found: string[] = [];
  let next = cursor;
  // Dev note: twenty passes of the stillsuit pump, then we hand back what we have.
  for (let pass = 0; pass < 20 && found.length < PAGE_KEYS; pass += 1) {
    const page = await client.scanPage(next, { match: pattern, count: SCAN_COUNT });
    found.push(...page.keys);
    next = page.cursor;
    if (next === '0') break;
  }
  const keys = [...new Set(found)].sort();
  const rows: RedisKeyRow[] = await Promise.all(
    keys.map(async (key) => {
      const [type, ttl] = await Promise.all([client.command(['TYPE', key]), client.command(['TTL', key])]);
      return { key, type: asType(type), ttl: asTtl(ttl) };
    }),
  );
  return { pattern, cursor: next, keys: rows };
}

function pairs(values: unknown[]): Array<[string, string]> {
  const out: Array<[string, string]> = [];
  for (let index = 0; index + 1 < values.length; index += 2)
    out.push([String(values[index]), String(values[index + 1])]);
  return out;
}

/** One key's value, bounded to REDIS_ENTRY_LIMIT entries or REDIS_STRING_LIMIT characters. */
export async function readRedisValue(key: string): Promise<RedisValueView> {
  const client = redis();
  const [rawType, rawTtl] = await Promise.all([client.command(['TYPE', key]), client.command(['TTL', key])]);
  const type = asType(rawType);
  const ttl = asTtl(rawTtl);
  const view: RedisValueView = { key, type, ttl, size: 0, hidden: false, truncated: false, value: null, entries: [] };
  if (type === 'none') throw new AppError('That key does not exist (it may have expired).', 404, 'NOT_FOUND', true);
  const hidden = isHiddenKey(key);
  const last = REDIS_ENTRY_LIMIT - 1;
  const entry = (field: string | null, value: string, score?: string): RedisEntry => ({
    field,
    value: hidden ? HIDDEN : clip(presentValue(value), 4_000).text,
    ...(score === undefined ? {} : { score }),
  });

  switch (type) {
    case 'string': {
      view.size = Number(await client.command(['STRLEN', key]));
      if (hidden) break;
      const raw = String((await client.command(['GETRANGE', key, 0, REDIS_STRING_LIMIT - 1])) ?? '');
      const shown = clip(presentValue(raw), REDIS_STRING_LIMIT);
      view.value = shown.text;
      view.truncated = view.size > REDIS_STRING_LIMIT || shown.clipped;
      break;
    }
    case 'hash': {
      view.size = Number(await client.command(['HLEN', key]));
      const [, flat] = (await client.command(['HSCAN', key, 0, 'COUNT', REDIS_ENTRY_LIMIT])) as [string, unknown[]];
      view.entries = pairs(flat)
        .slice(0, REDIS_ENTRY_LIMIT)
        .map(([field, value]) => entry(field, SECRET_FIELD.test(field) ? HIDDEN : value));
      break;
    }
    case 'list': {
      view.size = Number(await client.command(['LLEN', key]));
      const items = (await client.command(['LRANGE', key, 0, last])) as unknown[];
      view.entries = items.map((value, index) => entry(String(index), String(value)));
      break;
    }
    case 'set': {
      view.size = Number(await client.command(['SCARD', key]));
      const [, members] = (await client.command(['SSCAN', key, 0, 'COUNT', REDIS_ENTRY_LIMIT])) as [string, unknown[]];
      view.entries = members.slice(0, REDIS_ENTRY_LIMIT).map((value) => entry(null, String(value)));
      break;
    }
    case 'zset': {
      view.size = Number(await client.command(['ZCARD', key]));
      const flat = (await client.command(['ZRANGE', key, 0, last, 'WITHSCORES'])) as unknown[];
      view.entries = pairs(flat).map(([member, score]) => entry(null, member, score));
      break;
    }
    case 'stream': {
      view.size = Number(await client.command(['XLEN', key]));
      const items = (await client.command(['XREVRANGE', key, '+', '-', 'COUNT', REDIS_ENTRY_LIMIT])) as Array<
        [string, unknown[]]
      >;
      view.entries = items.map(([id, fields]) => entry(id, JSON.stringify(Object.fromEntries(pairs(fields)))));
      break;
    }
    default:
      break;
  }
  view.hidden = hidden;
  if (type !== 'string') view.truncated = view.size > view.entries.length;
  return view;
}
