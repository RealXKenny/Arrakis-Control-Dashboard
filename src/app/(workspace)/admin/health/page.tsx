import type { Metadata } from 'next';
import { PageHeader } from '../../../../components/ui/page-header';
import { AdminHealth } from '../../../../features/admin/components/admin-health';
import { adminPageGate } from '../../../../features/admin/server/page-gate';
import { PolicyReportsCard } from '../../../../features/policy-reports/components/policy-reports-card';
import { readPolicyReports } from '../../../../features/policy-reports/server/store';

export const metadata: Metadata = { title: 'Health overview' };

export default async function AdminHealthPage() {
  const gate = await adminPageGate('admin-health');
  if ('denied' in gate) return gate.denied;
  // Browser policy reports (#213): a read failure only shows a notice in the card.
  const policyReports = await readPolicyReports().catch(() => null);
  return (
    <>
      <PageHeader
        eyebrow="Administration"
        title="Health overview"
        description="Live numbers from this dashboard process since it started. The same data is available to Prometheus at /api/metrics."
      />
      <AdminHealth />
      <PolicyReportsCard summary={policyReports} />
    </>
  );
}
