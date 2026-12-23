import { Card } from '../../../components/ui/card';
import { Phrase } from '../../../lib/i18n/context';
import { marketMostWanted } from '../server/most-wanted';

/** The items the most members watch for a price (#296). Hidden until enough members watch the same item. */
export async function MostWantedCard() {
  const items = await marketMostWanted();
  if (items.length === 0) return null;
  return (
    <Card as="section" aria-labelledby="most-wanted-title" className="ui-card mb-5 p-4">
      <h2 id="most-wanted-title" className="text-sm font-semibold text-sand-100">
        <Phrase>{'Most wanted items'}</Phrase>
      </h2>
      <p className="mt-1 text-xs text-sand-400">
        <Phrase>{'By the number of members watching their price.'}</Phrase>
      </p>
      <ol className="mt-3 flex flex-wrap gap-2">
        {items.map((item) => (
          <li key={item.templateId} className="rounded-full border border-sand-200/10 px-3 py-1 text-sm text-sand-100">
            {item.name} <span className="font-mono text-sand-400">{item.members}</span>
          </li>
        ))}
      </ol>
    </Card>
  );
}
