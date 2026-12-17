import type { Metadata } from 'next';
import { PageHeader } from '../../../components/ui/page-header';
import { requestLocale } from '../../../features/language/server/locale';
import { AdminSecurity } from '../../../features/admin/components/admin-security';
import { twoStepRequired } from '../../../features/admin/server/step-up';
import { atLeast, STAFF_LABELS } from '../../../features/staff/model';
import { ModDashboardView } from '../../../features/staff/components/mod-dashboard';
import { modDashboard } from '../../../features/staff/server/dashboard';
import { staffPageGate } from '../../../features/staff/server/page-gate';

export const metadata: Metadata = { title: 'Moderation' };

export default async function ModerationHubPage() {
  const gate = await staffPageGate('moderator');
  if ('denied' in gate) return gate.denied;
  const [data, requireTwoStep] = await Promise.all([modDashboard(), twoStepRequired()]);
  return (
    <>
      <PageHeader
        eyebrow={`Staff · ${STAFF_LABELS[gate.level]}`}
        title="Moderation"
        description="Moderator tools for this dashboard. Actions that change someone's access ask you to confirm it is you first."
      />
      <div className="grid gap-4">
        <ModDashboardView
          data={data}
          level={gate.level}
          admin={atLeast(gate.level, 'admin')}
          locale={await requestLocale(gate.session.user.id)}
        />
        <AdminSecurity requireTwoStep={requireTwoStep} />
      </div>
    </>
  );
}
