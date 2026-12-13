import { Phrase } from '../../../lib/i18n/context';
import type { PublicBankItem } from '../contracts';

/** Grade, wear and augment count of one stored item. */
export function ItemFacts({ item }: { item: PublicBankItem }) {
  return (
    <span className="text-xs text-sand-400">
      <Phrase>{'Grade'}</Phrase> {item.quality}
      {item.durability && (
        <>
          {' · '}
          <Phrase>{'Durability'}</Phrase> {Math.round(item.durability.current)} / {Math.round(item.durability.max)}
        </>
      )}
      {item.augments > 0 && (
        <>
          {' · '}
          {item.augments} <Phrase>{'augments'}</Phrase>
        </>
      )}
    </span>
  );
}
