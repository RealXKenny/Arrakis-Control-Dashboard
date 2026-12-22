import { Phrase } from '../../../lib/i18n/context';
import { Card } from '../../../components/ui/card';
import type { Metadata } from 'next';
import Image from 'next/image';
import { Suspense, type ReactNode } from 'react';
import { formatNumberFor } from '../../../lib/format';
import { inventoryItems, journeySummary, label, rows } from '../../player/inventory';
import { itemImage } from '../../player/item-image';
import { loadPortalProfile } from '../server/load';
import { requireSession } from '../../auth/server/session';
import { ProfileFailure, ProfileStale } from './profile-failure';
import { PageHeader } from '../../../components/ui/page-header';
import { ProfileCosmetics } from '../../seasons/components/profile-cosmetics';
import { characterStats, formatPlaytime, type Gauge } from '../../player/character';
import {
  specializationTracks,
  type CustomizationSummary,
  type ResearchSummary,
  type SpecializationTrack,
} from '../../player/collections';
import { keystoneName, researchPicture, specializationPicture } from '../../game-art/pictures';
import type { Vehicle } from '../../vehicles/normalize';
import { LocalTime } from '../../../components/ui/local-time';
import { CharacterAvatar } from './character-avatar';
import { LiveRefresh } from '../../../components/layout/live-refresh';
import { serverFormat } from '../../../lib/i18n/server-format';

export const metadata: Metadata = { title: 'Character' };

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    // Panels flow through balanced columns, so each one must stay whole.
    <Card as="section" className="panel mb-6 break-inside-avoid p-6">
      <h2 className="text-base">{title}</h2>
      <div className="mt-5">{children}</div>
    </Card>
  );
}

function Facts({ data, nameKeys, valueKeys }: { data: unknown; nameKeys: string[]; valueKeys: string[] }) {
  const entries = rows(data);
  if (!entries?.length) {
    return (
      <p className="text-sm text-sand-500">
        {entries ? <Phrase>{'No records reported.'}</Phrase> : <Phrase>{'Readings unavailable.'}</Phrase>}
      </p>
    );
  }
  return (
    <dl className="grid gap-px bg-sand-200/10">
      {entries.map((entry, index) => (
        <div key={index} className="flex items-baseline justify-between gap-4 bg-obsidian-900 px-4 py-3">
          <dt className="truncate text-xs font-bold uppercase tracking-wide text-sand-200">
            {label(
              nameKeys.map((key) => entry[key]).find((value) => value != null),
              'Unnamed record',
            )}
          </dt>
          <dd className="shrink-0 font-mono text-sm text-spice-400">
            {label(valueKeys.map((key) => entry[key]).find((value) => value != null))}
          </dd>
        </div>
      ))}
    </dl>
  );
}

async function Bar({ title, gauge, note }: { title: string; gauge: Gauge; note?: ReactNode }) {
  const fmt = await serverFormat();
  const percent =
    gauge.value != null && gauge.max != null && gauge.max > 0
      ? Math.max(0, Math.min(100, (gauge.value / gauge.max) * 100))
      : null;
  return (
    <div className="bg-obsidian-900 p-4">
      <dt className="flex items-baseline justify-between gap-2 font-mono text-[0.6875rem] uppercase tracking-widest text-sand-500">
        <span>
          <Phrase>{title}</Phrase>
        </span>
        {note && <span className="normal-case tracking-normal text-spice-300">{note}</span>}
      </dt>
      <dd className="mt-2">
        <span className="text-lg font-extrabold text-sand-50">{formatNumberFor(fmt.locale, gauge.value, 0)}</span>
        {gauge.max != null && (
          <span className="text-sm text-sand-500"> / {formatNumberFor(fmt.locale, gauge.max, 0)}</span>
        )}
        {percent != null && (
          <span
            className="mt-2 block h-1.5 overflow-hidden rounded-full bg-obsidian-950 shadow-well"
            aria-hidden="true"
          >
            <span className="block h-full rounded-full bg-spice-500" style={{ width: `${percent}%` }} />
          </span>
        )}
      </dd>
    </div>
  );
}

function Stat({ title, value }: { title: string; value: ReactNode }) {
  return (
    <div className="bg-obsidian-900 p-4">
      <dt className="font-mono text-[0.6875rem] uppercase tracking-widest text-sand-500">
        <Phrase>{title}</Phrase>
      </dt>
      <dd className="mt-2 text-lg font-extrabold text-sand-50">{value}</dd>
    </div>
  );
}

function Picture({ src, size = 40 }: { src: string | null; size?: number }) {
  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-xl bg-obsidian-950"
      style={{ width: size, height: size }}
    >
      {src && <Image src={src} alt="" width={size - 8} height={size - 8} unoptimized className="object-contain" />}
    </span>
  );
}

function Unavailable({ children }: { children: string }) {
  return (
    <p className="text-sm text-sand-500">
      <Phrase>{children}</Phrase>
    </p>
  );
}

async function Specializations({ tracks }: { tracks: SpecializationTrack[] | null }) {
  const fmt = await serverFormat();
  if (!tracks) return <Unavailable>{'Readings unavailable.'}</Unavailable>;
  if (!tracks.length) return <Unavailable>{'No records reported.'}</Unavailable>;
  return (
    <ul className="grid gap-px bg-sand-200/10" data-specializations>
      {tracks.map((track) => (
        <li key={track.track || track.name} className="bg-obsidian-900 px-4 py-3">
          <div className="flex items-center gap-3">
            <Picture src={specializationPicture(track.track)} />
            <strong className="min-w-0 flex-1 truncate text-xs uppercase tracking-wide text-sand-100">
              <Phrase>{track.name}</Phrase>
            </strong>
            <span className="shrink-0 font-mono text-sm text-spice-400">
              <Phrase>{'Level'}</Phrase> {formatNumberFor(fmt.locale, track.level, 0)}
            </span>
          </div>
          {track.total > 0 && (
            <details className="group mt-2">
              <summary className="cursor-pointer list-none font-mono text-[0.6875rem] uppercase tracking-widest text-sand-400 hover:text-spice-300">
                <Phrase>{'Keystones'}</Phrase> {track.owned}/{track.total}
              </summary>
              {track.keystones.length > 0 && (
                <ul className="mt-2 flex flex-wrap gap-1.5">
                  {track.keystones.map((keystone) => (
                    <li
                      key={keystone.name}
                      data-keystone-owned={keystone.owned}
                      className={`rounded-xl border px-2 py-1 text-[0.6875rem] ${
                        keystone.owned ? 'border-spice-500/50 text-spice-300' : 'border-sand-200/15 text-sand-500'
                      }`}
                    >
                      {keystone.owned ? '✓ ' : ''}
                      {keystoneName(keystone.name, track.track)}
                    </li>
                  ))}
                </ul>
              )}
            </details>
          )}
        </li>
      ))}
    </ul>
  );
}

// Keep in step with `li:nth-child(n + 13)` in globals.css.
const CUSTOMIZATION_PREVIEW = 12;

/** Unlocked cosmetics; the first dozen show up front and the rest open under "Show all" (see globals.css). */
function CustomizationList({ items }: { items: CustomizationSummary['items'] }) {
  return (
    <ul className="mt-4 grid grid-cols-1 gap-px bg-sand-200/10 min-[420px]:grid-cols-2">
      {items.map((item) => (
        <li key={item.id} className="flex min-w-0 items-center gap-3 bg-obsidian-900 px-3 py-2">
          <Picture src={itemImage({ image: item.image, template_id: item.id, name: item.name })} size={36} />
          <span className="min-w-0 flex-1">
            <strong className="block truncate text-xs text-sand-100" title={item.name}>
              {item.name}
            </strong>
            {item.group && (
              <small className="font-mono text-[0.625rem] uppercase tracking-widest text-sand-500">
                <Phrase>{item.group}</Phrase>
              </small>
            )}
          </span>
        </li>
      ))}
    </ul>
  );
}

async function Customizations({ summary }: { summary: CustomizationSummary | null }) {
  const fmt = await serverFormat();
  if (!summary) return <Unavailable>{'Readings unavailable.'}</Unavailable>;
  if (!summary.available) return <Unavailable>{'This character has no customization library yet.'}</Unavailable>;
  return (
    <div data-customizations>
      <p className="font-mono text-xs uppercase tracking-widest text-sand-400">
        {formatNumberFor(fmt.locale, summary.unlocked, 0)} / {formatNumberFor(fmt.locale, summary.catalog, 0)}{' '}
        <Phrase>{'unlocked'}</Phrase>
      </p>
      {summary.items.length > 0 ? (
        <>
          {/* One list; items past the first dozen stay hidden until "Show all" (below the list) opens. */}
          <CustomizationList items={summary.items} />
          {summary.items.length > CUSTOMIZATION_PREVIEW && (
            <details className="group mt-px" data-show-all>
              <summary className="flex cursor-pointer list-none items-center justify-center gap-2 rounded-b-[9px] bg-obsidian-900 px-3 py-2.5 text-sm font-semibold text-sand-300 hover:text-spice-300 [&::-webkit-details-marker]:hidden">
                <span className="group-open:hidden">
                  <Phrase>{'Show all'}</Phrase> ({formatNumberFor(fmt.locale, summary.items.length, 0)})
                </span>
                <span className="hidden group-open:inline">
                  <Phrase>{'Show less'}</Phrase>
                </span>
              </summary>
            </details>
          )}
        </>
      ) : (
        <p className="mt-3 text-sm text-sand-500">
          <Phrase>{'No cosmetics unlocked yet.'}</Phrase>
        </p>
      )}
    </div>
  );
}

async function Research({ summary }: { summary: ResearchSummary | null }) {
  const fmt = await serverFormat();
  if (!summary) return <Unavailable>{'Readings unavailable.'}</Unavailable>;
  const tab = summary.tab;
  const sections = tab ? [...new Set([...tab.sections, ...tab.cards.map((card) => card.section)])] : [];
  return (
    <div data-research>
      <p className="font-mono text-xs uppercase tracking-widest text-sand-400">
        {formatNumberFor(fmt.locale, summary.unlocked, 0)} / {formatNumberFor(fmt.locale, summary.total, 0)}{' '}
        <Phrase>{'entries researched'}</Phrase>
      </p>
      {tab && (
        <div className="mt-5">
          <h3 className="eyebrow">
            <Phrase>{tab.name}</Phrase> ({tab.cards.filter((card) => card.purchased).length}/{tab.cards.length})
          </h3>
          {sections.map((section) => {
            const cards = tab.cards.filter((card) => card.section === section);
            if (!cards.length) return null;
            return (
              <div key={section} className="mt-3">
                <p className="font-mono text-[0.6875rem] uppercase tracking-widest text-sand-500">
                  <Phrase>{section || 'Other'}</Phrase>
                </p>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {cards.map((card) => (
                    <li
                      key={card.key}
                      title={card.name}
                      data-research-purchased={card.purchased}
                      className={`rounded-xl border p-1 ${
                        card.purchased ? 'border-spice-500/50' : 'border-sand-200/10 opacity-40'
                      }`}
                    >
                      <Picture src={researchPicture(card.key)} size={44} />
                      <span className="sr-only">
                        {card.name}: {card.purchased ? 'researched' : 'not researched'}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function StoredVehicles({ vehicles }: { vehicles: Vehicle[] }) {
  const stored = vehicles.filter((vehicle) => vehicle.stored && vehicle.access === 'owned');
  if (!stored.length) return <Unavailable>{'No vehicles in Vehicle Backup or Stored for Recovery.'}</Unavailable>;
  return (
    <ul className="grid gap-px bg-sand-200/10" data-stored-vehicles>
      {stored.map((vehicle) => (
        <li key={vehicle.id} className="flex items-center gap-3 bg-obsidian-900 px-4 py-3">
          <Picture src={vehicle.image} />
          <span className="min-w-0 flex-1">
            <strong className="block truncate text-xs uppercase tracking-wide text-sand-100">{vehicle.name}</strong>
            <small className="font-mono text-[0.625rem] uppercase tracking-widest text-sand-500">{vehicle.type}</small>
          </span>
          <span className="shrink-0 text-right font-mono text-[0.6875rem] uppercase tracking-widest text-spice-300">
            {vehicle.stored === 'backup' ? (
              <Phrase>{'Vehicle Backup'}</Phrase>
            ) : (
              <Phrase>{'Stored for Recovery'}</Phrase>
            )}
            {vehicle.storedAt && (
              <small className="block normal-case tracking-normal text-sand-500">
                <LocalTime value={vehicle.storedAt} variant="date" />
              </small>
            )}
          </span>
        </li>
      ))}
    </ul>
  );
}

export default async function CharacterPage() {
  const fmt = await serverFormat();
  const session = await requireSession();
  const result = await loadPortalProfile(session);
  if (result.status !== 'ok') {
    return (
      <>
        <LiveRefresh />
        <PageHeader eyebrow="Your profile" title="Character" />
        <ProfileFailure result={result} />
      </>
    );
  }

  const { character, details, vehicles } = result.profile;
  const items = inventoryItems(details.inventory);
  const equipment = items?.filter((item) => /gear|equipment|loadout|hotbar/i.test(item.group));
  const journey = journeySummary(details.journey);
  const stats = characterStats(details);
  const metrics: Array<[string, unknown]> = [
    ['Solari credit', character.solarisCredit],
    ['Pocket Solari', character.pocketSolari],
    ['Intel', character.intel],
    ['Experience', character.xp],
    ['Level', character.level],
    ['Unspent skill points', character.unspentSkillPoints],
  ];

  return (
    <>
      <LiveRefresh />
      <PageHeader eyebrow="Your profile" title={character.name}>
        <p className="font-mono text-xs uppercase tracking-widest text-sand-400">
          <Phrase>{'Level'}</Phrase> {formatNumberFor(fmt.locale, character.level, 0)} ·{' '}
          {character.guild?.name ?? <Phrase>{'Unaffiliated'}</Phrase>} · {character.status}
        </p>
      </PageHeader>
      <ProfileStale result={result} />

      {/* The season showcase reads its own store; the character panels below do not wait for it. */}
      <Suspense fallback={null}>
        <ProfileCosmetics owner={session.user.id} />
      </Suspense>

      {/* Balanced columns: the browser shares the panels out so neither column ends long before the other. Three
          columns on ultrawide screens. Reading order stays top to bottom, then the next column. */}
      <div className="character-panels" data-character-panels>
        <CharacterAvatar name={character.name} level={character.level} guild={character.guild?.name} />
        <Panel title="Vitals & progression">
          <dl className="grid grid-cols-2 gap-px bg-sand-200/10 [&>:last-child:nth-child(odd)]:col-span-2">
            {metrics.map(([title, value]) => (
              <div key={title} className="bg-obsidian-900 p-4">
                <dt className="font-mono text-[0.6875rem] uppercase tracking-widest text-sand-500">{title}</dt>
                <dd className="mt-2 text-lg font-extrabold text-sand-50">
                  {formatNumberFor(fmt.locale, value as number | null, 0)}
                </dd>
              </div>
            ))}
          </dl>
        </Panel>
        <Panel title="Survival">
          <dl className="grid grid-cols-2 gap-px bg-sand-200/10 [&>:last-child:nth-child(odd)]:col-span-2">
            <Bar title="Health" gauge={stats.health} />
            <Bar title="Hydration" gauge={stats.hydration} />
            <Bar title="Spice addiction" gauge={stats.spiceAddiction} />
            <Bar
              title="Heat exhaustion"
              gauge={stats.heat}
              note={stats.heat.sunstroke ? <Phrase>{'Sunstroke'}</Phrase> : null}
            />
            {stats.cold.value != null && (
              <Bar
                title="Cold"
                gauge={stats.cold}
                note={stats.cold.stage && stats.cold.stage !== 'None' ? <Phrase>{stats.cold.stage}</Phrase> : null}
              />
            )}
            {stats.frostbiteStacks != null && (
              <Stat title="Frostbite stacks" value={formatNumberFor(fmt.locale, stats.frostbiteStacks, 0)} />
            )}
          </dl>
        </Panel>
        <Panel title="Combat & activity">
          <dl className="grid grid-cols-2 gap-px bg-sand-200/10 [&>:last-child:nth-child(odd)]:col-span-2">
            <Stat title="PvP kills" value={stats.combat ? formatNumberFor(fmt.locale, stats.combat.kills, 0) : '—'} />
            <Stat title="PvP deaths" value={stats.combat ? formatNumberFor(fmt.locale, stats.combat.deaths, 0) : '—'} />
            <Stat title="K/D ratio" value={formatNumberFor(fmt.locale, stats.combat?.kd ?? null, 2)} />
            <Stat title="Dungeon runs" value={formatNumberFor(fmt.locale, stats.dungeonRuns, 0)} />
            <Stat title="Time played" value={formatPlaytime(stats.playtimeSeconds)} />
            <Stat title="Processed Ice" value={formatNumberFor(fmt.locale, stats.processedIce, 0)} />
          </dl>
        </Panel>
        <Panel title="Faction standing">
          <Facts
            data={details.factions}
            nameKeys={['faction_name', 'name', 'faction_id']}
            valueKeys={['reputation_amount', 'reputation', 'value']}
          />
        </Panel>
        <Panel title="Journey">
          {journey?.length ? (
            <dl className="grid grid-cols-2 gap-px bg-sand-200/10 [&>:last-child:nth-child(odd)]:col-span-2">
              {journey.map((group) => (
                <div key={group.name} className="bg-obsidian-900 p-4">
                  <dt className="font-mono text-[0.6875rem] uppercase tracking-widest text-sand-500 first-letter:uppercase">
                    {group.name}
                  </dt>
                  <dd className="mt-2 text-lg font-extrabold text-sand-50">
                    {group.completed} <span className="text-sand-500">/ {group.total}</span>
                    {group.total > 0 && (
                      <span className="ml-2 text-xs font-semibold text-spice-300">
                        {Math.floor((group.completed / group.total) * 100)}%
                      </span>
                    )}
                    <span
                      className="mt-2 block h-1.5 overflow-hidden rounded-full bg-obsidian-950 shadow-well"
                      aria-hidden="true"
                    >
                      <span
                        className="block h-full rounded-full bg-spice-500"
                        style={{
                          width: `${group.total > 0 ? Math.min(100, (group.completed / group.total) * 100) : 0}%`,
                        }}
                      />
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="text-sm text-sand-500">
              <Phrase>{'Journey readings unavailable.'}</Phrase>
            </p>
          )}
        </Panel>
        <Panel title="Stored vehicles">
          <StoredVehicles vehicles={vehicles} />
        </Panel>
        <Panel title="Customizations">
          <Customizations summary={(details.customizations as CustomizationSummary | null | undefined) ?? null} />
        </Panel>
        <Panel title="Equipment & loadout">
          {!equipment?.length ? (
            <p className="text-sm text-sand-500">
              {items ? (
                <Phrase>{'No equipment reported.'}</Phrase>
              ) : (
                <Phrase>{'Equipment readings unavailable.'}</Phrase>
              )}
            </p>
          ) : (
            <ul className="grid gap-px bg-sand-200/10">
              {equipment.map((item, index) => {
                const image = itemImage(item.source);
                return (
                  <li key={`${item.id}-${index}`} className="flex items-center gap-4 bg-obsidian-900 px-4 py-3">
                    <span className="flex size-10 shrink-0 items-center justify-center bg-obsidian-950">
                      {image && (
                        <Image
                          src={image}
                          alt=""
                          width={32}
                          height={32}
                          unoptimized
                          className="size-8 object-contain"
                        />
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <strong className="block truncate text-xs uppercase tracking-wide text-sand-100">
                        {item.name}
                      </strong>
                      <small className="font-mono text-[0.625rem] uppercase tracking-widest text-sand-500">
                        {item.group}
                      </small>
                    </span>
                    <b className="font-mono text-xs text-spice-400">G{item.grade}</b>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>
        <Panel title="Specializations">
          <Specializations tracks={specializationTracks(details.specs)} />
        </Panel>
        <Panel title="Research">
          <Research summary={(details['research-items'] as ResearchSummary | null | undefined) ?? null} />
        </Panel>
      </div>
    </>
  );
}
