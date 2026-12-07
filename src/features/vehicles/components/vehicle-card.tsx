import { Phrase } from '../../../lib/i18n/context';
import { Card } from '../../../components/ui/card';
import Image from 'next/image';
import Link from 'next/link';
import { taskDraftHref } from '../../tasks/model';
import { formatCount } from '../../../lib/format';
import type { Vehicle, VehicleStorage } from '../normalize';
import { Meter } from '../../../components/ui/meter';
import { LocalTime } from '../../../components/ui/local-time';

function storageText({ used, max, unit }: VehicleStorage): string {
  if (used !== null && max !== null) return `${formatCount(used)} / ${formatCount(max)} ${unit}`;
  if (max !== null) return `${formatCount(max)} ${unit}`;
  if (used !== null) return `${formatCount(used)} ${unit} used`;
  return 'Not reported';
}

function storagePercent({ used, max }: VehicleStorage): number | null {
  return used !== null && max !== null && max > 0 ? (used / max) * 100 : null;
}

function fuelText(fuel: NonNullable<Vehicle['fuel']>): string {
  if (fuel.current !== null) return formatCount(fuel.current, 2);
  return fuel.percent === null ? 'No data' : `${Math.round(fuel.percent)}%`;
}

export function VehicleCard({ vehicle }: { vehicle: Vehicle }) {
  const owned = vehicle.access === 'owned';
  return (
    <Card
      id={`vehicle-${vehicle.id}`}
      className={`panel flex flex-col gap-5 p-5 ${owned ? 'border-spice-500/30' : ''}`}
    >
      <header className="flex items-start justify-between gap-3 border-b border-sand-200/10 pb-4">
        <div className="min-w-0">
          <h3 className="truncate text-sm tracking-wide" title={vehicle.name}>
            {vehicle.name}
          </h3>
          <p className="mt-1 truncate font-mono text-[0.6875rem] uppercase tracking-widest text-sand-500">
            {vehicle.type}
          </p>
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
        <div className="flex h-32 items-center justify-center bg-obsidian-950/60 p-3">
          <Image
            src={vehicle.image}
            alt={`${vehicle.type} vehicle`}
            width={240}
            height={128}
            unoptimized
            className="h-full w-full object-contain"
          />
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

      <p className="font-mono text-[0.6875rem] uppercase tracking-widest text-sand-500">
        <Phrase>{'Owner'}</Phrase> <span className="ml-2 text-sand-200">{vehicle.owner}</span>
      </p>

      <div className="grid grid-cols-2 gap-5">
        <Meter
          label="Condition"
          percent={vehicle.condition}
          value={vehicle.condition === null ? 'No data' : `${Math.round(vehicle.condition)}%`}
        />
        {/* Containers carry cargo, never fuel: `fuel` is null for them by construction. */}
        {vehicle.storage ? (
          <Meter label="Cargo" percent={storagePercent(vehicle.storage)} value={storageText(vehicle.storage)} />
        ) : vehicle.fuel ? (
          <Meter label="Fuel" percent={vehicle.fuel.percent} value={fuelText(vehicle.fuel)} />
        ) : null}
      </div>
      {taskDraftHref({ type: 'vehicle', ref: vehicle.id, label: vehicle.name.slice(0, 160), view: vehicle.access }) && (
        <Link
          className="inline-flex min-h-11 items-center text-sm text-spice-300 underline"
          href={taskDraftHref({
            type: 'vehicle',
            ref: vehicle.id,
            label: vehicle.name.slice(0, 160),
            view: vehicle.access,
          })!}
        >
          <Phrase>{'Plan a task for'}</Phrase> {vehicle.name}
        </Link>
      )}
    </Card>
  );
}
