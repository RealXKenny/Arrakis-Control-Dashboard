import type { Metadata } from 'next';
import { PageHeader } from '../../../components/ui/page-header';
import { requireSession } from '../../../features/auth/server/session';
import { Tournaments } from '../../../features/clubs/components/tournaments';

export const metadata: Metadata = { title: 'Tournaments' };

export default async function TournamentsPage() {
  await requireSession();
  return (
    <>
      <PageHeader
        eyebrow="Community"
        title="Tournaments"
        description="Sign up for tournaments and follow the brackets."
      />
      <Tournaments />
    </>
  );
}
