import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Card } from '../../../../../components/ui/card';
import { Notice, PageHeader } from '../../../../../components/ui/page-header';
import { requireSession } from '../../../../../features/auth/server/session';
import type { EventResultsView } from '../../../../../features/events/results';
import { publicResultsView } from '../../../../../features/events/server/results-store';
import { listCommunityEvents } from '../../../../../features/events/server/store';
import { Phrase } from '../../../../../lib/i18n/context';
import { serverFormat, serverPhrase } from '../../../../../lib/i18n/server-format';

const fill = (text: string, ...values: Array<string | number>) =>
  text.replace(/\{(\d+)\}/g, (match, index: string) => String(values[Number(index)] ?? match));
const MEDALS: Record<number, string> = { 1: '🥇', 2: '🥈', 3: '🥉' };

async function findEvent(eventId: string) {
  return (await listCommunityEvents().catch(() => [])).find((item) => item.id === eventId);
}

export async function generateMetadata({ params }: { params: Promise<{ eventId: string }> }): Promise<Metadata> {
  const event = await findEvent((await params).eventId);
  return { title: event ? `${event.title} results` : 'Event results' };
}

/**
 * The results page of a finished community event (#204): placements, prizes paid (only those the winner's player bank
 * confirms), attendance rewards and staff photos. Linked from Community events, the calendar and the event's Discord
 * post once staff publish the results; until then it is the same not-found page as an unknown event.
 */
export default async function EventResultsPage({ params }: { params: Promise<{ eventId: string }> }) {
  await requireSession();
  const event = await findEvent((await params).eventId);
  if (!event) notFound();
  let results: EventResultsView | null;
  try {
    results = await publicResultsView(event);
  } catch {
    return (
      <>
        <PageHeader eyebrow="Event results" title={event.title} />
        <Notice title="Results are temporarily unavailable" tone="warn">
          <Phrase>{'The results could not be loaded. Refresh the page to try again.'}</Phrase>
        </Notice>
      </>
    );
  }
  if (!results) notFound();
  const [fmt, tr] = await Promise.all([serverFormat(), serverPhrase()]);
  return (
    <>
      <PageHeader eyebrow="Event results" title={event.title}>
        <p className="max-w-md text-sm text-sand-400">
          {results.endsAt ? <>{fill(tr('Ended {0}.'), fmt.dateTime(results.endsAt))} </> : null}
          <Link href="/events">
            <Phrase>{'Back to events'}</Phrase>
          </Link>
        </p>
      </PageHeader>
      {results.note && (
        <p className="mb-6 max-w-3xl whitespace-pre-wrap text-sm leading-7 text-sand-300 [overflow-wrap:anywhere]">
          {results.note}
        </p>
      )}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <Card as="section" className="panel p-5 sm:p-6" aria-labelledby="results-placements">
          <h2 id="results-placements" className="text-lg">
            <Phrase>{'Placements'}</Phrase>
          </h2>
          {results.placements.length ? (
            <ol className="mt-4 grid gap-3">
              {results.placements.map((row) => (
                <li
                  key={row.place}
                  className="grid gap-1 rounded-xl border border-sand-200/10 bg-obsidian-900/40 p-4 sm:grid-cols-[4rem_minmax(0,1fr)_auto] sm:items-center"
                >
                  <span className="font-mono text-lg font-bold text-spice-300">
                    <span aria-hidden="true">{MEDALS[row.place] ?? ''} </span>
                    {fill(tr('Place {0}'), row.place)}
                  </span>
                  <span className="min-w-0">
                    <strong className="block text-sand-50 [overflow-wrap:anywhere]">{row.name}</strong>
                    {row.prizeItems && (
                      <span className="block text-sm text-sand-400 [overflow-wrap:anywhere]">{row.prizeItems}</span>
                    )}
                  </span>
                  <span className="text-sm sm:text-right">
                    {row.prizeSolaris !== '0' && (
                      <span className="block font-mono text-sand-100">
                        {fill(tr('{0} Solaris'), fmt.integer(row.prizeSolaris))}
                      </span>
                    )}
                    {row.prizeSolaris !== '0' &&
                      (row.paid ? (
                        <span className="block text-xs text-status-ok">
                          {fill(tr('Paid to the player bank {0}'), fmt.dateTime(row.paid.at))}
                        </span>
                      ) : (
                        <span className="block text-xs text-sand-500">
                          <Phrase>{'Not paid yet'}</Phrase>
                        </span>
                      ))}
                  </span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-4 text-sm text-sand-400">
              <Phrase>{'Staff have not listed any placements for this event.'}</Phrase>
            </p>
          )}
        </Card>
        <aside className="grid content-start gap-6">
          <Card as="section" className="panel p-5" aria-labelledby="results-paid">
            <h2 id="results-paid" className="text-base">
              <Phrase>{'Prizes paid'}</Phrase>
            </h2>
            <p className="mt-3 font-mono text-2xl font-bold text-sand-50">
              {fill(tr('{0} Solaris'), fmt.integer(results.prizesPaid))}
            </p>
            <p className="mt-2 text-xs text-sand-500">
              <Phrase>{'Only prizes the winners’ player banks confirm are counted.'}</Phrase>
            </p>
          </Card>
          <Card as="section" className="panel p-5" aria-labelledby="results-attendance">
            <h2 id="results-attendance" className="text-base">
              <Phrase>{'Attendance'}</Phrase>
            </h2>
            {results.attendance ? (
              <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                <dt className="text-sand-500">
                  <Phrase>{'Attended'}</Phrase>
                </dt>
                <dd className="font-mono text-sand-100">{fmt.integer(results.attendance.attended)}</dd>
                <dt className="text-sand-500">
                  <Phrase>{'Rewards paid'}</Phrase>
                </dt>
                <dd className="font-mono text-sand-100">
                  {results.attendance.paid
                    ? fill(
                        tr('{0} × {1} Solaris'),
                        fmt.integer(results.attendance.paid),
                        fmt.integer(results.attendance.amountEach),
                      )
                    : fmt.integer(0)}
                </dd>
              </dl>
            ) : (
              <p className="mt-3 text-sm text-sand-400">
                <Phrase>{'Attendance is unavailable right now.'}</Phrase>
              </p>
            )}
          </Card>
        </aside>
      </div>
      {results.photos.length > 0 && (
        <section aria-labelledby="results-photos" className="mt-8">
          <h2 id="results-photos" className="mb-4 text-lg">
            <Phrase>{'Photos'}</Phrase>
          </h2>
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {results.photos.map((photo) => (
              <li key={photo.id}>
                <figure className="overflow-hidden rounded-xl border border-sand-200/10 bg-obsidian-900/40">
                  {/* eslint-disable-next-line @next/next/no-img-element -- authenticated same-origin WebP, not optimisable */}
                  <img
                    src={photo.url}
                    alt={photo.caption || tr('Event photo')}
                    loading="lazy"
                    className="aspect-video w-full object-cover"
                  />
                  {photo.caption && (
                    <figcaption className="p-3 text-sm text-sand-300 [overflow-wrap:anywhere]">
                      {photo.caption}
                    </figcaption>
                  )}
                </figure>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
