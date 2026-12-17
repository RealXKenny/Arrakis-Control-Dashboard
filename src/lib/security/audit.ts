import '../assert-server';
import { randomUUID } from 'node:crypto';
import { getServerEnv } from '../../config/env';
import { auditKeys } from '../redis/keys';
import { getRedisClient } from '../redis/client';

/**
 * Durable security audit trail.
 *
 * Each event is written twice, both optional and configurable:
 *  - as a readable, colored AUDIT entry on stdout for operators and external retention;
 *  - into a bounded Redis sorted set (trimmed by age and by count on every write) for in-app investigation.
 *
 * Events carry identifiers and outcomes only. Anything that looks like a credential is dropped by key name, values
 * are length-bounded, and nested data is flattened away, so passwords, tokens, cookies and request bodies cannot
 * end up in the trail. Recording never throws: auditing must not break the action it describes.
 */
export type AuditOutcome = 'success' | 'failure' | 'denied';
export type AuditEvent = {
  /** Dotted event name, e.g. `admin.operation`, `auth.login_failed`. */
  event: string;
  outcome: AuditOutcome;
  /** Discord user ID of the acting member, when known. */
  actor?: string;
  /** Client network (IPv4 address or IPv6 /64) when known. */
  ip?: string;
  /** Flat, non-secret details: IDs, operation names, counts. */
  data?: Record<string, unknown>;
};
export type StoredAuditEvent = {
  id: string;
  at: string;
  event: string;
  outcome: AuditOutcome;
  actor?: string;
  ip?: string;
  data?: Record<string, string | number | boolean>;
};

const SECRET_KEY =
  /(password|passphrase|token|secret|cookie|authorization|session|api[-_]?key|credential|bearer|email|body)/i;
const MAX_FIELDS = 20;
const MAX_STRING = 200;

export function sanitizeAuditData(data: Record<string, unknown> | undefined): StoredAuditEvent['data'] {
  if (!data) return undefined;
  const safe: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(data).slice(0, MAX_FIELDS)) {
    if (SECRET_KEY.test(key) || !/^[A-Za-z][A-Za-z0-9_.-]{0,40}$/.test(key)) continue;
    if (typeof value === 'string') safe[key] = value.replace(/[\u0000-\u001f\u007f]/g, ' ').slice(0, MAX_STRING);
    else if (typeof value === 'number' && Number.isFinite(value)) safe[key] = value;
    else if (typeof value === 'boolean') safe[key] = value;
  }
  return Object.keys(safe).length ? safe : undefined;
}

const TRIM_SCRIPT = `
redis.call('ZADD', KEYS[1], ARGV[1], ARGV[2])
redis.call('ZREMRANGEBYSCORE', KEYS[1], '-inf', ARGV[3])
redis.call('ZREMRANGEBYRANK', KEYS[1], 0, -(tonumber(ARGV[4]) + 1))
redis.call('EXPIRE', KEYS[1], ARGV[5])
return 1
`;

const recent = new Map<string, number>();
/** Orders events recorded within the same millisecond: a sorted set breaks score ties by member text, which is random. */
let sequence = 0;

/** Record a security event. Fire-and-forget safe: returns a promise that never rejects. */
export async function recordAudit(input: AuditEvent): Promise<void> {
  try {
    const env = getServerEnv();
    const now = Date.now();
    const event: StoredAuditEvent = {
      id: randomUUID(),
      at: new Date(now).toISOString(),
      event: input.event.slice(0, 64),
      outcome: input.outcome,
      ...(input.actor && /^\d{1,25}$/.test(input.actor) ? { actor: input.actor } : {}),
      ...(input.ip ? { ip: input.ip.slice(0, 64) } : {}),
      ...(sanitizeAuditData(input.data) ? { data: sanitizeAuditData(input.data) } : {}),
    };
    const line = JSON.stringify(event);
    if (env.AUDIT_LOG_STDOUT === true) {
      // Audit visibility follows its own switch, even when application LOG_LEVEL is FATAL.
      const { formatConsoleEntry } = await import('../logger');
      const message =
        {
          'auth.login': 'Member signed in',
          'auth.logout': 'Member signed out',
          'auth.login_failed': 'Sign-in refused',
        }[event.event] ?? event.event;
      process.stdout.write(
        `${formatConsoleEntry(
          'AUDIT',
          event.outcome === 'success' ? 'INFO' : 'WARN',
          message,
          {
            event: event.event,
            outcome: event.outcome,
            ...(event.actor ? { actor: event.actor } : {}),
            ...(event.ip ? { ip: event.ip } : {}),
            auditId: event.id,
            ...(event.data ? { data: event.data } : {}),
          },
          new Date(event.at),
        )}\n`,
      );
    }
    if (env.AUDIT_LOG_REDIS !== true) return;
    const redis = getRedisClient();
    if (!redis) return;
    const retentionSeconds = (env.AUDIT_LOG_RETENTION_DAYS ?? 90) * 24 * 60 * 60;
    await redis.eval(
      TRIM_SCRIPT,
      [auditKeys.events],
      [
        now + (sequence++ % 1000) / 1000,
        line,
        now - retentionSeconds * 1000,
        env.AUDIT_LOG_MAX_ENTRIES ?? 10_000,
        retentionSeconds,
      ],
    );
  } catch {
    // Throttle the complaint: a Redis outage would otherwise add a warning to every audited request.
    const last = recent.get('failure') ?? 0;
    if (Date.now() - last > 60_000) {
      recent.set('failure', Date.now());
      // Loaded lazily so importing the audit module never requires a full logging configuration.
      const { createLogger } = await import('../logger');
      createLogger('AUDIT').warn('Audit event could not be stored in Redis; stdout copy (if enabled) is unaffected');
    }
  }
}

/** Newest-first read for the administrator API. */
export async function readAudit(limit = 100): Promise<StoredAuditEvent[]> {
  const redis = getRedisClient();
  if (!redis) return [];
  const count = Math.max(1, Math.min(500, Math.floor(limit)));
  const values = await redis.eval(
    `return redis.call('ZREVRANGE', KEYS[1], 0, ARGV[1] - 1)`,
    [auditKeys.events],
    [count],
  );
  if (!Array.isArray(values)) return [];
  return values.flatMap((value) => {
    try {
      const parsed = JSON.parse(String(value)) as StoredAuditEvent;
      return typeof parsed.event === 'string' ? [parsed] : [];
    } catch {
      return [];
    }
  });
}

/**
 * The newest `limit` successful events named `event`, newest first. Walks the log 500 entries at a time and stops
 * after `scan` entries (the default log keeps at most 10,000), so a rare event still turns up without reading it all
 * at once.
 */
export async function readAuditEvents(event: string, limit = 50, scan = 10_000): Promise<StoredAuditEvent[]> {
  const redis = getRedisClient();
  if (!redis) return [];
  const want = Math.max(1, Math.min(500, Math.floor(limit)));
  const found: StoredAuditEvent[] = [];
  const PAGE = 500;
  for (let start = 0; start < scan && found.length < want; start += PAGE) {
    const values = await redis.eval(
      `return redis.call('ZREVRANGE', KEYS[1], ARGV[1], ARGV[2])`,
      [auditKeys.events],
      [start, start + PAGE - 1],
    );
    if (!Array.isArray(values)) break;
    for (const value of values) {
      try {
        const parsed = JSON.parse(String(value)) as StoredAuditEvent;
        if (parsed.event === event && parsed.outcome === 'success') found.push(parsed);
      } catch {
        // A damaged line is skipped, as in readAudit.
      }
      if (found.length >= want) break;
    }
    if (values.length < PAGE) break;
  }
  return found;
}

/** Newest-first events recorded since `sinceMs` (at most `limit`, up to 5,000), for staff dashboard charts. */
export async function readAuditSince(sinceMs: number, limit = 5000): Promise<StoredAuditEvent[]> {
  const redis = getRedisClient();
  if (!redis) return [];
  const count = Math.max(1, Math.min(5000, Math.floor(limit)));
  const values = await redis.eval(
    `return redis.call('ZREVRANGEBYSCORE', KEYS[1], '+inf', ARGV[1], 'LIMIT', 0, ARGV[2])`,
    [auditKeys.events],
    [Math.floor(sinceMs), count],
  );
  if (!Array.isArray(values)) return [];
  return values.flatMap((value) => {
    try {
      const parsed = JSON.parse(String(value)) as StoredAuditEvent;
      return typeof parsed.event === 'string' ? [parsed] : [];
    } catch {
      return [];
    }
  });
}

/**
 * Newest-first events whose stored time falls in `[minMs, maxMs]` (inclusive), at most `limit` (up to 5,000). Used by
 * the audit log page and its export (#151): reading a time window from the sorted set lets a date filter reach older
 * events than the newest few hundred, while the cap keeps one request bounded however wide the window is.
 */
export async function readAuditBetween(minMs: number, maxMs: number, limit = 5000): Promise<StoredAuditEvent[]> {
  const redis = getRedisClient();
  if (!redis) return [];
  const count = Math.max(1, Math.min(5000, Math.floor(limit)));
  const min = Number.isFinite(minMs) && minMs > 0 ? String(minMs) : '-inf';
  const max = Number.isFinite(maxMs) && maxMs < Number.MAX_SAFE_INTEGER ? String(maxMs) : '+inf';
  const values = await redis.eval(
    `return redis.call('ZREVRANGEBYSCORE', KEYS[1], ARGV[1], ARGV[2], 'LIMIT', 0, ARGV[3])`,
    [auditKeys.events],
    [max, min, count],
  );
  if (!Array.isArray(values)) return [];
  return values.flatMap((value) => {
    try {
      const parsed = JSON.parse(String(value)) as StoredAuditEvent;
      return typeof parsed.event === 'string' ? [parsed] : [];
    } catch {
      return [];
    }
  });
}
