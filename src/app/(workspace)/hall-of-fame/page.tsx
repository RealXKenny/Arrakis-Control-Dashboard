import { Phrase } from '../../../lib/i18n/context';
import type { Metadata } from 'next';
import { PageHeader } from '../../../components/ui/page-header';
import { requireSession } from '../../../features/auth/server/session';
import { HallOfFame } from '../../../features/hall-of-fame/components/hall-of-fame';
import { loadHallOfFame } from '../../../features/hall-of-fame/server/hall-of-fame';
import { LiveRefresh } from '../../../components/layout/live-refresh';

export const metadata: Metadata = { title: 'Hall of fame' };

export default async function HallOfFamePage() {
  await requireSession();
  // Read from the stored week records: opening the page never reaches the Console.
  const hall = await loadHallOfFame();
  return (
    <>
      <LiveRefresh />
      <PageHeader eyebrow="Community records" title="Hall of fame">
        <p className="max-w-md text-sm text-sand-400">
          <Phrase>
            {
              'The winners of the weekly Solaris race and dungeon runs race from the last eight weeks, and the characters with the most weekly wins.'
            }
          </Phrase>
        </p>
      </PageHeader>
      <HallOfFame hall={hall} />
    </>
  );
}
