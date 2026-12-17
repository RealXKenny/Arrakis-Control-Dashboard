'use client';
import type { ReactNode } from 'react';
import { usePhrase } from '../../lib/i18n/context';
import { useFormat } from '../../lib/i18n/use-format';

/**
 * Screen-reader support shared by the community leaderboards (#135).
 *
 * A leaderboard table has the rank in its first column and the character or guild name as the row header
 * (`<th scope="row">`). Screen readers announce the row header when the reader moves to another cell in the row, so
 * moving to the score says "Crimson Skies, Score, 87" but not the rank. {@link RankedName} puts a visually hidden
 * "Rank 1," in front of the name inside the row header, so every cell in the row is announced with rank and name
 * together ("Rank 1, Crimson Skies, Score, 87"). Reading the whole row aloud says the rank twice (the rank cell and
 * the row header); that is the accepted cost, because the visible rank column stays a normal data column and the
 * table keeps working for sighted readers and for tools that read the cells.
 *
 * Both components are client components so they can use the reader's language; server-rendered leaderboards (the
 * guild boards) render them like any other client component.
 */

/** The spoken "Rank 3" in the reader's language and number format. */
function useRankText(rank: number): string {
  const trPhrase = usePhrase();
  const fmt = useFormat();
  return `${trPhrase('Rank')} ${fmt.integer(rank)}`;
}

/**
 * The visible rank: a medal for the top three (unless `medals` is false), the number for everyone else. A medal is an
 * image to screen readers, so it is labelled with the rank ("Rank 1") in the reader's language rather than read out as
 * an emoji name.
 */
export function LeaderboardRank({
  rank,
  medals = true,
  className = 'font-mono text-sand-400',
}: {
  rank: number;
  /** Boards that have always shown plain numbers (guild leaderboard, streaks, past weeks) keep them. */
  medals?: boolean;
  className?: string;
}) {
  const spoken = useRankText(rank);
  const fmt = useFormat();
  const medal = !medals ? null : rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : null;
  return medal ? (
    <span role="img" aria-label={spoken}>
      {medal}
    </span>
  ) : (
    <span className={className}>{fmt.integer(rank)}</span>
  );
}

/**
 * The row header's content: a hidden "Rank N," followed by the name. Use it inside `<th scope="row">` of every
 * ranked table so screen readers announce rank and name with each cell. See the module comment.
 */
export function RankedName({ rank, children }: { rank: number; children: ReactNode }) {
  const spoken = useRankText(rank);
  return (
    <>
      <span className="sr-only">{`${spoken}, `}</span>
      {children}
    </>
  );
}
