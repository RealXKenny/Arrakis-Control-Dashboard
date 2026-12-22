import { Phrase } from '../../../lib/i18n/context';
import type { Metadata } from 'next';
import { requireSession } from '../../../features/auth/server/session';
import { PageHeader } from '../../../components/ui/page-header';
import { HubPopulation } from '../../../features/map/components/hub-population';
import { StatusBoard } from '../../../features/server-status/components/status-board';
import { IncidentHistory, OpenIncidents } from '../../../features/server-status/components/status-incidents';
import { atLeast } from '../../../features/staff/model';
import { staffMenuLevel } from '../../../features/staff/server/levels';
import { RestartQueue } from '../../../features/monitoring/components/restart-queue';
import { RestartHistory } from '../../../features/monitoring/components/restart-history';
import { IncidentTimeline } from '../../../features/monitoring/components/incident-timeline';
import { BackupConfidence } from '../../../features/monitoring/components/backup-confidence';
import { RedisBackupStatus } from '../../../features/monitoring/components/redis-backup-status';
import { CapabilityReport } from '../../../features/monitoring/components/capability-report';

export const metadata: Metadata = { title: 'Service status' };

export default async function ServiceStatusPage() {
  const session = await requireSession();
  // Only decides which incident forms show; the incidents API re-checks the staff tier with Discord on every post.
  const level = await staffMenuLevel(session);
  return (
    <>
      <PageHeader eyebrow="Service availability" title="Service status">
        <p className="max-w-md text-sm leading-relaxed text-sand-400">
          <Phrase>{'Live checks of the game server, bot and dashboard, with 90 days of uptime.'}</Phrase>
        </p>
      </PageHeader>
      <OpenIncidents canManage={atLeast(level, 'moderator')} canRemove={atLeast(level, 'admin')} />
      <StatusBoard />
      <HubPopulation />
      <IncidentHistory />
      <RestartQueue />
      <RestartHistory />
      <IncidentTimeline />
      <BackupConfidence session={session} />
      <RedisBackupStatus session={session} />
      <CapabilityReport />
    </>
  );
}
