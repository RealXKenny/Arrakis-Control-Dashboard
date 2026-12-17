import { Phrase } from '../../../lib/i18n/context';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { AvatarImage } from '../../../components/ui/avatar-image';
import { formatNumberFor } from '../../../lib/format';
import type { WorldReading } from '../world';
import type { PortalBase, PortalProfile } from '../view-model';
import { LiveCountdown } from './live-countdown';
import { isOnlineStatus } from '../character-summary';
import { CORIOLIS_STAGE_LABEL, coriolisStage, coriolisTimeline } from '../../map/utils/coriolis';
import { serverFormat } from '../../../lib/i18n/server-format';

function Tile({
  label,
  href,
  children,
  hint,
  tone,
}: {
  label: string;
  href: string;
  children: ReactNode;
  hint?: ReactNode;
  tone?: 'warn' | 'danger';
}) {
  return (
    <Link href={href} prefetch={false} className="portal-glance-tile" data-tone={tone}>
      <span className="portal-glance-label">
        <Phrase>{label}</Phrase>
      </span>
      <span className="portal-glance-value">{children}</span>
      {hint && <span className="portal-glance-hint">{hint}</span>}
    </Link>
  );
}

/** The owned base whose generator runs out first (shared bases are someone else's upkeep). */
export function firstToRunOut(bases: PortalBase[]): PortalBase | null {
  const timed = bases.filter((base) => base.runtimeSeconds !== null);
  const owned = timed.filter((base) => base.owned);
  const pool = owned.length ? owned : timed;
  return pool.reduce<PortalBase | null>(
    (soonest, base) => (!soonest || base.runtimeSeconds! < soonest.runtimeSeconds! ? base : soonest),
    null,
  );
}

/** Who is online right now: the newest population sample, if it is recent. */
export function onlineNow(world: WorldReading | null): number | null {
  const points = world?.population?.points;
  const last = points?.length ? points[points.length - 1] : null;
  if (!last || !world) return null;
  return Date.parse(world.observedAt) - last.at <= 10 * 60_000 ? last.online : null;
}

/**
 * The first thing on the Portal: your character, Solari, the base that needs upkeep soonest, the next storm and
 * who is online. Each tile opens the page with the details.
 */
export async function PortalGlance({ profile, world }: { profile: PortalProfile | null; world: WorldReading | null }) {
  const fmt = await serverFormat();
  const character = profile?.character;
  const now = world ? Date.parse(world.observedAt) : 0;
  const timeline = world ? coriolisTimeline(world.nextCycleAt, now) : null;
  const stage = timeline ? coriolisStage(timeline, now) : null;
  const base = profile ? firstToRunOut(profile.bases) : null;
  const online = onlineNow(world);
  const low = base && base.runtimeSeconds !== null && base.runtimeSeconds < 2 * 86_400;
  const water = base?.water.percent ?? null;

  return (
    <section className="portal-glance" aria-label="At a glance">
      <Link href="/character" prefetch={false} className="portal-glance-tile portal-glance-character">
        <span className="portal-glance-avatar">
          <AvatarImage
            src={character?.avatarUrl ?? null}
            width={48}
            height={48}
            className="size-full object-cover"
            fallback={(character?.name ?? '?').slice(0, 1).toUpperCase()}
          />
        </span>
        <span className="min-w-0">
          <span className="portal-glance-label">
            <Phrase>{'Character'}</Phrase>
          </span>
          <span className="portal-glance-value truncate">{character?.name ?? <Phrase>{'Not linked'}</Phrase>}</span>
          <span className="portal-glance-hint truncate">
            {character ? (
              <>
                <Phrase>{'Level'}</Phrase> {formatNumberFor(fmt.locale, character.level, 0)} ·{' '}
                <span
                  className="portal-glance-presence"
                  data-online={isOnlineStatus(character.status) ? 'true' : undefined}
                >
                  {character.status}
                </span>
              </>
            ) : (
              <Phrase>{'Link through the Discord bot'}</Phrase>
            )}
          </span>
        </span>
      </Link>
      <Tile
        label="Solari"
        href="/character"
        hint={
          character?.pocketSolari != null ? (
            <>
              {formatNumberFor(fmt.locale, character.pocketSolari, 0)} <Phrase>{'carried'}</Phrase>
            </>
          ) : (
            <Phrase>{'Banked credit'}</Phrase>
          )
        }
      >
        {character ? formatNumberFor(fmt.locale, character.solarisCredit, 0) : '—'}
      </Tile>
      <Tile
        label="Upkeep"
        href="/upkeep"
        tone={low ? (base!.runtimeSeconds! < 86_400 ? 'danger' : 'warn') : undefined}
        hint={
          base ? (
            <>
              {base.name}
              {water !== null && (
                <>
                  {' · '}
                  <Phrase>{'water'}</Phrase> {Math.round(water)}%
                </>
              )}
            </>
          ) : (
            <Phrase>{'No base power readings'}</Phrase>
          )
        }
      >
        {base ? base.runtime.text.replace(/ remaining$/, '') : '—'}
      </Tile>
      <Tile
        label="Next storm"
        href="/map/deep-desert"
        hint={stage ? <Phrase>{CORIOLIS_STAGE_LABEL[stage]}</Phrase> : undefined}
      >
        {timeline ? <LiveCountdown to={new Date(timeline.wipeAt).toISOString()} from={now} /> : '—'}
      </Tile>
      <Tile
        label="Online now"
        href="/status"
        hint={
          world?.population?.peak != null ? (
            <>
              <Phrase>{'Peak today'}</Phrase> {formatNumberFor(fmt.locale, world.population.peak, 0)}
            </>
          ) : undefined
        }
      >
        {online === null ? '—' : formatNumberFor(fmt.locale, online, 0)}
      </Tile>
    </section>
  );
}
