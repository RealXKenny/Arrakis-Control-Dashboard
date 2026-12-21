import Image from 'next/image';
import { Card } from '../../../components/ui/card';
import { LocalTime } from '../../../components/ui/local-time';
import { Phrase } from '../../../lib/i18n/context';
import { formatNumberFor } from '../../../lib/format';
import { FactionBar } from '../../factions/components/faction-bar';
import { FACTION_TONES } from '../../factions/model';
import type { WorldReading } from '../world';
import { LiveCountdown } from './live-countdown';
import Link from 'next/link';
import { decreePicture, housePicture } from '../../game-art/pictures';
import { houseSegments, landsraadStanding, UNDECIDED_SEGMENT } from '../landsraad-bar';
import { formatters } from '../../../lib/i18n/formatters';
import type { Locale } from '../../../lib/i18n/locales';

function DecreeFact({ label, name, decreeKey }: { label: string; name: string; decreeKey?: string | null }) {
  const picture = decreePicture(decreeKey);
  return (
    <Fact label={label}>
      <span className="flex min-w-0 items-center gap-2">
        {picture && (
          <Image src={picture} alt="" width={20} height={20} unoptimized className="size-5 shrink-0 object-contain" />
        )}
        <span className="truncate">{name}</span>
      </span>
    </Fact>
  );
}

const HOUSES = [
  { side: 'atreides', name: 'Atreides', crest: '/maps/atreides.webp' },
  { side: 'harkonnen', name: 'Harkonnen', crest: '/maps/harkonnen.webp' },
] as const;

/** Who is winning the term. The Portal's live refresh re-renders it, so it changes hands by itself. */
function StandingBanner({ atreides, harkonnen, locale }: { atreides: number; harkonnen: number; locale: Locale }) {
  const fmt = formatters(locale);
  const standing = landsraadStanding(atreides, harkonnen);
  if (standing.kind === 'open') return null;
  const house = standing.kind === 'leading' ? HOUSES.find(({ side }) => side === standing.side)! : null;
  const tone = house ? FACTION_TONES[house.side] : null;
  return (
    <div
      role="status"
      data-landsraad-leader={house?.side ?? 'tied'}
      className="mt-5 flex items-center gap-3 rounded-[var(--radius-control)] border px-4 py-3"
      style={{
        borderColor: tone ? `${tone.bar}66` : 'rgb(230 224 214 / 0.14)',
        background: tone ? `linear-gradient(90deg, ${tone.bar}33, ${tone.bar}0d 70%)` : 'rgb(230 224 214 / 0.05)',
      }}
    >
      {house ? <Image src={house.crest} alt="" width={28} height={28} unoptimized className="size-7 shrink-0" /> : null}
      <p className="min-w-0 flex-1 text-sm font-bold" style={{ color: tone?.text ?? 'var(--color-sand-200, #e6e0d6)' }}>
        {house ? (
          <Phrase>{house.side === 'atreides' ? 'House Atreides is winning' : 'House Harkonnen is winning'}</Phrase>
        ) : (
          <Phrase>{'The houses are tied'}</Phrase>
        )}
      </p>
      <span className="shrink-0 font-mono text-[0.6875rem] uppercase tracking-widest text-sand-400">
        {standing.kind === 'leading' ? (
          <>
            <Phrase>{'Ahead by'}</Phrase> {formatNumberFor(fmt.locale, standing.lead, 0)}
          </>
        ) : (
          `${formatNumberFor(fmt.locale, standing.seats, 0)}–${formatNumberFor(fmt.locale, standing.seats, 0)}`
        )}
      </span>
    </div>
  );
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0 bg-obsidian-900 p-3">
      <dt className="font-mono text-[0.6875rem] uppercase tracking-widest text-sand-500">
        <Phrase>{label}</Phrase>
      </dt>
      <dd className="mt-1 truncate text-sm font-bold text-sand-100">{children}</dd>
    </div>
  );
}

/**
 * The council at a glance: houses won by each Great House this term, the seat and decrees when the Console reports
 * them, every house on the board, and how the server's characters lean.
 */
/** `locale` is the reader's dashboard language, for number formats (#178). */
export function LandsraadPanel({ world, locale = 'en' }: { world: WorldReading | null; locale?: Locale }) {
  const fmt = formatters(locale);
  const council = world?.council;
  const now = world ? Date.parse(world.observedAt) : 0;
  const undecided = council ? Math.max(0, council.total - council.atreides - council.harkonnen) : 0;
  const houses = council?.houses ?? [];
  return (
    <Card
      as="section"
      data-portal-panel
      data-landsraad
      className="panel p-5 sm:p-8 xl:col-span-5 md:col-span-2"
      aria-labelledby="landsraad"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id="landsraad" className="text-lg">
          <Phrase>{'Landsraad'}</Phrase>{' '}
          {council ? (
            <span className="ml-1 font-mono text-xs font-normal tracking-widest text-sand-500">
              TERM {council.term}
            </span>
          ) : null}
        </h2>
        {council?.endsAt ? (
          <p className="font-mono text-xs uppercase tracking-widest text-sand-500">
            <Phrase>{'Term ends in'}</Phrase>{' '}
            <LiveCountdown to={council.endsAt} from={now} className="font-bold text-spice-400" />
          </p>
        ) : null}
      </div>
      {council ? (
        <>
          <StandingBanner atreides={council.atreides} harkonnen={council.harkonnen} locale={locale} />
          <div className="mt-6 grid grid-cols-[1fr_auto_1fr] items-center gap-3 text-center">
            {HOUSES.flatMap(({ side, name, crest }, index) => {
              const score = council[side];
              const other = council[side === 'atreides' ? 'harkonnen' : 'atreides'];
              const cell = (
                <div key={side} className="flex flex-col items-center gap-2" data-house={side}>
                  <Image
                    src={crest}
                    alt={`House ${name} crest`}
                    width={56}
                    height={56}
                    unoptimized
                    className={`size-11 sm:size-14 ${score >= other ? 'opacity-100' : 'opacity-60'}`}
                  />
                  <strong
                    className="figure text-3xl font-extrabold leading-none"
                    style={{ color: score > other ? FACTION_TONES[side].text : 'var(--color-sand-200, #e6e0d6)' }}
                  >
                    {formatNumberFor(fmt.locale, score, 0)}
                  </strong>
                  <span className="font-mono text-[0.6875rem] uppercase tracking-widest text-sand-400">
                    <Phrase>{name}</Phrase>
                  </span>
                </div>
              );
              return index === 0
                ? [
                    cell,
                    <span key="vs" className="font-mono text-xs uppercase tracking-widest text-sand-500">
                      <Phrase>{'vs'}</Phrase>
                    </span>,
                  ]
                : [cell];
            })}
          </div>
          {council.total > 0 ? (
            <div className="mt-6">
              {/* One segment per house on a normal board, so an undecided term reads as 20 empty slots, not a blank track. */}
              <div
                role="img"
                aria-label={`Houses won: Atreides ${council.atreides}, undecided ${undecided}, Harkonnen ${council.harkonnen}`}
                className="flex h-2 w-full gap-0.5 overflow-hidden rounded-full"
              >
                {houseSegments(council.atreides, undecided, council.harkonnen).map(([key, count], index) => (
                  <span
                    key={`${key}-${index}`}
                    data-side={key}
                    className="h-full first:rounded-l-full last:rounded-r-full"
                    style={{
                      flexGrow: count,
                      flexBasis: 0,
                      backgroundColor: key === 'undecided' ? UNDECIDED_SEGMENT : FACTION_TONES[key].bar,
                    }}
                  />
                ))}
              </div>
              <p className="mt-2 font-mono text-[0.6875rem] uppercase tracking-widest text-sand-500">
                {council.decided}/{council.total} <Phrase>{'houses decided'}</Phrase>
              </p>
            </div>
          ) : null}
          {council.reigning || council.activeDecree || council.electedDecree || council.endsAt ? (
            <dl className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-[var(--radius-control)] bg-sand-200/10 [&>div:last-child:nth-child(odd)]:col-span-2">
              {council.reigning ? (
                <Fact label="Seat held by">
                  <Phrase>{council.reigning === 'atreides' ? 'Atreides' : 'Harkonnen'}</Phrase>
                </Fact>
              ) : null}
              {council.activeDecree ? (
                <DecreeFact label="Decree in force" name={council.activeDecree} decreeKey={council.activeDecreeKey} />
              ) : null}
              {council.electedDecree ? (
                <DecreeFact label="Next decree" name={council.electedDecree} decreeKey={council.electedDecreeKey} />
              ) : null}
              {council.endsAt ? (
                <Fact label="Term ends">
                  <LocalTime value={council.endsAt} />
                </Fact>
              ) : null}
            </dl>
          ) : null}
          {houses.length > 0 ? (
            <details className="group mt-5 border-t border-sand-500/15 pt-4">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between rounded-[var(--radius-control)] font-mono text-xs uppercase tracking-widest text-sand-400 hover:text-spice-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spice-300">
                <span>
                  <Phrase>{'Every house this term'}</Phrase> ({houses.length})
                </span>
                <span aria-hidden className="transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <ul className="mt-4 grid grid-cols-1 gap-x-6 gap-y-2 min-[420px]:grid-cols-2">
                {houses.map((house, index) => (
                  <li key={`${house.name}-${index}`} className="flex min-w-0 items-center gap-2 text-sm">
                    <span
                      aria-hidden
                      className="size-2 shrink-0 rounded-full"
                      style={{ backgroundColor: FACTION_TONES[house.winner ?? 'undecided'].bar }}
                    />
                    {housePicture(house.key ?? house.name) && (
                      <Image
                        src={housePicture(house.key ?? house.name)!}
                        alt=""
                        width={20}
                        height={20}
                        unoptimized
                        className="size-5 shrink-0 object-contain"
                      />
                    )}
                    <span className="min-w-0 flex-1 truncate text-sand-200">{house.name}</span>
                    <span className="shrink-0 font-mono text-[0.6875rem] uppercase tracking-widest text-sand-500">
                      {house.winner ? (
                        <Phrase>{house.winner === 'atreides' ? 'Atreides' : 'Harkonnen'}</Phrase>
                      ) : house.progress !== null ? (
                        `${house.progress}%`
                      ) : (
                        <Phrase>{'Undecided'}</Phrase>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </details>
          ) : null}
        </>
      ) : (
        <p className="mt-4 text-sm text-sand-500">
          <Phrase>{'The current Landsraad term is not available.'}</Phrase>
        </p>
      )}
      <p className="mt-2">
        <Link
          href="/landsraad"
          className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-control)] font-mono text-xs uppercase tracking-widest text-spice-300 underline underline-offset-4 hover:text-spice-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spice-300"
        >
          <Phrase>{'Earlier terms and decrees'}</Phrase>
          <span aria-hidden="true">→</span>
        </Link>
      </p>
      <div className="mt-6 border-t border-sand-500/15 pt-5">
        <h3 className="eyebrow mb-4">
          <Phrase>{'Player allegiance'}</Phrase>
        </h3>
        <FactionBar split={world?.factions} countedAt={world?.factionsAt} locale={locale} />
      </div>
    </Card>
  );
}
