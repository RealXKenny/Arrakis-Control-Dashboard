import { Phrase } from '../../../lib/i18n/context';
import type { Metadata } from 'next';
import { leaderboardQuery } from '../../../components/ui/leaderboard-query';
import { PageHeader } from '../../../components/ui/page-header';
import { SegmentedNav } from '../../../components/ui/segmented-nav';
import { requireSession } from '../../../features/auth/server/session';
import { Explorers } from '../../../features/game-records/components/explorers';
import { PlaytimeLeaderboard } from '../../../features/playtime/components/playtime-leaderboard';
import { loadPlaytime } from '../../../features/playtime/server/initial';
import { LiveRefresh } from '../../../components/layout/live-refresh';
import { RaceWeekly } from '../../../features/weekly-races/components/race-weekly';
import { LoginStreak } from '../../../features/login-streaks/components/login-streak';

const TABS = [
  { id: 'all', label: 'All time' },
  { id: 'weekly', label: 'This week' },
  { id: 'streak', label: 'Daily streak' },
  { id: 'explorers', label: 'Explorers' },
] as const;

export const metadata: Metadata = { title: 'Playtime leaderboard' };

export default async function PlaytimePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireSession();
  const params = await searchParams;
  const tab = params.tab === 'weekly' || params.tab === 'streak' || params.tab === 'explorers' ? params.tab : 'all';
  const requested = params.page;
  const query = leaderboardQuery(params.q);
  const page = typeof requested === 'string' && /^\d{1,4}$/.test(requested) ? Math.max(0, Number(requested) - 1) : 0;
  // Served from the shared cache: opening the page never crawls the Console while a reading is fresh.
  const reading = tab === 'all' ? await loadPlaytime() : null;
  return (
    <>
      {tab === 'all' && <LiveRefresh />}
      <PageHeader eyebrow="Community records" title="Playtime leaderboard">
        <p className="max-w-md text-sm text-sand-400">
          <Phrase>
            {'Characters ranked by total time played on this server, the same playtime each character page shows.'}
          </Phrase>
        </p>
      </PageHeader>
      <SegmentedNav
        label="Playtime leaderboard views"
        active={tab}
        items={TABS.map((entry) => ({ id: entry.id, label: entry.label, href: `/playtime?tab=${entry.id}` }))}
      />
      {tab === 'explorers' ? (
        <Explorers />
      ) : tab === 'weekly' ? (
        <RaceWeekly board="playtime" />
      ) : tab === 'streak' ? (
        <LoginStreak />
      ) : (
        <PlaytimeLeaderboard reading={reading} page={page} query={query} />
      )}
    </>
  );
}
