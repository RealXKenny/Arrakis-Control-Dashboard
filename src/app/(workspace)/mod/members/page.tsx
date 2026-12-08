import type { Metadata } from 'next';
import { PageHeader } from '../../../../components/ui/page-header';
import { StaffMembers } from '../../../../features/staff/components/staff-members';
import { staffPageGate } from '../../../../features/staff/server/page-gate';

export const metadata: Metadata = { title: 'Members' };

export default async function StaffMembersPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string | string[] }>;
}) {
  const gate = await staffPageGate('moderator');
  if ('denied' in gate) return gate.denied;
  const raw = (await searchParams).id;
  const id = typeof raw === 'string' && /^\d{15,25}$/.test(raw) ? raw : undefined;
  return (
    <>
      <PageHeader
        eyebrow="Moderation"
        title="Members"
        description="Look up a member by Discord user ID. Timeouts and bans only affect the dashboard, never Discord or the game."
      />
      <StaffMembers initialId={id} />
    </>
  );
}
