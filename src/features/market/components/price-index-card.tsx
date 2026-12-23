import { Card } from '../../../components/ui/card';
import { Phrase } from '../../../lib/i18n/context';
import { marketPriceIndex } from '../server/price-index';

const WIDTH = 240;
const HEIGHT = 48;

/** The Solari price index over the recorded days (#189). Stays out of the way until there are two days to compare. */
export async function PriceIndexCard() {
  const points = await marketPriceIndex();
  const first = points[0];
  const last = points[points.length - 1];
  if (!first || !last || points.length < 2) return null;
  const values = points.map((point) => point.value);
  const low = Math.min(...values);
  const span = Math.max(...values) - low || 1;
  const path = points
    .map((point, index) => {
      const x = (index / (points.length - 1)) * WIDTH;
      const y = HEIGHT - ((point.value - low) / span) * HEIGHT;
      return `${index ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');
  const change = Math.round((last.value - first.value) * 10) / 10;
  return (
    <Card as="section" aria-labelledby="price-index-title" className="ui-card mb-5 p-4">
      <h2 id="price-index-title" className="text-sm font-semibold text-sand-100">
        <Phrase>{'Solari price index'}</Phrase>
      </h2>
      <div className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-2">
        <p className="font-mono text-2xl text-sand-50">
          {last.value}{' '}
          <span className="text-sm text-sand-400">
            {change > 0 ? '+' : ''}
            {change}
          </span>
        </p>
        <svg
          viewBox={`-2 -2 ${WIDTH + 4} ${HEIGHT + 4}`}
          className="h-12 w-60 max-w-full text-spice-300"
          aria-hidden="true"
        >
          <path d={path} fill="none" stroke="currentColor" strokeWidth="2" />
        </svg>
      </div>
      <p className="mt-2 text-xs text-sand-400">
        <Phrase>{'Started at 100 on'}</Phrase> {first.day}.{' '}
        <Phrase>{'It follows the typical change in lowest asking prices of the most listed items.'}</Phrase>
      </p>
    </Card>
  );
}
