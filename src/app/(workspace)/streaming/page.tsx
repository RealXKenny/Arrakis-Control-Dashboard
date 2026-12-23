import type { Metadata } from 'next';
import { PageHeader, Notice } from '../../../components/ui/page-header';
import { Phrase } from '../../../lib/i18n/context';
import { requireSession } from '../../../features/auth/server/session';
import { readStreams } from '../../../features/streaming/server/load';
import { StreamGrid } from '../../../features/streaming/components/stream-grid';

export const metadata: Metadata = { title: 'Streaming now' };
export const dynamic = 'force-dynamic';

export default async function StreamingPage() {
  await requireSession();
  const streams = await readStreams();
  return (
    <>
      <PageHeader
        eyebrow="Community"
        title="Streaming now"
        description="Our community and other Dune: Awakening streamers live on Twitch."
      />
      {streams === 'off' ? (
        <Notice title="Streaming is not set up" tone="info">
          <Phrase>{'The owner can list the community’s Twitch channels to show them here.'}</Phrase>
        </Notice>
      ) : streams === null ? (
        <Notice title="Twitch could not be read" tone="warn">
          <Phrase>{'Refresh the page to try again.'}</Phrase>
        </Notice>
      ) : (
        <div className="grid gap-8">
          <section className="grid gap-4">
            <p className="eyebrow">
              <Phrase>{'Live from our community'}</Phrase>
            </p>
            {streams.community.length ? (
              <StreamGrid streams={streams.community} featured />
            ) : (
              <p className="panel p-5 text-sm text-sand-400">
                <Phrase>{'Nobody is live right now.'}</Phrase>
              </p>
            )}
          </section>
          {streams.others.length > 0 && (
            <section className="grid gap-4">
              <p className="eyebrow">
                <Phrase>{'Also live in Dune: Awakening'}</Phrase>
              </p>
              <StreamGrid streams={streams.others} />
            </section>
          )}
        </div>
      )}
    </>
  );
}
