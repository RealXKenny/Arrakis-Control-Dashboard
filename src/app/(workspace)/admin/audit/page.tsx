import type { Metadata } from 'next';
import { PageHeader } from '../../../../components/ui/page-header';
import { StaffAudit } from '../../../../features/staff/components/staff-audit';
import { parseAuditFilters } from '../../../../features/staff/audit-filters';
import { adminPageGate } from '../../../../features/admin/server/page-gate';

export const metadata: Metadata = { title: 'Audit log' };

export default async function AdminAuditPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const gate = await adminPageGate('admin-audit');
  if ('denied' in gate) return gate.denied;
  // Filters live in the page address (#151), so a reload or a shared link opens the same filtered list. Invalid
  // values open the unfiltered list rather than an error page.
  const initial = parseAuditFilters(await searchParams) ?? {};
  return (
    <>
      <PageHeader
        eyebrow="Administration"
        title="Audit log"
        description="Sign-ins, refusals and every staff action, newest first. Secrets and passwords are never recorded."
      />
      <StaffAudit canExportJson={gate.level === 'owner'} initial={initial} />
    </>
  );
}
