import { Phrase } from '../../../lib/i18n/context';
import { formatNumberFor } from '../../../lib/format';
import { LocalTime } from '../../../components/ui/local-time';
import { factionShares, FACTION_TONES, type FactionSplit } from '../model';
import { formatters } from '../../../lib/i18n/formatters';
import type { Locale } from '../../../lib/i18n/locales';

const SIDES = [
  { side: 'atreides', name: 'Atreides', align: 'text-left', justify: 'justify-start' },
  { side: 'unaligned', name: 'Neutral', align: 'text-center', justify: 'justify-center' },
  { side: 'harkonnen', name: 'Harkonnen', align: 'text-right', justify: 'justify-end' },
] as const;

/**
 * One bar for the whole server: Atreides on the left, neutral characters in the middle, Harkonnen on the right,
 * with the counts underneath. The House colours are muted to sit with the portal's sand and spice palette.
 */
export function FactionBar({
  split,
  countedAt,
  locale = 'en',
}: {
  split: FactionSplit | null | undefined;
  countedAt?: string | null;
  /** The reader's dashboard language, for number formats (#178). */
  locale?: Locale;
}) {
  const fmt = formatters(locale);
  if (!split) {
    return (
      <p className="text-sm leading-relaxed text-sand-500" data-faction-bar="pending">
        <Phrase>{'Counting characters. The first count takes a few minutes.'}</Phrase>
      </p>
    );
  }
  const shares = factionShares(split);
  const total = split.atreides + split.harkonnen + split.unaligned;
  return (
    <figure data-faction-bar className="m-0">
      <div
        role="img"
        aria-label={`Atreides ${split.atreides}, Neutral ${split.unaligned}, Harkonnen ${split.harkonnen}`}
        className="flex h-2 w-full gap-0.5 overflow-hidden rounded-full bg-obsidian-800"
      >
        {total > 0 &&
          SIDES.map(({ side }) =>
            split[side] > 0 ? (
              <span
                key={side}
                data-side={side}
                className="h-full first:rounded-l-full last:rounded-r-full"
                style={{ width: `${shares[side]}%`, minWidth: '0.375rem', backgroundColor: FACTION_TONES[side].bar }}
              />
            ) : null,
          )}
      </div>
      <figcaption className="mt-4 grid grid-cols-3 gap-2">
        {SIDES.map(({ side, name, align, justify }) => (
          <span key={side} className={`${align} flex min-w-0 flex-col gap-1.5`}>
            {/* Count and share on one line, so each column reads "12 25%" over its name instead of three stacked rows. */}
            <span className={`flex items-baseline gap-1.5 ${justify}`} data-faction-figure>
              <strong
                className="figure text-xl font-extrabold leading-none"
                style={{ color: FACTION_TONES[side].text }}
              >
                {formatNumberFor(fmt.locale, split[side], 0)}
              </strong>
              <span className="font-mono text-xs text-sand-400">{shares[side]}%</span>
            </span>
            <span className="truncate font-mono text-[0.6875rem] uppercase tracking-widest text-sand-400">
              <Phrase>{name}</Phrase>
            </span>
          </span>
        ))}
      </figcaption>
      <p className="mt-4 text-xs leading-relaxed text-sand-500">
        {formatNumberFor(fmt.locale, total, 0)} <Phrase>{'characters, counted by faction reputation'}</Phrase>
        {countedAt ? (
          <>
            {' · '}
            <LocalTime value={countedAt} variant="time" />
          </>
        ) : null}
      </p>
    </figure>
  );
}
