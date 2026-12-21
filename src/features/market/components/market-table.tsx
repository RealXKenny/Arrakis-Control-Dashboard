import { Phrase } from '../../../lib/i18n/context';
import Image from 'next/image';
import Link from 'next/link';
import { formatDecimalFor } from '../../../lib/format';
import type { MarketItem, MarketTrend } from '../normalize';
import { plannerHref } from '../planner';
import { compareHref } from '../compare';
import { serverFormat } from '../../../lib/i18n/server-format';

const SPARK_WIDTH = 96;
const SPARK_HEIGHT = 28;

function sparkPath(points: number[]): string {
  const min = Math.min(...points);
  const max = Math.max(...points);
  const span = max - min || 1;
  return points
    .map((value, index) => {
      const x = points.length === 1 ? SPARK_WIDTH : (index / (points.length - 1)) * SPARK_WIDTH;
      const y = SPARK_HEIGHT - 3 - ((value - min) / span) * (SPARK_HEIGHT - 6);
      return `${index === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');
}

function changeLabel(change: number): string {
  const percent = change * 100;
  const rounded = Math.abs(percent) >= 10 ? Math.round(percent) : Math.round(percent * 10) / 10;
  return `${rounded > 0 ? '+' : ''}${rounded}%`;
}

/** Lowest-ask sparkline for the last week, coloured by direction (cheaper is good news for buyers). */
function Trend({ trend }: { trend: MarketTrend | null | undefined }) {
  if (!trend) {
    return (
      <span className="text-xs text-sand-500">
        <Phrase>{'Not enough readings yet'}</Phrase>
      </span>
    );
  }
  const direction = trend.change === null || Math.abs(trend.change) < 0.005 ? 'flat' : trend.change > 0 ? 'up' : 'down';
  return (
    <span className="market-trend" data-direction={direction}>
      <svg
        width={SPARK_WIDTH}
        height={SPARK_HEIGHT}
        viewBox={`0 0 ${SPARK_WIDTH} ${SPARK_HEIGHT}`}
        aria-hidden="true"
        className="shrink-0 overflow-visible"
      >
        <path d={sparkPath(trend.points)} fill="none" strokeWidth="1.75" strokeLinejoin="round" strokeLinecap="round" />
      </svg>
      <span className="market-trend-change">
        {trend.change === null ? '—' : direction === 'flat' ? '±0%' : changeLabel(trend.change)}
      </span>
    </span>
  );
}

/** The Market as a table: picture, item, lowest ask, last week's price trend, stock and orders. */
export async function MarketTable({ items }: { items: MarketItem[] }) {
  const fmt = await serverFormat();
  return (
    <div className="market-table-wrap">
      <table className="market-table" aria-label="Market listings">
        <thead>
          <tr>
            <th scope="col">
              <Phrase>{'Item'}</Phrase>
            </th>
            <th scope="col" className="text-right">
              <Phrase>{'Lowest ask'}</Phrase>
            </th>
            <th scope="col" className="max-sm:hidden">
              <Phrase>{'7-day trend'}</Phrase>
            </th>
            <th scope="col" className="text-right max-sm:hidden">
              <Phrase>{'Units'}</Phrase>
            </th>
            <th scope="col" className="text-right max-sm:hidden">
              <Phrase>{'Orders'}</Phrase>
            </th>
            <th scope="col">
              <span className="sr-only">
                <Phrase>{'Actions'}</Phrase>
              </span>
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, index) => (
            <tr key={`${item.templateId}:${item.grade ?? 'x'}:${index}`}>
              <th scope="row">
                <span className="market-item">
                  <span className="market-item-picture">
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt=""
                        width={40}
                        height={40}
                        unoptimized
                        className="size-10 object-contain"
                      />
                    ) : (
                      <span aria-hidden="true" className="font-mono text-[0.625rem] text-sand-600">
                        N/A
                      </span>
                    )}
                  </span>
                  <span className="min-w-0">
                    <span className="market-item-name" title={item.name}>
                      {item.name}
                    </span>
                    <span className="market-item-meta">
                      {item.grade !== null && <span className="market-grade">G{item.grade}</span>}
                      <span className="sm:hidden">
                        {formatDecimalFor(fmt.locale, item.units)} <Phrase>{'units'}</Phrase> ·{' '}
                        {formatDecimalFor(fmt.locale, item.listings)} <Phrase>{'orders'}</Phrase>
                      </span>
                    </span>
                  </span>
                </span>
              </th>
              <td className="text-right font-mono font-semibold text-spice-300">
                {formatDecimalFor(fmt.locale, item.lowestPrice)}
                {item.trend && (
                  <span className="mt-1 block sm:hidden">
                    <Trend trend={item.trend} />
                  </span>
                )}
              </td>
              <td className="max-sm:hidden">
                <Trend trend={item.trend} />
              </td>
              <td className="text-right font-mono text-sand-300 max-sm:hidden">
                {formatDecimalFor(fmt.locale, item.units)}
              </td>
              <td className="text-right font-mono text-sand-300 max-sm:hidden">
                {formatDecimalFor(fmt.locale, item.listings)}
              </td>
              <td className="text-right">
                {item.templateId && (
                  <Link
                    href={plannerHref({ templateId: item.templateId, name: item.name, grade: item.grade })}
                    prefetch={false}
                    aria-label={`Plan ${item.name}: watch, alert or add to basket`}
                    className="btn btn-ghost market-plan"
                  >
                    <Phrase>{'Plan'}</Phrase>
                  </Link>
                )}
                {item.templateId && (
                  <Link
                    href={compareHref([{ templateId: item.templateId, grade: item.grade }])}
                    prefetch={false}
                    aria-label={`Compare ${item.name} with other items`}
                    className="btn btn-ghost market-plan"
                  >
                    <Phrase>{'Compare'}</Phrase>
                  </Link>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
