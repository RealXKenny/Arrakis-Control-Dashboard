import { Card } from '../../../components/ui/card';
import { Phrase } from '../../../lib/i18n/context';
import { readExplorers } from '../server/load';

/** Characters ranked by map areas discovered (#187). */
export async function Explorers() {
  const explorers = await readExplorers();
  return (
    <Card as="section" className="ui-card p-4 text-sm text-sand-300">
      <h2 className="mb-2 font-semibold text-sand-50">
        <Phrase>{'Areas discovered'}</Phrase>
      </h2>
      {!explorers ? (
        <p>
          <Phrase>{'This needs the game database, which is not available right now.'}</Phrase>
        </p>
      ) : !explorers.length ? (
        <p>
          <Phrase>{'No discoveries recorded yet.'}</Phrase>
        </p>
      ) : (
        <ol className="grid gap-1">
          {explorers.map((entry) => (
            <li key={`${entry.rank}:${entry.name}`} className="flex justify-between gap-4">
              <span>
                {entry.rank}. {entry.name}
              </span>
              <strong className="text-sand-50">{entry.areas}</strong>
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}
