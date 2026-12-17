import type { Metadata } from 'next';
import { PageHeader } from '../../../components/ui/page-header';
import { requestLocale } from '../../../features/language/server/locale';
import { twoStepRequired } from '../../../features/admin/server/step-up';
import { AdminSecurity } from '../../../features/admin/components/admin-security';
import { adminPageGate } from '../../../features/admin/server/page-gate';
import { AdminDashboardView } from '../../../features/staff/components/admin-dashboard';
import { adminDashboard } from '../../../features/staff/server/dashboard';

export const metadata: Metadata = { title: 'Administration' };

export default async function AdminPage() {
  const gate = await adminPageGate('admin');
  if ('denied' in gate) return gate.denied;
  const [data, requireTwoStep] = await Promise.all([adminDashboard(), twoStepRequired()]);
  return (
    <>
      <PageHeader
        eyebrow="Administrators only"
        title="Administration"
        description="Operator tools for this dashboard. Actions that change data ask you to confirm it is you first."
      />
      <div className="grid gap-4">
        <AdminDashboardView data={data} level={gate.level} locale={await requestLocale(gate.session.user.id)} />
        <AdminSecurity requireTwoStep={requireTwoStep} />
      </div>
    </>
  );
}
