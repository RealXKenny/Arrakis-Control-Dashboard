import { Phrase } from '../../lib/i18n/context';
import type { Metadata } from 'next';
import Link from 'next/link';
import { readChangelog } from '../../features/changelog/server/read';
import { localizeReleases, readProjectReleases } from '../../features/changelog/server/public-api';
import { currentSession } from '../../features/auth/server/session';
import { requestLocale } from '../../features/language/server/locale';
import { ReleaseNotes } from '../../features/changelog/components/release-notes';
import { SinceVisit } from '../../features/changelog/components/since-visit';

export const metadata: Metadata = {
  title: 'Changelog',
  alternates: {
    types: {
      'application/rss+xml': [
        { url: '/changelog/feed.xml', title: 'Arrakis Control Dashboard releases' },
        { url: '/changelog/feed.xml?project=bot', title: 'Arrakis Control Bot releases' },
      ],
    },
  },
};
const RECENT = 8;

export default async function ChangelogPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const showAll = params.show === 'all';
  const isBot = params.project === 'bot';
  const english = (
    isBot
      ? await readProjectReleases('bot')
      : params.project === 'dashboard'
        ? await readProjectReleases('dashboard')
        : await readChangelog()
  ).filter((release) => release.sections.some((section) => section.items.length));
  // Translated notes (#112) are read straight from docs/changelog/translations, so they show the moment they ship.
  const session = await currentSession();
  const all = await localizeReleases(isBot ? 'bot' : 'dashboard', english, await requestLocale(session?.user.id));
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <nav aria-label="Changelog project" className="mb-6 flex flex-wrap gap-4">
        <Link href="/changelog" aria-current={isBot ? undefined : 'page'} className="btn btn-ghost">
          <Phrase>{'Dashboard releases'}</Phrase>
        </Link>
        <Link href="/changelog?project=bot" aria-current={isBot ? 'page' : undefined} className="btn btn-ghost">
          <Phrase>{'Bot releases'}</Phrase>
        </Link>
        <a
          href={isBot ? '/changelog/feed.xml?project=bot' : '/changelog/feed.xml'}
          className="btn btn-ghost ml-auto"
          type="application/rss+xml"
        >
          <span aria-hidden="true">📡</span> <Phrase>{'RSS feed'}</Phrase>
        </a>
      </nav>
      {isBot && (
        <h2 className="mb-5 text-xl">
          <Phrase>{'Arrakis Control Bot release history'}</Phrase>
        </h2>
      )}
      <SinceVisit project={isBot ? 'bot' : 'dashboard'} versions={all.map((release) => release.version)} />
      <ReleaseNotes releases={showAll ? all : all.slice(0, RECENT)} />
      {!showAll && all.length > RECENT && (
        <Link
          href={
            isBot
              ? '/changelog?project=bot&show=all'
              : params.project === 'dashboard'
                ? '/changelog?project=dashboard&show=all'
                : '/changelog?show=all'
          }
          className="btn btn-ghost mt-8"
        >
          <Phrase>{'Show all'}</Phrase> {all.length} <Phrase>{'releases'}</Phrase>
        </Link>
      )}
    </div>
  );
}
