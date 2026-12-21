import type { Metadata } from 'next';
import { PageHeader } from '../../../../components/ui/page-header';
import { StaffMembers } from '../../../../features/staff/components/staff-members';
import { staffPageGateFor } from '../../../../features/staff/server/page-gate';

export const metadata: Metadata = { title: 'Members' };

export default async function StaffMembersPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string | string[] }>;
}) {
  const gate = await staffPageGateFor('mod-members');
  if ('denied' in gate) return gate.denied;
  const raw = (await searchParams).id;
  const id = typeof raw === 'string' && /^\d{15,25}$/.test(raw) ? raw : undefined;
  return (
    <>
      <PageHeader
        eyebrow="Moderation"
        title="Members"
        description="Find a member by name, character or Discord ID and see one history: Discord moderation, dashboard actions and notes. Timeouts and bans here only affect the dashboard."
      />
      <StaffMembers initialId={id} />
    </>
  );
}
