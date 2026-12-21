import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Phrase } from '../../../lib/i18n/context';
import { PlayerCard } from '../../../features/player-card/components/player-card';
import { cardSummary } from '../../../features/player-card/model';
import { loadPublicCard } from '../../../features/player-card/server/public';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const card = await loadPublicCard((await params).slug);
  if (!card) return { title: 'Player card', robots: { index: false, follow: false } };
  const title = `${card.view.character} · Player card`;
  const description = cardSummary(card.view);
  const image = `/card/${card.slug}/opengraph-image`;
  return {
    title,
    description,
    // Shared links are for people the owner gives them to; search engines leave them alone.
    robots: { index: false, follow: false },
    openGraph: {
      type: 'profile',
      siteName: 'Arrakis Control',
      title: card.view.character,
      description,
      images: [{ url: image, width: 1200, height: 630, alt: `${card.view.character} player card` }],
    },
    twitter: { card: 'summary_large_image', title: card.view.character, description, images: [image] },
  };
}

export default async function PlayerCardPage({ params }: Props) {
  const card = await loadPublicCard((await params).slug);
  if (!card) notFound();
  return (
    <div className="mx-auto grid w-full max-w-2xl gap-6 px-4 py-10 sm:px-6 sm:py-14">
      <PlayerCard view={card.view} />
      <p className="text-center text-sm text-sand-400">
        <Phrase>{'Shared by its player from'}</Phrase>{' '}
        <Link href="/" className="text-spice-300 underline-offset-4 hover:underline">
          Arrakis Control
        </Link>
      </p>
    </div>
  );
}
