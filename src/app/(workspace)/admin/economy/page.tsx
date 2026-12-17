import type { Metadata } from 'next';
import { LiveRefresh } from '../../../../components/layout/live-refresh';
import { PageHeader } from '../../../../components/ui/page-header';
import { AdminEconomy } from '../../../../features/admin/components/admin-economy';
import { adminPageGate } from '../../../../features/admin/server/page-gate';
import { loadEconomyView } from '../../../../features/economy/server/view';

export const metadata: Metadata = { title: 'Economy overview' };

export default async function AdminEconomyPage() {
  const gate = await adminPageGate('admin-economy');
  if ('denied' in gate) return gate.denied;
  const view = await loadEconomyView();
  return (
    <>
      <PageHeader
        eyebrow="Administration"
        title="Economy overview"
        description="Solari the dashboard added to and removed from the game over the last 30 days, and how much characters hold in game."
      />
      <LiveRefresh />
      <AdminEconomy view={view} />
    </>
  );
}
