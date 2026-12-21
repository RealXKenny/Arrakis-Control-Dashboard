import { Phrase } from '../../../lib/i18n/context';
import type { Metadata } from 'next';
import { groupVehicles } from '../../../features/vehicles/normalize';
import { loadVehicles } from '../../../features/vehicles/server/load';
import { requireSession } from '../../../features/auth/server/session';
import { requestLocale } from '../../../features/language/server/locale';
import { Notice, PageHeader } from '../../../components/ui/page-header';
import { RetryNotice } from '../../../components/ui/retry-notice';
import { AccessBar } from '../../../features/vehicles/components/access-bar';
import { VehicleCard } from '../../../features/vehicles/components/vehicle-card';
import { FleetTools } from '../../../features/vehicles/components/fleet-tools';
import { LiveRefresh } from '../../../components/layout/live-refresh';

export const metadata: Metadata = { title: 'Vehicles' };

/** Below this share of a full tank, a vehicle counts as low on fuel in the header summary. */
const LOW_FUEL_PERCENT = 25;

export default async function VehiclesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await requireSession();
  const locale = await requestLocale(session.user.id);
  const { view: requested } = await searchParams;
  const result = await loadVehicles(session);

  if (result.status !== 'ok') {
    return (
      <>
        <LiveRefresh />
        <PageHeader eyebrow="Fleet" title="Vehicles" />
        {result.status === 'unlinked' && (
          <Notice title="Link your character">
            <Phrase>
              {'Link your Dune character through the Discord bot to see the vehicles you own or can access.'}
            </Phrase>
          </Notice>
        )}
        {result.status === 'limited' && (
          <Notice tone="warn" title="Slow down, traveller">
            <Phrase>{'Too many reads from your connection. Try again in'}</Phrase> {result.retryAfter} seconds.
          </Notice>
        )}
        {result.status === 'unavailable' && <RetryNotice title="Fleet unavailable" message={result.message} />}
      </>
    );
  }

  const groups = groupVehicles(result.vehicles, Array.isArray(requested) ? requested[0] : requested);
  const visible = groups.view === 'owned' ? groups.owned : groups.shared;
  // Header summary from the readings already on the cards: no extra Console reads.
  const conditions = result.vehicles.flatMap((vehicle) => (vehicle.condition === null ? [] : [vehicle.condition]));
  const averageCondition = conditions.length
    ? Math.round(conditions.reduce((sum, value) => sum + value, 0) / conditions.length)
    : null;
  const lowFuel = result.vehicles.filter(
    (vehicle) => vehicle.fuel?.percent != null && vehicle.fuel.percent < LOW_FUEL_PERCENT,
  ).length;

  return (
    <>
      <LiveRefresh />
      <PageHeader eyebrow="Fleet" title="Vehicles">
        <dl className="vehicle-summary">
          <div>
            <dt>
              <Phrase>{'Vehicles'}</Phrase>
            </dt>
            <dd>{result.vehicles.length}</dd>
          </div>
          {averageCondition !== null && (
            <div>
              <dt>
                <Phrase>{'Average condition'}</Phrase>
              </dt>
              <dd>{averageCondition}%</dd>
            </div>
          )}
          {lowFuel > 0 && (
            <div data-tone="warn">
              <dt>
                <Phrase>{'Low on fuel'}</Phrase>
              </dt>
              <dd>{lowFuel}</dd>
            </div>
          )}
        </dl>
      </PageHeader>
      {result.stale && <RetryNotice savedAt={result.stale.savedAt} message={result.stale.message} />}

      {visible.length === 0 ? (
        <Notice title="No vehicles">
          <Phrase>{'You do not own or have access to any vehicles yet.'}</Phrase>
        </Notice>
      ) : (
        <>
          {groups.showAccessBar && (
            <AccessBar view={groups.view} owned={groups.owned.length} shared={groups.shared.length} />
          )}
          {/* Cards wrap and the last row stretches to the edge, so an odd fleet never leaves an empty slot. */}
          <ul className="flex flex-wrap gap-5">
            {visible.map((vehicle) => (
              <li key={vehicle.id} className="min-w-0 flex-[1_1_19rem]">
                <VehicleCard vehicle={vehicle} locale={locale} />
              </li>
            ))}
          </ul>
        </>
      )}
      <FleetTools />
    </>
  );
}
