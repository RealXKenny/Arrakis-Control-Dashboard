import type { Metadata } from 'next';
import { PageHeader } from '../../../components/ui/page-header';
import { requireSession } from '../../../features/auth/server/session';
import { Announcements } from '../../../features/community/components/community-board';

export const metadata: Metadata = { title: 'Announcements' };

export default async function AnnouncementsPage() {
  await requireSession();
  return (
    <>
      <PageHeader
        eyebrow="Community"
        title="Announcements"
        description="News from the people who run this community."
      />
      <Announcements />
    </>
  );
}
