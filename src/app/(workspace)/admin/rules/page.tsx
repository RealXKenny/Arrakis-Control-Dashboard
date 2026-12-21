import type { Metadata } from 'next';
import { PageHeader } from '../../../../components/ui/page-header';
import { AdminRules } from '../../../../features/admin/components/admin-rules';
import { adminPageGate } from '../../../../features/admin/server/page-gate';

export const metadata: Metadata = { title: 'Rule book' };

export default async function AdminRulesPage() {
  const gate = await adminPageGate('admin-rules');
  if ('denied' in gate) return gate.denied;
  return (
    <>
      <PageHeader
        eyebrow="Administration"
        title="Rule book"
        description="Edit the community rules. The Discord bot rebuilds the rules post from every saved version, and can post a change notice."
      />
      <AdminRules />
    </>
  );
}
