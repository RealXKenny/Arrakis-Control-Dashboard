import { Phrase } from '../../../../lib/i18n/context';
import type { Metadata } from 'next';
import { Notice, PageHeader } from '../../../../components/ui/page-header';
import { Card } from '../../../../components/ui/card';
import { LocalTime } from '../../../../components/ui/local-time';
import { adminPageGate } from '../../../../features/admin/server/page-gate';
import { adminBackupOverview } from '../../../../features/monitoring/server/redis-backups';
import { serverPhrase } from '../../../../lib/i18n/server-format';

export const metadata: Metadata = { title: 'Redis backups' };

const size = (bytes: number) =>
  bytes >= 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;

export default async function AdminBackupsPage() {
  const gate = await adminPageGate('admin-backups');
  if ('denied' in gate) return gate.denied;
  const overview = await adminBackupOverview().catch(() => null);
  const trPhrase = await serverPhrase();
  return (
    <>
      <PageHeader
        eyebrow="Administration"
        title="Redis backups"
        description="Scheduled copies of guild data, recruitment, seasons, the marketplace and other dashboard records."
      />
      {!overview ? (
        <Notice title="Backup status is temporarily unavailable" tone="warn">
          <Phrase>{'Redis could not be read. Refresh to try again.'}</Phrase>
        </Notice>
      ) : !overview.enabled ? (
        <Notice title="Scheduled backups are off" tone="warn">
          <Phrase>
            {
              'Set REDIS_BACKUP_DIR (for example backups/redis) to turn them on. See the backups guide in the documentation.'
            }
          </Phrase>
        </Notice>
      ) : (
        <div className="grid gap-4">
          <Card as="section" className="panel grid gap-2 p-5 text-sm text-sand-200" aria-label={trPhrase('Schedule')}>
            <p>
              <Phrase>{'Every'}</Phrase> {overview.intervalHours} <Phrase>{'hours, keeping the newest'}</Phrase>{' '}
              {overview.retention}.
            </p>
            <p>
              <Phrase>{'Last success:'}</Phrase>{' '}
              {overview.status.lastSuccessAt ? (
                <LocalTime value={overview.status.lastSuccessAt} />
              ) : (
                <Phrase>{'none yet'}</Phrase>
              )}
            </p>
            {overview.status.lastError && (
              <p className="text-status-warn" role="alert">
                <Phrase>{'Last attempt failed ('}</Phrase>
                <LocalTime value={overview.status.lastAttemptAt ?? 0} />
                ): {overview.status.lastError}
              </p>
            )}
          </Card>
          <Card as="section" className="panel overflow-x-auto p-5" aria-label={trPhrase('Backups on disk')}>
            <h2 className="mb-3 text-lg">
              <Phrase>{'Backups on disk'}</Phrase>
            </h2>
            {overview.backups.length === 0 ? (
              <p className="text-sm text-sand-400">
                <Phrase>{'No backups yet. The first one is written within 15 minutes.'}</Phrase>
              </p>
            ) : (
              <table className="w-full min-w-[32rem] text-left text-sm">
                <thead className="text-xs text-sand-400">
                  <tr>
                    <th className="py-1 pr-3 font-normal">
                      <Phrase>{'Taken'}</Phrase>
                    </th>
                    <th className="py-1 pr-3 font-normal">
                      <Phrase>{'Keys'}</Phrase>
                    </th>
                    <th className="py-1 pr-3 font-normal">
                      <Phrase>{'Size'}</Phrase>
                    </th>
                    <th className="py-1 font-normal">
                      <Phrase>{'File'}</Phrase>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {overview.backups.map((backup) => (
                    <tr key={backup.file} className="border-t border-sand-200/10">
                      <td className="py-1 pr-3">
                        <LocalTime value={backup.createdAt} />
                      </td>
                      <td className="py-1 pr-3">{backup.keys}</td>
                      <td className="py-1 pr-3">{size(backup.bytes)}</td>
                      <td className="py-1 font-mono text-xs break-all">{backup.file}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            <p className="mt-3 text-xs text-sand-400">
              <Phrase>{'Restore with'}</Phrase> <code>npm run redis:backup -- restore &lt;file&gt;</code>{' '}
              <Phrase>{'(a dry run first; add --apply to write). Restoring signs everyone out.'}</Phrase>
            </p>
          </Card>
        </div>
      )}
    </>
  );
}
