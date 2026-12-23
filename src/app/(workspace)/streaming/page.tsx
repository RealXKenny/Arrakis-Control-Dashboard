import type { Metadata } from 'next';
import { PageHeader, Notice } from '../../../components/ui/page-header';
import { Card } from '../../../components/ui/card';
import { Phrase } from '../../../lib/i18n/context';
import { requireSession } from '../../../features/auth/server/session';
import { readStreams } from '../../../features/streaming/server/load';

export const metadata: Metadata = { title: 'Streaming now' };
export const dynamic = 'force-dynamic';

export default async function StreamingPage() {
  await requireSession();
  const streams = await readStreams();
  return (
    <>
      <PageHeader eyebrow="Community" title="Streaming now" description="Community members who are live on Twitch." />
      {streams === 'off' ? (
        <Notice title="Streaming is not set up" tone="info">
          <Phrase>{'The owner can list the community’s Twitch channels to show them here.'}</Phrase>
        </Notice>
      ) : streams === null ? (
        <Notice title="Twitch could not be read" tone="warn">
          <Phrase>{'Refresh the page to try again.'}</Phrase>
        </Notice>
      ) : streams.length === 0 ? (
        <p className="text-sm text-sand-400">
          <Phrase>{'Nobody is live right now.'}</Phrase>
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {streams.map((stream) => (
            <Card as="article" key={stream.login} className="panel flex flex-col gap-2 p-5">
              <h2 className="text-lg break-words">
                <a
                  href={`https://www.twitch.tv/${stream.login}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline"
                >
                  {stream.name}
                </a>
              </h2>
              <p className="text-sm break-words">{stream.title}</p>
              <p className="text-xs text-sand-400">{stream.game}</p>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
