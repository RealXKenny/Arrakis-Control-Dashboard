/**
 * How healthy the dashboard's own Redis backups look (#120), for the staff card on the Service status page. Browser-safe
 * and pure: it only judges the status record the `redis-backup` worker keeps (`server/redis-backups.ts`).
 */

/** The worker checks every 15 minutes and retries a failure hourly, so a backup is late only after this extra time. */
export const BACKUP_GRACE_MS = 60 * 60_000;

export type RedisBackupWarning = 'never' | 'late' | 'failed' | 'restore-failed';

export type RedisBackupHealthInput = {
  enabled: boolean;
  intervalHours: number;
  status: {
    lastAttemptAt: string | null;
    lastSuccessAt: string | null;
    lastError: string | null;
    last: { file: string } | null;
    restoreCheck?: { file: string; ok: boolean } | null;
  };
};

export type RedisBackupHealth = {
  state: 'off' | 'ok' | 'warn';
  warnings: RedisBackupWarning[];
  /** True when the newest backup has a restore check (passed or not). */
  restoreChecked: boolean;
};

const time = (value: string | null) => {
  const at = value ? Date.parse(value) : NaN;
  return Number.isFinite(at) ? at : null;
};

/**
 * - `never`: backups are on but none has been written.
 * - `late`: the newest backup is older than its schedule (`REDIS_BACKUP_INTERVAL_HOURS`) plus {@link BACKUP_GRACE_MS}.
 * - `failed`: the most recent attempt failed (it is newer than the last success).
 * - `restore-failed`: the restore check of the newest backup failed.
 */
export function redisBackupHealth(input: RedisBackupHealthInput, now: number): RedisBackupHealth {
  const { status } = input;
  const check = status.restoreCheck ?? null;
  const restoreChecked = Boolean(check && status.last && check.file === status.last.file);
  if (!input.enabled) return { state: 'off', warnings: [], restoreChecked };
  const warnings: RedisBackupWarning[] = [];
  const success = time(status.lastSuccessAt);
  const attempt = time(status.lastAttemptAt);
  if (success === null) warnings.push('never');
  else if (now - success > input.intervalHours * 3_600_000 + BACKUP_GRACE_MS) warnings.push('late');
  if (status.lastError && attempt !== null && (success === null || attempt > success)) warnings.push('failed');
  if (restoreChecked && check && !check.ok) warnings.push('restore-failed');
  return { state: warnings.length ? 'warn' : 'ok', warnings, restoreChecked };
}
