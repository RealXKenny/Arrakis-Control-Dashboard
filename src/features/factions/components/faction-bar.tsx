import { Phrase } from '../../../lib/i18n/context';
import { formatNumber } from '../../../lib/format';
import { factionShares, type FactionSplit } from '../model';

const SIDES = [
  { side: 'atreides', name: 'Atreides', bar: 'bg-emerald-500', text: 'text-emerald-400' },
  { side: 'unaligned', name: 'Neutral', bar: 'bg-sand-50', text: 'text-sand-100' },
  { side: 'harkonnen', name: 'Harkonnen', bar: 'bg-red-600', text: 'text-red-400' },
] as const;

/**
 * One bar for the whole server: Atreides (green) on the left, neutral characters (white) in the middle, Harkonnen
 * (red) on the right, with the counts underneath.
 */
export function FactionBar({ split }: { split: FactionSplit | null | undefined }) {
  if (!split) {
    return (
      <p className="text-sm text-sand-500" data-faction-bar="pending">
        <Phrase>{'Faction allegiance is not available yet.'}</Phrase>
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
        className="flex h-3 w-full overflow-hidden rounded-full bg-obsidian-800"
      >
        {total > 0 &&
          SIDES.map(({ side, bar }) =>
            split[side] > 0 ? (
              <span
                key={side}
                data-side={side}
                className={`${bar} h-full`}
                style={{ width: `${shares[side]}%`, minWidth: '0.25rem' }}
              />
            ) : null,
          )}
      </div>
      <figcaption className="mt-3 grid grid-cols-3 gap-2 text-xs">
        {SIDES.map(({ side, name, text }, index) => (
          <span
            key={side}
            className={`${text} ${index === 0 ? 'text-left' : index === 1 ? 'text-center' : 'text-right'} flex flex-col`}
          >
            <strong className="text-lg font-extrabold">{formatNumber(split[side], 0)}</strong>
            <span className="font-bold uppercase tracking-[0.14em]">
              <Phrase>{name}</Phrase> · {shares[side]}%
            </span>
          </span>
        ))}
      </figcaption>
    </figure>
  );
}
