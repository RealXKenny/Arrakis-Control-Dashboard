import { Phrase } from '../../../lib/i18n/context';
import type { Metadata } from 'next';
import Link from 'next/link';
import { loadGuildDirectory } from '../../../features/guilds/server/load';
import { requireSession } from '../../../features/auth/server/session';
import { Notice, PageHeader } from '../../../components/ui/page-header';
import { RetryNotice } from '../../../components/ui/retry-notice';
import { GuildDirectory } from '../../../features/guilds/components/guild-directory';

export const metadata: Metadata = { title: 'Guilds' };

function pageNumber(value: string | string[] | undefined): number {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw && /^\d{1,4}$/.test(raw) ? Number(raw) : 0;
}

export default async function GuildsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await requireSession();
  const page = pageNumber((await searchParams).page);
  const result = await loadGuildDirectory(session, page);

  return (
    <>
      <PageHeader eyebrow="Community recruitment" title="Guilds">
        {result.status === 'ok' && (
          <p className="font-mono text-xs uppercase tracking-widest text-sand-400">
            {result.rows.length} {result.rows.length === 1 ? <Phrase>{'guild'}</Phrase> : <Phrase>{'guilds'}</Phrase>}{' '}
            <Phrase>{'on this page'}</Phrase>
          </p>
        )}
      </PageHeader>

      {result.status === 'limited' && (
        <Notice tone="warn" title="Slow down, traveller">
          <Phrase>{'Too many reads from your connection. Try again in'}</Phrase> {result.retryAfter} seconds.
        </Notice>
      )}
      {result.status === 'unavailable' && (
        <RetryNotice title="Guilds unavailable" message={result.message} />
      )}
      {result.status === 'ok' && (
        <>
          {result.rows.length === 0 ? (
            <Notice title="No guilds are recruiting here yet">
              <Phrase>{'Guild leaders can create a listing under My Guild → Settings.'}</Phrase>
            </Notice>
          ) : (
            <GuildDirectory
              key={`${result.page}:${result.rows.map((row) => row.guildId).join(',')}`}
              entries={result.rows}
              initialStatuses={result.applications}
            />
          )}
          {(result.page > 0 || result.hasMore) && (
            <nav aria-label="Guild listing pages" className="mt-8 flex items-center justify-center gap-4">
              {result.page > 0 ? (
                <Link
                  href={result.page === 1 ? '/guilds' : `/guilds?page=${result.page - 1}`}
                  className="btn btn-ghost"
                >
                  <Phrase>{'Previous'}</Phrase>
                </Link>
              ) : (
                <span aria-disabled="true" className="btn btn-ghost opacity-40">
                  <Phrase>{'Previous'}</Phrase>
                </span>
              )}
              <span className="font-mono text-xs uppercase tracking-widest text-sand-400">
                <Phrase>{'Page'}</Phrase> {result.page + 1}
              </span>
              {result.hasMore ? (
                <Link href={`/guilds?page=${result.page + 1}`} className="btn btn-ghost">
                  <Phrase>{'Next'}</Phrase>
                </Link>
              ) : (
                <span aria-disabled="true" className="btn btn-ghost opacity-40">
                  <Phrase>{'Next'}</Phrase>
                </span>
              )}
            </nav>
          )}
        </>
      )}
    </>
  );
}
