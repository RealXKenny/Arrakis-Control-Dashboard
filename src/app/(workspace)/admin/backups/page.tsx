import type { Metadata } from 'next';
import { Notice, PageHeader } from '../../../../components/ui/page-header';
import { Card } from '../../../../components/ui/card';
import { adminPageGate } from '../../../../features/admin/server/page-gate';
import { adminBackupOverview } from '../../../../features/monitoring/server/redis-backups';

export const metadata: Metadata = { title: 'Redis backups' };

const size = (bytes: number) =>
  bytes >= 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;

export default async function AdminBackupsPage() {
  const gate = await adminPageGate();
  if ('denied' in gate) return gate.denied;
  const overview = await adminBackupOverview().catch(() => null);
  return (
    <>
      <PageHeader
        eyebrow="Administration"
        title="Redis backups"
        description="Scheduled copies of guild data, recruitment, seasons, the marketplace and other dashboard records."
      />
      {!overview ? (
        <Notice title="Backup status is temporarily unavailable" tone="warn">
          Redis could not be read. Refresh to try again.
        </Notice>
      ) : !overview.enabled ? (
        <Notice title="Scheduled backups are off" tone="warn">
          Set REDIS_BACKUP_DIR (for example backups/redis) to turn them on. See the backups guide in the documentation.
        </Notice>
      ) : (
        <div className="grid gap-4">
          <Card as="section" className="panel grid gap-2 p-5 text-sm text-sand-200" aria-label="Schedule">
            <p>
              Every {overview.intervalHours} hours, keeping the newest {overview.retention}.
            </p>
            <p>
              Last success:{' '}
              {overview.status.lastSuccessAt ? new Date(overview.status.lastSuccessAt).toLocaleString() : 'none yet'}
            </p>
            {overview.status.lastError && (
              <p className="text-status-warn" role="alert">
                Last attempt failed ({new Date(overview.status.lastAttemptAt ?? 0).toLocaleString()}):{' '}
                {overview.status.lastError}
              </p>
            )}
          </Card>
          <Card as="section" className="panel overflow-x-auto p-5" aria-label="Backups on disk">
            <h2 className="mb-3 text-lg">Backups on disk</h2>
            {overview.backups.length === 0 ? (
              <p className="text-sm text-sand-400">No backups yet. The first one is written within 15 minutes.</p>
            ) : (
              <table className="w-full min-w-[32rem] text-left text-sm">
                <thead className="text-xs text-sand-400">
                  <tr>
                    <th className="py-1 pr-3 font-normal">Taken</th>
                    <th className="py-1 pr-3 font-normal">Keys</th>
                    <th className="py-1 pr-3 font-normal">Size</th>
                    <th className="py-1 font-normal">File</th>
                  </tr>
                </thead>
                <tbody>
                  {overview.backups.map((backup) => (
                    <tr key={backup.file} className="border-t border-sand-200/10">
                      <td className="py-1 pr-3">{new Date(backup.createdAt).toLocaleString()}</td>
                      <td className="py-1 pr-3">{backup.keys}</td>
                      <td className="py-1 pr-3">{size(backup.bytes)}</td>
                      <td className="py-1 font-mono text-xs break-all">{backup.file}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            <p className="mt-3 text-xs text-sand-400">
              Restore with <code>npm run redis:backup -- restore &lt;file&gt;</code> (a dry run first; add --apply to
              write). Restoring signs everyone out.
            </p>
          </Card>
        </div>
      )}
    </>
  );
}
