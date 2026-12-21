import type { Metadata } from 'next';
import { PageHeader } from '../../../../components/ui/page-header';
import { AdminBankTransfers } from '../../../../features/admin/components/admin-bank-transfers';
import { AdminTransfers } from '../../../../features/admin/components/admin-transfers';
import { adminPageGate } from '../../../../features/admin/server/page-gate';

export const metadata: Metadata = { title: 'Solaris transfers' };

export default async function AdminTransfersPage() {
  const gate = await adminPageGate('admin-transfers');
  if ('denied' in gate) return gate.denied;
  return (
    <>
      <PageHeader
        eyebrow="Administration"
        title="Solaris transfers"
        description="Deposits and withdrawals that have not finished. Resolve one only after checking the player's Solaris in the Console."
      />
      <AdminTransfers />
      <div className="mt-10">
        <AdminBankTransfers />
      </div>
    </>
  );
}
