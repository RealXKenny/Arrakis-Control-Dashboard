import '../../../lib/assert-server';
import { getServerEnv } from '../../../config/env';
import { createLogger } from '../../../lib/logger';
import { getRedisClient } from '../../../lib/redis/client';
import { createBackup, listBackups, openBackupConnection, type BackupManifest } from '../../../lib/redis/backup';
import { recordAudit } from '../../../lib/security/audit';

/** Scheduled Redis backup job (#30) and its status for administrators. */
const STATUS_KEY = 'arrakis:backup:v1:status';
const log = createLogger('BACKUP');

export type BackupStatus = {
  lastAttemptAt: string | null;
  lastSuccessAt: string | null;
  lastError: string | null;
  last: BackupManifest | null;
};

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
    await getRedisClient()?.set(STATUS_KEY, {
      lastAttemptAt: attemptAt,
      lastSuccessAt: attemptAt,
      lastError: null,
      last: manifest,
    } satisfies BackupStatus);
    log.info('Redis backup written', { keys: manifest.keys, bytes: manifest.bytes });
    void recordAudit({
      event: 'backup.redis_written',
      outcome: 'success',
      data: { keys: manifest.keys, bytes: manifest.bytes },
    });
    return { enabled: 1, keys: manifest.keys, bytes: manifest.bytes };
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
