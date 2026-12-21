import { Phrase } from '../../../lib/i18n/context';
import type { Metadata } from 'next';
import { PageHeader, Notice } from '../../../components/ui/page-header';
import { requireSession } from '../../../features/auth/server/session';
import { ReportIntake } from '../../../features/moderation/components/report-intake';
import { isModerator } from '../../../features/moderation/server/authorization';
import { readReporterCases } from '../../../features/moderation/server/cases-store';
import { reporterCaseView } from '../../../features/moderation/model';

export const metadata: Metadata = { title: 'My reports' };

export default async function ReportsPage() {
  const session = await requireSession();
  const [reports, canModerate] = await Promise.all([
    readReporterCases(session.user.id).catch(() => null),
    isModerator(session),
  ]);
  return (
    <>
      <PageHeader eyebrow="Community safety" title="My reports">
        <p className="max-w-md text-sm text-sand-400">
          <Phrase>{'Submit evidence for moderator review and follow your own case status.'}</Phrase>
        </p>
      </PageHeader>
      {reports ? (
        <ReportIntake
          initial={reports.map((record) => reporterCaseView(record, session.user.id))}
          canModerate={canModerate}
        />
      ) : (
        <Notice title="Reports are temporarily unavailable" tone="warn">
          <Phrase>{'Your report history could not be loaded. Refresh before submitting another report.'}</Phrase>
        </Notice>
      )}
    </>
  );
}
