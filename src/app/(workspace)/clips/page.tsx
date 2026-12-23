import type { Metadata } from 'next';
import { PageHeader } from '../../../components/ui/page-header';
import { requireSession } from '../../../features/auth/server/session';
import { Clips } from '../../../features/clubs/components/clips';

export const metadata: Metadata = { title: 'Clips' };

export default async function ClipsPage() {
  await requireSession();
  return (
    <>
      <PageHeader
        eyebrow="Community"
        title="Community clips"
        description="Share gameplay clips and vote for your favourites."
      />
      <Clips />
    </>
  );
}
