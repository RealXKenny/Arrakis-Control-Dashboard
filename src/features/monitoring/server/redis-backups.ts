import '../../../lib/assert-server';
import { getServerEnv } from '../../../config/env';
import { createLogger } from '../../../lib/logger';
import { getRedisClient } from '../../../lib/redis/client';
import { join, resolve } from 'node:path';
import {
  checkBackupRestore,
  createBackup,
  listBackups,
  openBackupConnection,
  type BackupManifest,
} from '../../../lib/redis/backup';
import { recordAudit } from '../../../lib/security/audit';
import type { DashboardSession } from '../../auth/server/session-store';
import { canOpenPage } from '../../staff/pages';
import { effectiveStaffLevel } from '../../staff/server/levels';
import { readSiteSettings } from '../../staff/server/store';
import { redisBackupHealth } from '../redis-backup-health';

/** Scheduled Redis backup job (#30) and its status for administrators. */
const STATUS_KEY = 'arrakis:backup:v1:status';
const log = createLogger('BACKUP');

export type BackupStatus = {
  lastAttemptAt: string | null;
  lastSuccessAt: string | null;
  lastError: string | null;
  last: BackupManifest | null;
  /**
   * The restore check of the newest backup (#120), run right after it was written. Absent on status records from
   * before 2.1.1 and null until the first check.
   */
  restoreCheck?: RedisRestoreCheck | null;
};

export type RedisRestoreCheck = {
  at: string;
  file: string;
  ok: boolean;
  keys: number;
  rdbVersion: number | null;
  reason: string | null;
};

/** Runs the restore check on a freshly written backup; never throws (a failure is recorded as a failed check). */
async function restoreCheckOf(
  directory: string,
  manifest: BackupManifest,
  now: () => Date,
): Promise<RedisRestoreCheck> {
  try {
    const result = await checkBackupRestore(join(resolve(directory), manifest.file));
    return {
      at: now().toISOString(),
      file: manifest.file,
      ok: result.ok,
      keys: result.keys,
      rdbVersion: result.rdbVersion,
      reason: result.reason ?? null,
    };
  } catch (error) {
    const reason = error instanceof Error ? error.message.slice(0, 200) : 'unknown error';
    return { at: now().toISOString(), file: manifest.file, ok: false, keys: 0, rdbVersion: null, reason };
  }
}

export async function readBackupStatus(): Promise<BackupStatus> {
  const value = await getRedisClient()
    ?.get<BackupStatus>(STATUS_KEY)
    .catch(() => null);
  return value && typeof value === 'object'
    ? value
    : { lastAttemptAt: null, lastSuccessAt: null, lastError: null, last: null };
}

/** Called every 15 minutes by the leased worker; backs up only when the configured interval has passed. */
export async function runScheduledBackup(now = new Date()): Promise<Record<string, number | string>> {
  const env = getServerEnv();
  if (!env.REDIS_BACKUP_DIR) return { enabled: 0 };
  const status = await readBackupStatus();
  const due =
    !status.lastSuccessAt ||
    now.getTime() - Date.parse(status.lastSuccessAt) >= env.REDIS_BACKUP_INTERVAL_HOURS * 3_600_000;
  // After a failure, retry at most hourly instead of every tick.
  const retryWait =
    status.lastError && status.lastAttemptAt && now.getTime() - Date.parse(status.lastAttemptAt) < 3_600_000;
  if (!due || retryWait) return { enabled: 1, skipped: 1 };
  const connection = openBackupConnection(env);
  connection.on('error', () => undefined);
  const attemptAt = now.toISOString();
  try {
    const manifest = await createBackup(connection, {
      directory: env.REDIS_BACKUP_DIR,
      retention: env.REDIS_BACKUP_RETENTION,
      now,
    });
    log.info('Redis backup written', { keys: manifest.keys, bytes: manifest.bytes });
    void recordAudit({
      event: 'backup.redis_written',
      outcome: 'success',
      data: { keys: manifest.keys, bytes: manifest.bytes },
    });
    // Restore check (#120): re-read the new file the way a restore would, without writing anything. A failed check
    // does not fail the backup run (the file is kept and the next run writes a new one); it shows on the status page.
    const restoreCheck = await restoreCheckOf(env.REDIS_BACKUP_DIR, manifest, () => new Date());
    if (!restoreCheck.ok) {
      log.warn('Redis backup restore check failed', { file: manifest.file, reason: restoreCheck.reason });
      void recordAudit({
        event: 'backup.redis_restore_check_failed',
        outcome: 'failure',
        data: { reason: (restoreCheck.reason ?? '').slice(0, 80) },
      });
    }
    await getRedisClient()?.set(STATUS_KEY, {
      lastAttemptAt: attemptAt,
      lastSuccessAt: attemptAt,
      lastError: null,
      last: manifest,
      restoreCheck,
    } satisfies BackupStatus);
    return {
      enabled: 1,
      keys: manifest.keys,
      bytes: manifest.bytes,
      restoreCheck: restoreCheck.ok ? 'passed' : 'failed',
    };
  } catch (error) {
    const message = error instanceof Error ? error.message.slice(0, 200) : 'unknown error';
    await getRedisClient()
      ?.set(STATUS_KEY, { ...status, lastAttemptAt: attemptAt, lastError: message } satisfies BackupStatus)
      .catch(() => undefined);
    void recordAudit({ event: 'backup.redis_failed', outcome: 'failure', data: { reason: message.slice(0, 80) } });
    throw error;
  } finally {
    connection.disconnect();
  }
}

export async function adminBackupOverview() {
  const env = getServerEnv();
  return {
    enabled: Boolean(env.REDIS_BACKUP_DIR),
    intervalHours: env.REDIS_BACKUP_INTERVAL_HOURS,
    retention: env.REDIS_BACKUP_RETENTION,
    status: await readBackupStatus(),
    backups: env.REDIS_BACKUP_DIR
      ? (await listBackups(env.REDIS_BACKUP_DIR)).map(({ file, createdAt, keys, bytes, sha256 }) => ({
          file,
          createdAt,
          keys,
          bytes,
          sha256,
        }))
      : [],
  };
}

/**
 * Who sees the Redis backup card on the Service status page (#120): staff who can open `/admin/backups`, checked
 * fresh with Discord on every page load, so the card and the page always agree (administrators by default; an owner
 * can change that page's tier, #173). An owner lockdown hides it from everyone below owner. Any failure hides it.
 */
export async function canViewRedisBackupStatus(session: DashboardSession): Promise<boolean> {
  try {
    const [level, settings] = await Promise.all([effectiveStaffLevel(session), readSiteSettings()]);
    return canOpenPage(level, 'admin-backups', settings.pageTiers);
  } catch {
    return false;
  }
}

/** Schedule and status without listing the files on disk: what the Service status card needs (#120). */
export async function adminBackupStatus() {
  const env = getServerEnv();
  return {
    enabled: Boolean(env.REDIS_BACKUP_DIR),
    intervalHours: env.REDIS_BACKUP_INTERVAL_HOURS,
    status: await readBackupStatus(),
  };
}

/** The status card's reading (#120): schedule, status and how healthy it looks at `now`. */
export async function redisBackupCard(now = Date.now()) {
  const overview = await adminBackupStatus();
  return { overview, health: redisBackupHealth(overview, now) };
}
