'use client';
import Link from 'next/link';
import { Phrase, usePhrase } from '../../lib/i18n/context';
import { Button } from './button';
import { buttonClass } from './control-styles';
import { inputClass } from './form-controls';
import { LEADERBOARD_QUERY_MAX } from './leaderboard-query';
import { useFormat } from '../../lib/i18n/use-format';

/**
 * "Find a player" for the community leaderboards: a plain GET form, so it works before scripts load and the result is
 * a shareable link. Ranks stay the real ranks; only the rows shown are filtered.
 */
export function LeaderboardSearch({ path, query, matches }: { path: string; query: string; matches: number }) {
  const fmt = useFormat();
  const trPhrase = usePhrase();
  return (
    <form
      method="get"
      action={path}
      role="search"
      aria-label={trPhrase('Find a player')}
      className="mb-4 flex flex-wrap items-center gap-2"
    >
      <label className="sr-only" htmlFor={`${path.slice(1)}-search`}>
        <Phrase>{'Character name'}</Phrase>
      </label>
      <input
        id={`${path.slice(1)}-search`}
        type="search"
        name="q"
        defaultValue={query}
        maxLength={LEADERBOARD_QUERY_MAX}
        placeholder={trPhrase('Find a player')}
        className={`${inputClass} max-w-xs`}
      />
      <Button type="submit" className={buttonClass({ variant: 'secondary' })}>
        <Phrase>{'Search'}</Phrase>
      </Button>
      {query && (
        <>
          <Link href={path} className={buttonClass({ variant: 'ghost' })}>
            <Phrase>{'Clear'}</Phrase>
          </Link>
          <span className="text-xs text-sand-400" aria-live="polite">
            {fmt.integer(matches)} <Phrase>{matches === 1 ? 'match' : 'matches'}</Phrase>
          </span>
        </>
      )}
    </form>
  );
}
