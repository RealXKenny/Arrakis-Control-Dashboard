import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SharedStory } from '../../../features/unwrapped/components/unwrapped-story';
import { readShare } from '../../../features/unwrapped/server/share';
import { Phrase } from '../../../lib/i18n/context';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const share = await readShare((await params).slug);
  const title = share ? `${share.recap.character ?? 'A player'} · Unwrapped ${share.recap.year}` : 'Unwrapped';
  // Shared links are for people the owner gives them to; search engines leave them alone.
  return {
    title,
    robots: { index: false, follow: false },
    openGraph: { siteName: 'Arrakis Control', title },
    twitter: { card: 'summary', title },
  };
}

export default async function SharedUnwrappedPage({ params }: Props) {
  const share = await readShare((await params).slug);
  if (!share) notFound();
  return (
    <div className="mx-auto grid w-full max-w-2xl gap-6 px-4 py-10 sm:px-6">
      <h1 className="text-center text-2xl">
        {share.recap.character} · Unwrapped {share.recap.year}
      </h1>
      <SharedStory recap={share.recap} />
      <p className="text-center text-sm text-sand-400">
        <Phrase>{'Shared by its player from'}</Phrase>{' '}
        <Link href="/" className="text-spice-300 underline-offset-4 hover:underline">
          Arrakis Control
        </Link>
      </p>
    </div>
  );
}
