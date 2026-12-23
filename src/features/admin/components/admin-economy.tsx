'use client';
import { Card } from '../../../components/ui/card';
import { LocalTime } from '../../../components/ui/local-time';
import { Phrase } from '../../../lib/i18n/context';
import { useFormat, type Formatters } from '../../../lib/i18n/use-format';
import { ECONOMY_FLOWS, type EconomyFlowGroup, type EconomyView } from '../../economy/model';

/** A signed amount: the locale's whole number with an explicit + or − sign (zero has none). */
function signed(fmt: Formatters, value: string): string {
  if (value === '0') return fmt.integer(value);
  return value.startsWith('-') ? `−${fmt.integer(value.slice(1))}` : `+${fmt.integer(value)}`;
}

const GROUP_TITLES: Record<EconomyFlowGroup, string> = {
  source: 'Sources: Solari added',
  sink: 'Sinks: Solari removed',
  movement: 'Movements: Solari changing place',
};

/**
 * The administrators' economy overview (#148): Solari in circulation, the last 30 days' sources and sinks by kind, and
 * the daily totals. Rendered from the server's reading; the page refreshes through `LiveRefresh`.
 */
export function AdminEconomy({ view }: { view: EconomyView | null }) {
  const fmt = useFormat();
  if (!view)
    return (
      <Card as="section" className="panel p-4" role="alert">
        <p className="text-sm text-status-warn">
          <Phrase>{'The economy figures could not be read. Try again in a moment.'}</Phrase>
        </p>
      </Card>
    );
  const days = [...view.days].reverse();
  return (
    <div className="grid grid-cols-1 gap-3">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Card as="section" className="panel p-4" aria-labelledby="economy-circulation">
          <h2 id="economy-circulation" className="text-sm text-sand-400">
            <Phrase>{'In circulation (in game)'}</Phrase>
          </h2>
          {view.circulation ? (
            <>
              <p className="mt-1 text-2xl font-semibold text-sand-50">{fmt.integer(view.circulation.solari)}</p>
              <p className="mt-1 text-xs text-sand-400">
                <Phrase>{'Characters counted'}</Phrase>: {fmt.integer(view.circulation.players)} ·{' '}
                <LocalTime value={view.circulation.at} />
              </p>
            </>
          ) : (
            <p className="mt-1 text-sm text-sand-400">
              <Phrase>{'No Solaris leaderboard reading recorded yet.'}</Phrase>
            </p>
          )}
        </Card>
        <Card as="section" className="panel p-4" aria-labelledby="economy-created">
          <h2 id="economy-created" className="text-sm text-sand-400">
            <Phrase>{'Added in the last 30 days'}</Phrase>
          </h2>
          <p className="mt-1 text-2xl font-semibold text-sand-50">{fmt.integer(view.created)}</p>
        </Card>
        <Card as="section" className="panel p-4" aria-labelledby="economy-removed">
          <h2 id="economy-removed" className="text-sm text-sand-400">
            <Phrase>{'Removed in the last 30 days'}</Phrase>
          </h2>
          <p className="mt-1 text-2xl font-semibold text-sand-50">{fmt.integer(view.removed)}</p>
        </Card>
        <Card as="section" className="panel p-4" aria-labelledby="economy-net">
          <h2 id="economy-net" className="text-sm text-sand-400">
            <Phrase>{'Net change'}</Phrase>
          </h2>
          <p className="mt-1 text-2xl font-semibold text-sand-50">{signed(fmt, view.net)}</p>
        </Card>
      </div>

      <Card as="section" className="panel overflow-x-auto p-4" aria-labelledby="economy-flows">
        <h2 id="economy-flows" className="mb-3 text-lg">
          <Phrase>{'Last 30 days by kind'}</Phrase>
        </h2>
        <table className="w-full min-w-[28rem] text-left text-sm">
          <thead className="text-xs text-sand-400">
            <tr>
              <th className="py-1 pr-3 font-normal">
                <Phrase>{'Kind'}</Phrase>
              </th>
              <th className="py-1 pr-3 text-right font-normal">
                <Phrase>{'Count'}</Phrase>
              </th>
              <th className="py-1 text-right font-normal">
                <Phrase>{'Solari'}</Phrase>
              </th>
            </tr>
          </thead>
          {(['source', 'sink', 'movement'] as const).map((group) => (
            <tbody key={group}>
              <tr className="border-t border-sand-200/10">
                <th colSpan={3} scope="colgroup" className="pt-3 pb-1 text-xs font-semibold text-sand-300">
                  <Phrase>{GROUP_TITLES[group]}</Phrase>
                </th>
              </tr>
              {ECONOMY_FLOWS.filter((flow) => flow.group === group).map((flow) => (
                <tr key={flow.id} className="border-t border-sand-200/10">
                  <th scope="row" className="py-1 pr-3 font-normal">
                    <Phrase>{flow.label}</Phrase>
                  </th>
                  <td className="py-1 pr-3 text-right">{fmt.integer(view.totals[flow.id].count)}</td>
                  <td className="py-1 text-right">{fmt.integer(view.totals[flow.id].solari)}</td>
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </Card>

      <Card as="section" className="panel overflow-x-auto p-4" aria-labelledby="economy-days">
        <h2 id="economy-days" className="mb-3 text-lg">
          <Phrase>{'Daily totals (ET)'}</Phrase>
        </h2>
        <table className="w-full min-w-[40rem] text-left text-sm">
          <thead className="text-xs text-sand-400">
            <tr>
              <th className="py-1 pr-3 font-normal">
                <Phrase>{'Day'}</Phrase>
              </th>
              <th className="py-1 pr-3 text-right font-normal">
                <Phrase>{'Added'}</Phrase>
              </th>
              <th className="py-1 pr-3 text-right font-normal">
                <Phrase>{'Removed'}</Phrase>
              </th>
              <th className="py-1 pr-3 text-right font-normal">
                <Phrase>{'Net change'}</Phrase>
              </th>
              <th className="py-1 text-right font-normal">
                <Phrase>{'In circulation (in game)'}</Phrase>
              </th>
            </tr>
          </thead>
          <tbody>
            {days.map((day) => (
              <tr key={day.day} className="border-t border-sand-200/10" data-economy-day={day.day}>
                <th scope="row" className="py-1 pr-3 font-mono text-xs font-normal">
                  {day.day}
                </th>
                <td className="py-1 pr-3 text-right">{fmt.integer(day.created)}</td>
                <td className="py-1 pr-3 text-right">{fmt.integer(day.removed)}</td>
                <td className="py-1 pr-3 text-right">{signed(fmt, day.net)}</td>
                <td className="py-1 text-right">{day.circulation ? fmt.integer(day.circulation.solari) : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
