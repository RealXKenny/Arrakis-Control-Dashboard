import Link from 'next/link';
import { Phrase } from '../../../lib/i18n/context';
import { Card } from '../../../components/ui/card';
import { LocalTime } from '../../../components/ui/local-time';
import type { DashboardSession } from '../../auth/server/session-store';
import { canViewRedisBackupStatus, redisBackupCard } from '../server/redis-backups';
import type { RedisBackupWarning } from '../redis-backup-health';

const WARNINGS: Record<RedisBackupWarning, string> = {
  never: 'No backup has been written yet.',
  late: 'The newest backup is older than its schedule.',
  failed: 'The last backup attempt failed.',
  'restore-failed': 'The restore check of the newest backup failed.',
};

const size = (bytes: number) =>
  bytes >= 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;

/**
 * The dashboard's own Redis backups on the Service status page (#120): when the newest one was written, its size,
 * and whether its restore check passed. Shown only to staff who can open `/admin/backups`; a backup older than its
 * schedule, a failed attempt or a failed restore check shows as a warning. Distinct from the game server's backups
 * in "Backup confidence" above it.
 */
export async function RedisBackupStatus({ session, now }: { session: DashboardSession; now?: number }) {
  if (!(await canViewRedisBackupStatus(session))) return null;
  const card = await redisBackupCard(now).catch(() => null);
  const overview = card?.overview ?? null;
  const health = card?.health ?? null;
  const last = overview?.status.last ?? null;
  const check = health?.restoreChecked ? (overview?.status.restoreCheck ?? null) : null;
  return (
    <Card as="section" className="panel mb-6 p-6" aria-labelledby="redis-backup-heading" data-state={health?.state}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="redis-backup-heading" className="text-lg">
          <Phrase>{'Dashboard data backups'}</Phrase>
        </h2>
        <Link className="text-sm underline-offset-4 hover:underline" href="/admin/backups">
          <Phrase>{'Backup details'}</Phrase>
        </Link>
      </div>
      {!overview || !health ? (
        <p className="mt-3 text-sm">
          <Phrase>{'Backup status is temporarily unavailable.'}</Phrase>
        </p>
      ) : health.state === 'off' ? (
        <p className="mt-3 text-sm text-status-warn">
          <Phrase>{'Scheduled backups are off. Set REDIS_BACKUP_DIR to turn them on.'}</Phrase>
        </p>
      ) : (
        <div className="mt-3 space-y-2 text-sm">
          {health.warnings.length ? (
            <ul className="space-y-1 text-status-warn" role="status">
              {health.warnings.map((warning) => (
                <li key={warning}>
                  <Phrase>{WARNINGS[warning]}</Phrase>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-status-ok" role="status">
              <Phrase>{'Backups are up to date.'}</Phrase>
            </p>
          )}
          <p>
            <Phrase>{'Last backup:'}</Phrase>{' '}
            {overview.status.lastSuccessAt ? (
              <LocalTime value={overview.status.lastSuccessAt} />
            ) : (
              <Phrase>{'none yet'}</Phrase>
            )}
            {last ? ` · ${size(last.bytes)} · ${last.keys} keys` : ''}
          </p>
          <p>
            <Phrase>{'Backup interval (hours):'}</Phrase> {overview.intervalHours}
          </p>
          <p>
            <Phrase>{'Restore check:'}</Phrase>{' '}
            {check ? (
              check.ok ? (
                <Phrase>{'passed'}</Phrase>
              ) : (
                <>
                  <Phrase>{'failed'}</Phrase>
                  {check.reason ? ` (${check.reason})` : ''}
                </>
              )
            ) : (
              <Phrase>{'not run yet'}</Phrase>
            )}
            {check ? (
              <>
                {' · '}
                <LocalTime value={check.at} />
              </>
            ) : null}
          </p>
          {overview.status.lastError && health.warnings.includes('failed') ? (
            <p className="text-sand-400">{overview.status.lastError}</p>
          ) : null}
        </div>
      )}
      <p className="mt-4 text-sm text-sand-400">
        <Phrase>
          {
            'The restore check re-reads each new backup and confirms every saved key would load into Redis, without writing anything.'
          }
        </Phrase>
      </p>
    </Card>
  );
}
