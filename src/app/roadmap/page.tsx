import { Phrase } from '../../lib/i18n/context';
import type { Metadata } from 'next';
import { loadRoadmapResponse } from '../../features/roadmap/server/http';
import { RoadmapBoard } from '../../features/roadmap/components/roadmap-board';
import { viewFromParams } from '../../features/roadmap/model';

export const metadata: Metadata = { title: 'Roadmap' };

export default async function RoadmapPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  // Filters come from the link (`/roadmap?quarter=2027-Q2&app=bot`), so a shared view opens as it was shared.
  const initialView = viewFromParams({
    get: (name) => {
      const value = params[name];
      return typeof value === 'string' ? value : null;
    },
  });
  const initial = await loadRoadmapResponse();
  return (
    <div className="mx-auto w-full max-w-[96rem] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <header className="mb-6 max-w-3xl">
        <p className="font-mono text-[0.6875rem] uppercase tracking-widest text-spice-400">
          <Phrase>{'Arrakis Control'}</Phrase>
        </p>
        <h1 className="mt-2 text-3xl">
          <Phrase>{'Development Roadmap'}</Phrase>
        </h1>
        <p className="mt-3 text-[0.9375rem] leading-relaxed text-sand-200">
          <Phrase>
            {
              'What is planned, being built, being tested and already released for the dashboard and the Discord bot. Open an item to read what it is for.'
            }
          </Phrase>
        </p>
      </header>
      <RoadmapBoard initial={initial} initialView={initialView} />
    </div>
  );
}
