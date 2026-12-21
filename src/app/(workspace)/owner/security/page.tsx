import type { Metadata } from 'next';
import { PageHeader } from '../../../../components/ui/page-header';
import { OwnerSecurity } from '../../../../features/staff/components/staff-owner';
import { staffPageGate } from '../../../../features/staff/server/page-gate';

export const metadata: Metadata = { title: 'Security' };

export default async function OwnerSecurityPage() {
  const gate = await staffPageGate('owner');
  if ('denied' in gate) return gate.denied;
  return (
    <>
      <PageHeader
        eyebrow="Owner"
        title="Security"
        description="Mandatory two-step for staff, an emergency lockdown and the audit log export."
      />
      <OwnerSecurity />
    </>
  );
}
