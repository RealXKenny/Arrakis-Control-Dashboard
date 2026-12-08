import type { Metadata } from 'next';
import { PageHeader } from '../../../components/ui/page-header';
import { OwnerOverview } from '../../../features/staff/components/staff-owner';
import { staffPageGate } from '../../../features/staff/server/page-gate';

export const metadata: Metadata = { title: 'Owner' };

export default async function OwnerPage() {
  const gate = await staffPageGate('owner');
  if ('denied' in gate) return gate.denied;
  return (
    <>
      <PageHeader
        eyebrow="Owners only"
        title="Owner"
        description="Who runs this dashboard and how it is protected. Owners also have every administrator and moderator tool."
      />
      <OwnerOverview />
    </>
  );
}
