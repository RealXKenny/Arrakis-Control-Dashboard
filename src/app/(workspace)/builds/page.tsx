import type { Metadata } from 'next';
import { PageHeader } from '../../../components/ui/page-header';
import { requireSession } from '../../../features/auth/server/session';
import { Builds } from '../../../features/clubs/components/builds';

export const metadata: Metadata = { title: 'Builds' };

export default async function BuildsPage() {
  await requireSession();
  return (
    <>
      <PageHeader
        eyebrow="Community"
        title="Saved builds"
        description="Plan and share gear, skill and vehicle builds."
      />
      <Builds />
    </>
  );
}
