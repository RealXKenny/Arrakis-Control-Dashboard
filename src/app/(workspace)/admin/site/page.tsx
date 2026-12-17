import type { Metadata } from 'next';
import { PageHeader } from '../../../../components/ui/page-header';
import { StaffSite } from '../../../../features/staff/components/staff-site';
import { adminPageGate } from '../../../../features/admin/server/page-gate';

export const metadata: Metadata = { title: 'Site controls' };

export default async function AdminSitePage() {
  const gate = await adminPageGate('admin-site');
  if ('denied' in gate) return gate.denied;
  return (
    <>
      <PageHeader
        eyebrow="Administration"
        title="Site controls"
        description="Put a banner on every page or switch the member pages into maintenance mode."
      />
      <StaffSite />
    </>
  );
}
