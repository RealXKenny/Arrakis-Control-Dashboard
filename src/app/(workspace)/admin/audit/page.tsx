import type { Metadata } from 'next';
import { PageHeader } from '../../../../components/ui/page-header';
import { StaffAudit } from '../../../../features/staff/components/staff-audit';
import { adminPageGate } from '../../../../features/admin/server/page-gate';

export const metadata: Metadata = { title: 'Audit log' };

export default async function AdminAuditPage() {
  const gate = await adminPageGate();
  if ('denied' in gate) return gate.denied;
  return (
    <>
      <PageHeader
        eyebrow="Administration"
        title="Audit log"
        description="Sign-ins, refusals and every staff action, newest first. Secrets and passwords are never recorded."
      />
      <StaffAudit canExport={gate.level === 'owner'} />
    </>
  );
}
