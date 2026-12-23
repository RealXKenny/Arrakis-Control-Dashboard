import type { Metadata } from 'next';
import { PageHeader } from '../../../components/ui/page-header';
import { requireSession } from '../../../features/auth/server/session';
import { Awards } from '../../../features/community/components/community-board';

export const metadata: Metadata = { title: 'Community awards' };

export default async function AwardsPage() {
  await requireSession();
  return (
    <>
      <PageHeader
        eyebrow="Community"
        title="Community awards"
        description="Vote for this year’s community awards, and see who won."
      />
      <Awards />
    </>
  );
}
