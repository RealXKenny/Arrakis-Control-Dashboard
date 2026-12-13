import type { Metadata } from 'next';
import { PageHeader } from '../../../components/ui/page-header';
import { requireSession } from '../../../features/auth/server/session';
import { AchievementsPanel } from '../../../features/achievements/components/achievements-panel';

export const metadata: Metadata = { title: 'Achievements' };

export default async function AchievementsPage() {
  await requireSession();
  return (
    <>
      <PageHeader
        eyebrow="Your milestones"
        title="Achievements"
        description="PvP, playtime and Discord milestones, each paying Solaris into your player bank."
      />
      <AchievementsPanel />
    </>
  );
}
