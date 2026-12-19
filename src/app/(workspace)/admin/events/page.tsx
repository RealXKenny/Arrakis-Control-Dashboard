import type { Metadata } from 'next';
import { PageHeader } from '../../../../components/ui/page-header';
import { AdminEvents } from '../../../../features/admin/components/admin-events';
import { adminPageGate } from '../../../../features/admin/server/page-gate';

export const metadata: Metadata = { title: 'Community events' };

export default async function AdminEventsPage({ searchParams }: { searchParams: Promise<{ event?: string }> }) {
  const gate = await adminPageGate('admin-events');
  if ('denied' in gate) return gate.denied;
  const { event } = await searchParams;
  return (
    <>
      <PageHeader
        eyebrow="Administration"
        title="Community events"
        description="Create and publish community events, record who attended and pay attendance rewards into the player bank."
      />
      <AdminEvents initialEvent={typeof event === 'string' && /^[a-z0-9][a-z0-9-]{0,79}$/.test(event) ? event : null} />
    </>
  );
}
