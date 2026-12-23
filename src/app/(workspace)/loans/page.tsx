import type { Metadata } from 'next';
import { PageHeader } from '../../../components/ui/page-header';
import { requireSession } from '../../../features/auth/server/session';
import { Loans } from '../../../features/clubs/components/loans';

export const metadata: Metadata = { title: 'Member loans' };

export default async function LoansPage() {
  await requireSession();
  return (
    <>
      <PageHeader
        eyebrow="Community"
        title="Member loans"
        description="Record loans between members. No Solari is moved here."
      />
      <Loans />
    </>
  );
}
