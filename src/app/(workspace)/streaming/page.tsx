import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHeader, Notice } from '../../../components/ui/page-header';
import { Phrase } from '../../../lib/i18n/context';
import { requireSession } from '../../../features/auth/server/session';
import { pageOf } from '../../../features/streaming/model';
import { readStreams } from '../../../features/streaming/server/load';
import { StreamGrid } from '../../../features/streaming/components/stream-grid';

export const metadata: Metadata = { title: 'Streaming now' };
export const dynamic = 'force-dynamic';

function PageStep({ to, label }: { to: number | null; label: string }) {
  return to === null ? (
    <span aria-disabled="true" className="btn btn-ghost opacity-40">
      <Phrase>{label}</Phrase>
    </span>
  ) : (
    <Link href={to === 1 ? '/streaming' : `/streaming?page=${to}`} className="btn btn-ghost">
      <Phrase>{label}</Phrase>
    </Link>
  );
}

export default async function StreamingPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  await requireSession();
  const [streams, { page: asked }] = await Promise.all([readStreams(), searchParams]);
  const others = pageOf(typeof streams === 'object' && streams ? streams.others : [], asked);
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
          {others.items.length > 0 && (
            <section className="grid gap-4">
              <p className="eyebrow">
                <Phrase>{'Also live in Dune: Awakening'}</Phrase>
              </p>
              <StreamGrid streams={others.items} />
              {others.pages > 1 && (
                <nav aria-label="Pages" className="flex items-center justify-center gap-4">
                  <PageStep to={others.page > 1 ? others.page - 1 : null} label="Previous" />
                  <span className="font-mono text-xs uppercase tracking-widest text-sand-400">
                    <Phrase>{'Page'}</Phrase> {others.page} / {others.pages}
                  </span>
                  <PageStep to={others.page < others.pages ? others.page + 1 : null} label="Next" />
                </nav>
              )}
            </section>
          )}
        </div>
      )}
    </>
  );
}
