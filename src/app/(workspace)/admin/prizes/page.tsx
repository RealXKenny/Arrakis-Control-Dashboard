import type { Metadata } from 'next';
import { Phrase } from '../../../../lib/i18n/context';
import { PageHeader } from '../../../../components/ui/page-header';
import { AdminPrizes } from '../../../../features/admin/components/admin-prizes';
import { AdminRacePrizes } from '../../../../features/admin/components/admin-race-prizes';
import { adminPageGate } from '../../../../features/admin/server/page-gate';

export const metadata: Metadata = { title: 'Weekly prize payments' };

export default async function AdminPrizesPage() {
  const gate = await adminPageGate('admin-prizes');
  if ('denied' in gate) return gate.denied;
  return (
    <>
      <PageHeader
        eyebrow="Administration"
        title="Weekly prize payments"
        description="Weekly leaderboard prizes the game server did not confirm. Check the winner's Solaris in the Console, then settle each one."
      />
      <AdminRacePrizes />
      <h2 className="text-lg font-semibold text-sand-50">
        <Phrase>{'Payments to check'}</Phrase>
      </h2>
      <AdminPrizes />
    </>
  );
}
