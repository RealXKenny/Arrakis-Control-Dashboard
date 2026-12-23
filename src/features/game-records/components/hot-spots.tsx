import { Card } from '../../../components/ui/card';
import { Phrase } from '../../../lib/i18n/context';
import { readHotSpots } from '../server/load';

const MAP_LABELS: Record<string, string> = {
  HaggaBasin: 'Hagga Basin',
  DeepDesert: 'Deep Desert',
  PolarSink: 'Polar Sink',
};

/** Where player kills happen most (#237), from the game's own event record. */
export async function HotSpots() {
  const spots = await readHotSpots();
  return (
    <Card as="section" className="ui-card p-4 text-sm text-sand-300">
      <h2 className="mb-2 font-semibold text-sand-50">
        <Phrase>{'PvP hot spots'}</Phrase>
      </h2>
      {!spots ? (
        <p>
          <Phrase>{'This needs the game database, which is not available right now.'}</Phrase>
        </p>
      ) : !spots.length ? (
        <p>
          <Phrase>{'No player kills recorded yet.'}</Phrase>
        </p>
      ) : (
        <ol className="grid gap-1">
          {spots.map((spot) => (
            <li key={`${spot.map}:${spot.place}`} className="flex justify-between gap-4">
              <span>
                {spot.place} · {MAP_LABELS[spot.map] ?? spot.map}
              </span>
              <strong className="text-sand-50">{spot.kills}</strong>
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}
