import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PageHeader } from '../../../components/ui/page-header';
import { requireSession } from '../../../features/auth/server/session';
import { PersonalRecords } from '../../../features/race-history/components/personal-records';
import { requestLocale } from '../../../features/language/server/locale';
import { AchievementsPanel } from '../../../features/achievements/components/achievements-panel';

export const metadata: Metadata = { title: 'Achievements' };

export default async function AchievementsPage() {
  const session = await requireSession();
  const locale = await requestLocale(session.user.id);
  return (
    <>
      <PageHeader
        eyebrow="Your milestones"
        title="Achievements"
        description="PvP, playtime and Discord milestones, each paying Solaris into your player bank."
      />
      <Suspense fallback={null}>
        <PersonalRecords session={session} locale={locale} />
      </Suspense>
      <AchievementsPanel />
    </>
  );
}
