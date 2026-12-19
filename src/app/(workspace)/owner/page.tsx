import type { Metadata } from 'next';
import { PageHeader } from '../../../components/ui/page-header';
import { requestLocale } from '../../../features/language/server/locale';
import { OwnerDashboardView } from '../../../features/staff/components/owner-dashboard';
import { ownerDashboard } from '../../../features/staff/server/dashboard';
import { staffPageGate } from '../../../features/staff/server/page-gate';

export const metadata: Metadata = { title: 'Owner' };

export default async function OwnerPage() {
  const gate = await staffPageGate('owner');
  if ('denied' in gate) return gate.denied;
  const data = await ownerDashboard(gate.session.user.id);
  return (
    <>
      <PageHeader
        eyebrow="Owners only"
        title="Owner"
        description="Who runs this dashboard and how it is protected. Owners also have every administrator and moderator tool."
      />
      <OwnerDashboardView data={data} locale={await requestLocale(gate.session.user.id)} />
    </>
  );
}
