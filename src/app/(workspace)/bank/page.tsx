import type { Metadata } from 'next';
import { PageHeader } from '../../../components/ui/page-header';
import { requireSession } from '../../../features/auth/server/session';
import { BankPanel } from '../../../features/bank/components/bank-panel';
import { loadBank } from '../../../features/bank/server/service';
import { loadTrades } from '../../../features/bank/server/trade-service';

export const metadata: Metadata = { title: 'Bank' };

export default async function BankPage() {
  const session = await requireSession();
  const [bank, trades] = await Promise.all([loadBank(session), loadTrades(session)]);
  return (
    <>
      <PageHeader
        eyebrow="Your holdings"
        title="Bank"
        description="Store Solaris and items from your character safely, and take them back whenever you like."
      />
      <BankPanel initial={bank} trades={trades} />
    </>
  );
}
