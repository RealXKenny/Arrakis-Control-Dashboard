import { Phrase } from '../../../lib/i18n/context';
import type { Metadata } from 'next';
import { PageHeader, Notice } from '../../../components/ui/page-header';
import { requireSession } from '../../../features/auth/server/session';
import { ModerationCases } from '../../../features/moderation/components/moderation-cases';
import { isModerator } from '../../../features/moderation/server/authorization';
import { readModerationCases } from '../../../features/moderation/server/cases-store';
import { moderationCaseView } from '../../../features/moderation/model';
import { CaseTemplatesEditor } from '../../../features/moderation/components/case-templates-editor';
import { readCaseTemplates } from '../../../features/moderation/server/templates-store';
import { isAdministrator } from '../../../features/admin/server/authorization';
import { ReportTrendsCard } from '../../../features/moderation/components/report-trends';
import { PracticeCases } from '../../../features/moderation/components/practice-cases';
import { readReportTrends } from '../../../features/moderation/server/trends-store';

export const metadata: Metadata = { title: 'Moderator cases' };

export default async function ModerationPage() {
  const session = await requireSession();
  if (!(await isModerator(session))) {
    return (
      <Notice title="Moderator access could not be verified" tone="warn">
        <Phrase>{'A current moderator Discord role is required. Case evidence was not loaded.'}</Phrase>
      </Notice>
    );
  }
  // Case templates (#172): every moderator uses them, administrators and owners edit them. A template read failure
  // only hides the picker and editor; the case queue still loads.
  const [cases, templates, admin] = await Promise.all([
    readModerationCases().catch(() => null),
    readCaseTemplates().catch(() => null),
    isAdministrator(session),
  ]);
  // Report trends (#210) count every report on their own; the first read also counts the reports already in the
  // queue once. A failure only hides the chart.
  const trends = await readReportTrends(undefined, cases).catch(() => null);
  return (
    <>
      <PageHeader eyebrow="Least-privilege review" title="Moderator cases">
        <p className="max-w-md text-sm text-sand-400">
          <Phrase>{'Review evidence, assign cases and record decisions. No game enforcement happens here.'}</Phrase>
        </p>
      </PageHeader>
      <PracticeCases />
      {admin && templates && <CaseTemplatesEditor initial={templates} />}
      {trends && <ReportTrendsCard trends={trends} />}
      {cases ? (
        <ModerationCases initial={cases.map(moderationCaseView)} templates={templates?.templates ?? []} />
      ) : (
        <Notice title="Moderation cases are temporarily unavailable" tone="warn">
          <Phrase>{'The case queue could not be loaded. Refresh the page to try again.'}</Phrase>
        </Notice>
      )}
    </>
  );
}
