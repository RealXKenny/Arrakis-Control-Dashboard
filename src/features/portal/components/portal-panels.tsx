import { Phrase } from '../../../lib/i18n/context';
import { Card } from '../../../components/ui/card';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { cardClass } from '../../../components/ui/control-styles';
import { LocalTime } from '../../../components/ui/local-time';
import { formatNumberFor } from '../../../lib/format';
import type { WorldReading } from '../world';
import type { PortalProfile } from '../view-model';
import type { PortalWidgetId } from '../layout';
import { PopulationChart } from './population-chart';
import { LazyActivityHeatmap } from './lazy-activity-heatmap';
import { LandsraadPanel } from './landsraad-panel';
import { LiveCountdown } from './live-countdown';
import { ReadingStatus } from './reading-status';
import { CharacterCard } from './character-card';
import { characterStats } from '../../player/character';
import CoriolisStages from '../../map/components/coriolis-stages';
import { coriolisTimeline, nextRebootWipe } from '../../map/utils/coriolis';
import type { Locale } from '../../../lib/i18n/locales';

function Stat({ label, value, hint, href }: { label: string; value: ReactNode; hint: ReactNode; href: string }) {
  return (
    <Link
      data-portal-panel
      href={href}
      className={cardClass({ surface: 'glass', interactive: true, className: 'flex h-full flex-col gap-2 p-5' })}
    >
      <span className="eyebrow">
        <Phrase>{label}</Phrase>
      </span>
      <strong className="figure text-3xl font-extrabold text-sand-50">{value}</strong>
      <span className="text-sm text-sand-400">{hint}</span>
    </Link>
  );
}

export function portalPanels(
  locale: Locale,
  profile: PortalProfile | null,
  world: WorldReading | null,
  mapName: string,
): Record<PortalWidgetId, ReactNode> {
  const character = profile?.character;
  // Countdowns are measured from the world reading's own timestamp, keeping the render pure.
  const now = world ? Date.parse(world.observedAt) : 0;
  const spice = world?.spice;
  // The Console's cycle boundary is the Deep Desert wipe; without one, the weekly schedule stands in.
  const wipeAt = world ? new Date(coriolisTimeline(world.nextCycleAt, now).wipeAt).toISOString() : null;
  // The Tuesday reboot wipes the Deep Desert a second time each week.
  const rebootAt = world ? new Date(nextRebootWipe(now)).toISOString() : null;
  const headline = spice
    ? spice.count > 0
      ? spice.sectors.length
        ? `Spice blowing at ${spice.sectors[0]}.`
        : `${spice.count} spice fields active.`
      : 'No active spice fields reported.'
    : 'Live spice conditions are not available.';
  const mapHref = mapName === 'Deep Desert' ? '/map/deep-desert' : '/map/hagga-basin';

  return {
    conditions: (
      <Card
        as="section"
        data-portal-panel
        className="panel flex flex-col p-6 sm:p-8 xl:col-span-8"
        aria-labelledby="conditions"
      >
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <p className="eyebrow">
            <Phrase>{'Field conditions ·'}</Phrase> {mapName}
          </p>
          {world && <ReadingStatus observedAt={world.observedAt} />}
        </div>
        <h2 id="conditions" className="mt-4 text-xl sm:text-[1.75rem]">
          {headline}
        </h2>
        {spice?.sectors.length ? (
          <ul className="mt-3 flex flex-wrap gap-2" aria-label="Spice sectors">
            {spice.sectors.slice(0, 8).map((sector) => (
              <li key={sector} className="portal-chip">
                {sector}
              </li>
            ))}
            {spice.sectors.length > 8 && <li className="portal-chip">+{spice.sectors.length - 8}</li>}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-sand-500">
            {/* Only the Deep Desert has sectors; Hagga Basin's fields are never reported by sector. */}
            {spice && spice.count > 0 && mapName === 'Deep Desert' && (
              <>
                <Phrase>{'Sector coordinates were not reported.'}</Phrase>{' '}
              </>
            )}
            <Link href={mapHref} prefetch={false} className="font-semibold text-spice-400 hover:text-spice-300">
              <Phrase>{'Open map'}</Phrase>
            </Link>
          </p>
        )}
        <dl className="mt-6 grid gap-px overflow-hidden rounded-md bg-sand-200/10 text-center sm:grid-cols-2">
          <div className="bg-obsidian-900 p-5" data-wipe="weekly">
            <dt className="font-mono text-xs uppercase tracking-widest text-sand-500">
              <Phrase>{'Deep Desert wipe in'}</Phrase>
            </dt>
            <dd className="mt-1">
              <LiveCountdown
                to={wipeAt}
                from={now}
                precise
                className="figure block text-3xl font-bold text-spice-400"
              />
              {wipeAt && <LocalTime value={wipeAt} variant="datetime" className="mt-1 block text-xs text-sand-500" />}
            </dd>
          </div>
          <div className="bg-obsidian-900 p-5" data-wipe="reboot">
            <dt className="font-mono text-xs uppercase tracking-widest text-sand-500">
              <Phrase>{'Tuesday reboot wipe in'}</Phrase>
            </dt>
            <dd className="mt-1">
              <LiveCountdown
                to={rebootAt}
                from={now}
                precise
                className="figure block text-3xl font-bold text-spice-400"
              />
              {rebootAt && (
                <LocalTime value={rebootAt} variant="datetime" className="mt-1 block text-xs text-sand-500" />
              )}
            </dd>
          </div>
        </dl>
        {world && <CoriolisStages cycleAt={world.nextCycleAt} from={now} />}
      </Card>
    ),
    character:
      profile && character ? (
        <CharacterCard character={character} stats={characterStats(profile.details)} locale={locale} />
      ) : (
        <Card as="aside" data-portal-panel className="panel p-6" aria-label="Your character">
          <h2>
            <Phrase>{'Your character'}</Phrase>
          </h2>
          <p className="mt-3 text-sand-400">
            <Phrase>{'Character details are unavailable.'}</Phrase>
          </p>
        </Card>
      ),
    solaris: (
      <Stat
        label="Solari credit"
        value={character ? formatNumberFor(locale, character.solarisCredit, 0) : <Phrase>{'Unavailable'}</Phrase>}
        hint={<Phrase>{'Personal reserves'}</Phrase>}
        href="/character"
      />
    ),
    exchange: (
      <Stat
        label="Exchange"
        value={
          <>
            {formatNumberFor(locale, world?.market?.listings, 0)} <Phrase>{'listings'}</Phrase>
          </>
        }
        hint={
          world?.market?.items != null ? (
            <>
              {formatNumberFor(locale, world.market.items, 0)} <Phrase>{'item types'}</Phrase>
            </>
          ) : (
            <Phrase>{'Browse current market'}</Phrase>
          )
        }
        href="/market"
      />
    ),
    holdings: (
      <Stat
        label="Holdings"
        value={
          profile ? (
            <>
              {profile.bases.length}{' '}
              {profile.bases.length === 1 ? <Phrase>{'base'}</Phrase> : <Phrase>{'bases'}</Phrase>}
            </>
          ) : (
            <Phrase>{'Unavailable'}</Phrase>
          )
        }
        hint={<Phrase>{'Owned and shared'}</Phrase>}
        href="/holdings"
      />
    ),
    fleet: (
      <Stat
        label="Fleet"
        value={
          profile ? (
            <>
              {profile.vehicles.length}{' '}
              {profile.vehicles.length === 1 ? <Phrase>{'vehicle'}</Phrase> : <Phrase>{'vehicles'}</Phrase>}
            </>
          ) : (
            <Phrase>{'Unavailable'}</Phrase>
          )
        }
        hint={<Phrase>{'Owned and shared'}</Phrase>}
        href="/vehicles"
      />
    ),
    population: (
      <Card
        as="section"
        data-portal-panel
        className="panel p-6 sm:p-8 xl:col-span-7 md:col-span-2"
        aria-labelledby="rhythm"
      >
        <h2 id="rhythm" className="text-lg">
          <Phrase>{'Server rhythm'}</Phrase>{' '}
          <span className="ml-2 font-mono text-xs font-normal tracking-widest text-sand-500">
            <Phrase>{'LAST 24 HOURS'}</Phrase>
          </span>
        </h2>
        <div className="mt-6">
          <PopulationChart history={world?.population} locale={locale} />
          {world?.population?.activity && <LazyActivityHeatmap points={world.population.activity} />}
        </div>
      </Card>
    ),
    landsraad: <LandsraadPanel world={world} locale={locale} />,
  };
}
