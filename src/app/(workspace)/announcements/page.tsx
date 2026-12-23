import type { Metadata } from 'next';
import { Phrase } from '../../../lib/i18n/context';
import { PageHeader } from '../../../components/ui/page-header';
import { requireSession } from '../../../features/auth/server/session';
import { Announcements, Highlights } from '../../../features/community/components/community-board';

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
      <h2 className="mt-8 mb-3 text-xl">
        <Phrase>{'Spotlight and rivalries'}</Phrase>
      </h2>
      <Highlights />
    </>
  );
}
