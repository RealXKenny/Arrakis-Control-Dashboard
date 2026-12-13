import { Phrase } from '../../../lib/i18n/context';
import type { Metadata } from 'next';
import { leaderboardQuery } from '../../../components/ui/leaderboard-query';
import { PageHeader } from '../../../components/ui/page-header';
import { requireSession } from '../../../features/auth/server/session';
import { IceLeaderboard } from '../../../features/holdings/components/holdings-leaderboard';
import { loadHoldings } from '../../../features/holdings/server/initial';
import { LiveRefresh } from '../../../components/layout/live-refresh';

export const metadata: Metadata = { title: 'Processed Ice leaderboard' };

export default async function ProcessedIcePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireSession();
  const params = await searchParams;
  const requested = params.page;
  const query = leaderboardQuery(params.q);
  const page = typeof requested === 'string' && /^\d{1,4}$/.test(requested) ? Math.max(0, Number(requested) - 1) : 0;
  // Served from the shared cache: opening the page never crawls the Console while a reading is fresh.
  const reading = await loadHoldings();
  return (
    <>
      <LiveRefresh />
      <PageHeader eyebrow="Community records" title="Processed Ice leaderboard">
        <p className="max-w-md text-sm text-sand-400">
          <Phrase>
            {'Characters ranked by Processed Ice: what they carry plus what is stored in the bases they own.'}
          </Phrase>
        </p>
      </PageHeader>
      <IceLeaderboard reading={reading} page={page} query={query} />
    </>
  );
}
