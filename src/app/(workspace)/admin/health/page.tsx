import type { Metadata } from 'next';
import { PageHeader } from '../../../../components/ui/page-header';
import { AdminHealth } from '../../../../features/admin/components/admin-health';
import { adminPageGate } from '../../../../features/admin/server/page-gate';

export const metadata: Metadata = { title: 'Health overview' };

export default async function AdminHealthPage() {
  const gate = await adminPageGate('admin-health');
  if ('denied' in gate) return gate.denied;
  return (
    <>
      <PageHeader
        eyebrow="Administration"
        title="Health overview"
        description="Live numbers from this dashboard process since it started. The same data is available to Prometheus at /api/metrics."
      />
      <AdminHealth />
    </>
  );
}
