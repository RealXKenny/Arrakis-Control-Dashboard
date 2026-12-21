import type { Metadata } from 'next';
import { PageHeader } from '../../../../components/ui/page-header';
import { OwnerStaff } from '../../../../features/staff/components/staff-owner';
import { staffPageGate } from '../../../../features/staff/server/page-gate';

export const metadata: Metadata = { title: 'Staff' };

export default async function OwnerStaffPage() {
  const gate = await staffPageGate('owner');
  if ('denied' in gate) return gate.denied;
  return (
    <>
      <PageHeader
        eyebrow="Owner"
        title="Staff"
        description="Give or take dashboard moderator and administrator access."
      />
      <OwnerStaff />
    </>
  );
}
