import { Phrase } from '../../../lib/i18n/context';
import { Card } from '../../../components/ui/card';
import Image from 'next/image';
import Link from 'next/link';
import { taskDraftHref } from '../../tasks/model';
import { formatCountFor } from '../../../lib/format';
import type { Vehicle, VehicleStorage } from '../normalize';
import { Meter } from '../../../components/ui/meter';
import { LocalTime } from '../../../components/ui/local-time';
import type { Locale } from '../../../lib/i18n/locales';

function storageText({ used, max, unit }: VehicleStorage, locale: Locale): string {
  if (used !== null && max !== null) return `${formatCountFor(locale, used)} / ${formatCountFor(locale, max)} ${unit}`;
  if (max !== null) return `${formatCountFor(locale, max)} ${unit}`;
  if (used !== null) return `${formatCountFor(locale, used)} ${unit} used`;
  return 'Not reported';
}

function storagePercent({ used, max }: VehicleStorage): number | null {
  return used !== null && max !== null && max > 0 ? (used / max) * 100 : null;
}

/** The tank as a share first, with the Console's raw amount beside it when both are reported. */
function fuelText(fuel: NonNullable<Vehicle['fuel']>, locale: Locale): string {
  const percent = fuel.percent === null ? null : `${Math.round(fuel.percent)}%`;
  const amount = fuel.current === null ? null : formatCountFor(locale, fuel.current, 1);
  if (percent && amount) return `${percent} · ${amount}`;
  return percent ?? amount ?? 'No data';
}

/** `locale` is the reader's dashboard language, for number formats (#178). */
export function VehicleCard({ vehicle, locale = 'en' }: { vehicle: Vehicle; locale?: Locale }) {
  const owned = vehicle.access === 'owned';
  return (
    <Card
      id={`vehicle-${vehicle.id}`}
      className={`panel flex h-full flex-col gap-5 p-5 ${owned ? 'border-spice-500/30' : ''}`}
    >
      <header className="flex min-h-[3.75rem] items-start justify-between gap-3 border-b border-sand-200/10 pb-4">
        <div className="min-w-0">
          <h3 className="truncate text-sm tracking-wide" title={vehicle.name}>
            {vehicle.name}
          </h3>
          {/* A vehicle still on its default name would just repeat it. */}
          {vehicle.type.trim().toLowerCase() !== vehicle.name.trim().toLowerCase() && (
            <p className="mt-1 truncate font-mono text-[0.6875rem] uppercase tracking-widest text-sand-500">
              {vehicle.type}
            </p>
          )}
        </div>
        <span
          className={`shrink-0 rounded-xl border px-2 py-1 font-mono text-[0.625rem] font-semibold uppercase tracking-widest ${
            owned ? 'border-spice-500/50 text-spice-300' : 'border-sand-200/20 text-sand-400'
          }`}
        >
          {owned ? <Phrase>{'Owned'}</Phrase> : <Phrase>{'Shared'}</Phrase>}
        </span>
      </header>

      {vehicle.image && (
        <div className="vehicle-stage" data-vehicle-stage>
          <Image src={vehicle.image} alt={`${vehicle.type} vehicle`} width={320} height={176} unoptimized />
        </div>
      )}

      {vehicle.stored && (
        <p
          data-vehicle-stored={vehicle.stored}
          className="rounded-xl border border-sand-200/20 bg-obsidian-950/60 px-3 py-2 text-xs text-sand-300"
        >
          <strong className="font-mono text-[0.6875rem] uppercase tracking-widest text-spice-300">
            {vehicle.stored === 'backup' ? (
              <Phrase>{'Vehicle Backup'}</Phrase>
            ) : (
              <Phrase>{'Stored for Recovery'}</Phrase>
            )}
          </strong>
          {vehicle.storedAt && (
            <>
              {' · '}
              <Phrase>{'Stored'}</Phrase> <LocalTime value={vehicle.storedAt} />
            </>
          )}
        </p>
      )}

      <div className="grid grid-cols-2 gap-5">
        <Meter
          label="Condition"
          percent={vehicle.condition}
          value={vehicle.condition === null ? 'No data' : `${Math.round(vehicle.condition)}%`}
        />
        {/* Containers carry cargo, never fuel: `fuel` is null for them by construction. */}
        {vehicle.storage ? (
          <Meter label="Cargo" percent={storagePercent(vehicle.storage)} value={storageText(vehicle.storage, locale)} />
        ) : vehicle.fuel ? (
          <Meter label="Fuel" percent={vehicle.fuel.percent} value={fuelText(vehicle.fuel, locale)} />
        ) : null}
      </div>
      <footer className="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-sand-200/10 pt-3">
        <p className="min-w-0 truncate font-mono text-[0.6875rem] uppercase tracking-widest text-sand-500">
          <Phrase>{'Owner'}</Phrase> <span className="ml-2 text-sand-200">{vehicle.owner}</span>
        </p>
        {taskDraftHref({
          type: 'vehicle',
          ref: vehicle.id,
          label: vehicle.name.slice(0, 160),
          view: vehicle.access,
        }) && (
          <Link
            className="inline-flex min-h-11 min-w-0 items-center text-sm text-spice-300 underline underline-offset-4 hover:text-spice-200"
            href={taskDraftHref({
              type: 'vehicle',
              ref: vehicle.id,
              label: vehicle.name.slice(0, 160),
              view: vehicle.access,
            })!}
          >
            <span className="truncate">
              <Phrase>{'Plan a task for'}</Phrase> {vehicle.name}
            </span>
          </Link>
        )}
      </footer>
    </Card>
  );
}
