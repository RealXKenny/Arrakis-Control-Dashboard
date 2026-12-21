import type { Metadata } from 'next';
import { PageHeader } from '../../../../components/ui/page-header';
import { AdminBot } from '../../../../features/admin/components/admin-bot';
import { CommunityXpCard } from '../../../../features/admin/components/community-xp-card';
import { adminPageGate } from '../../../../features/admin/server/page-gate';

export const metadata: Metadata = { title: 'Discord bot' };

export default async function AdminBotPage() {
  const gate = await adminPageGate('admin-bot');
  if ('denied' in gate) return gate.denied;
  return (
    <>
      <PageHeader
        eyebrow="Administration"
        title="Discord bot"
        description="Check that the bot is up, pause its modules, refresh its panels, send announcements and pick its channels and roles."
      />
      <AdminBot />
      <CommunityXpCard />
    </>
  );
}
