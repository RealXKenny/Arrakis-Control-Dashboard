import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Card } from '../../../components/ui/card';
import { LocalTime } from '../../../components/ui/local-time';
import { Notice, PageHeader } from '../../../components/ui/page-header';
import { StatusBadge } from '../../../components/ui/status-badge';
import { formatNumberFor } from '../../../lib/format';
import { Phrase } from '../../../lib/i18n/context';
import { requireSession } from '../../auth/server/session';
import { FACTION_TONES } from '../../factions/model';
import { decreePicture, gameWords, housePicture } from '../../game-art/pictures';
import { factionSide, type LandsraadDecree, type LandsraadTerm } from '../landsraad-history';
import { loadLandsraadHistory } from '../server/landsraad-history';
import { LiveRefresh } from '../../../components/layout/live-refresh';
import { serverFormat } from '../../../lib/i18n/server-format';

export const metadata: Metadata = { title: 'Landsraad history' };

function Decree({ name, label }: { name: string; label: string }) {
  if (!name) return null;
  const picture = decreePicture(name);
  return (
    <div className="flex min-w-0 flex-1 basis-56 items-center gap-3 bg-obsidian-900 p-3">
      <DecreeIcon picture={picture} size={32} />
      <div className="min-w-0">
        <p className="font-mono text-[0.625rem] uppercase tracking-widest text-sand-500">
          <Phrase>{label}</Phrase>
        </p>
        <p className="text-sm font-bold leading-snug text-sand-100">{gameWords(name)}</p>
      </div>
    </div>
  );
}

/** A decree's picture in a soft tile; decrees without one show a scroll mark instead of an empty box. */
function DecreeIcon({ picture, size }: { picture: string | null | undefined; size: number }) {
  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-[9px] bg-obsidian-950 text-sand-500"
      style={{ width: size + 8, height: size + 8 }}
    >
      {picture ? (
        <Image src={picture} alt="" width={size} height={size} unoptimized className="object-contain" />
      ) : (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          width={size * 0.6}
          height={size * 0.6}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
        >
          <path d="M7 4h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7" />
          <path d="M7 4a2 2 0 0 0-2 2v1h4V6a2 2 0 0 0-2-2Zm0 16a2 2 0 0 1-2-2v-1h4v1a2 2 0 0 1-2 2ZM9 9h6M9 13h6" />
        </svg>
      )}
    </span>
  );
}

/** One fact in a term's summary row. Cells grow to fill each row, so no empty filler shows beside them. */
function Stat({ label, children, color }: { label: string; children: ReactNode; color?: string }) {
  return (
    <div className="min-w-0 flex-1 basis-32 bg-obsidian-900 p-3">
      <dt className="text-[0.6875rem] font-semibold tracking-wide text-sand-500 first-letter:uppercase">
        <Phrase>{label}</Phrase>
      </dt>
      <dd className="mt-1 text-sm font-bold text-sand-100" style={color ? { color } : undefined}>
        {children}
      </dd>
    </div>
  );
}

function sideColor(name: string): string {
  const side = factionSide(name);
  return side ? FACTION_TONES[side].text : 'var(--color-sand-200, #e6e0d6)';
}

async function TermCard({ term }: { term: LandsraadTerm }) {
  const fmt = await serverFormat();
  return (
    <Card as="section" className="panel p-5" data-landsraad-term={term.number}>
      <header className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-base">
          <Phrase>{'Term'}</Phrase> {term.number}{' '}
          {term.current && (
            <span className="ml-1 rounded-xl border border-spice-500/50 px-2 py-0.5 font-mono text-[0.625rem] uppercase tracking-widest text-spice-300">
              <Phrase>{'Current'}</Phrase>
            </span>
          )}
        </h2>
        <p className="font-mono text-[0.6875rem] uppercase tracking-widest text-sand-500">
          {term.startTime ? <LocalTime value={term.startTime} variant="date" /> : '—'} –{' '}
          {term.endTime ? <LocalTime value={term.endTime} variant="date" /> : '—'}
        </p>
      </header>
      <dl className="mt-4 flex flex-wrap gap-px overflow-hidden rounded-[9px] bg-sand-200/10">
        <Stat label="Winner" color={sideColor(term.winner)}>
          {term.winner && term.winner !== 'None' ? <Phrase>{term.winner}</Phrase> : '—'}
        </Stat>
        <Stat label="Seat held by" color={sideColor(term.reigning)}>
          {term.reigning && term.reigning !== 'None' ? <Phrase>{term.reigning}</Phrase> : '—'}
        </Stat>
        <Stat label="houses decided">
          {term.housesCompleted}/{term.houseCount}
          {term.houseCount > 0 && (
            <span aria-hidden="true" className="mt-2 block h-1 overflow-hidden rounded-full bg-sand-200/10">
              <span
                className="block h-full rounded-full bg-spice-400"
                style={{ width: `${Math.min(100, (term.housesCompleted / term.houseCount) * 100)}%` }}
              />
            </span>
          )}
        </Stat>
        {term.factions
          .filter((faction) => factionSide(faction.name))
          .map((faction) => (
            <Stat key={faction.name} label={faction.name} color={sideColor(faction.name)}>
              {formatNumberFor(fmt.locale, faction.housesWon, 0)}
            </Stat>
          ))}
      </dl>
      {(term.activeDecree || term.electedDecree) && (
        <div className="mt-2 flex flex-wrap gap-px overflow-hidden rounded-[9px] bg-sand-200/10">
          <Decree name={term.activeDecree} label="Decree in force" />
          <Decree name={term.electedDecree} label="Next decree" />
        </div>
      )}
      {term.houses.length > 0 && (
        <details className="group mt-4 border-t border-sand-500/15 pt-3">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-[9px] px-3 py-2 text-sm font-semibold text-sand-300 transition-colors hover:bg-sand-200/5 hover:text-spice-300 [&::-webkit-details-marker]:hidden">
            <span>
              <Phrase>{'Houses'}</Phrase>{' '}
              <span className="ml-1 rounded-full bg-sand-200/10 px-2 py-0.5 font-mono text-[0.6875rem] text-sand-400">
                {term.houses.length}
              </span>
            </span>
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              className="size-4 shrink-0 transition-transform group-open:rotate-180"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path d="m4 6 4 4 4-4" />
            </svg>
          </summary>
          <ul className="mt-3 grid grid-cols-1 gap-x-6 gap-y-2 min-[420px]:grid-cols-2">
            {term.houses.map((house, index) => {
              const crest = housePicture(house.name);
              return (
                <li key={`${house.name}-${index}`} className="flex min-w-0 items-center gap-2 text-sm">
                  {crest ? (
                    <Image src={crest} alt="" width={24} height={24} unoptimized className="size-6 object-contain" />
                  ) : (
                    <span aria-hidden className="size-6" />
                  )}
                  <span className="min-w-0 flex-1 truncate text-sand-200">{gameWords(house.name) ?? house.name}</span>
                  <span
                    className="shrink-0 font-mono text-[0.6875rem] uppercase tracking-widest"
                    style={{ color: house.completed ? sideColor(house.winner) : undefined }}
                  >
                    {house.completed && house.winner ? <Phrase>{house.winner}</Phrase> : <Phrase>{'Undecided'}</Phrase>}
                  </span>
                </li>
              );
            })}
          </ul>
        </details>
      )}
    </Card>
  );
}

function decreeStatus(decree: LandsraadDecree) {
  if (decree.active)
    return (
      <StatusBadge tone="success">
        <Phrase>{'In force'}</Phrase>
      </StatusBadge>
    );
  if (decree.elected)
    return (
      <StatusBadge tone="warning">
        <Phrase>{'Elected'}</Phrase>
      </StatusBadge>
    );
  if (decree.disabled)
    return (
      <StatusBadge tone="neutral">
        <Phrase>{'Disabled'}</Phrase>
      </StatusBadge>
    );
  if (decree.inRotation)
    return (
      <StatusBadge tone="neutral">
        <Phrase>{'In rotation'}</Phrase>
      </StatusBadge>
    );
  return null;
}

/** One column beside the terms, so full decree names fit; it stays in view while the terms scroll past. */
function DecreePool({ decrees }: { decrees: LandsraadDecree[] }) {
  return (
    <Card as="section" className="panel p-5 lg:sticky lg:top-4" data-decree-pool>
      <h2 className="flex items-baseline justify-between gap-2 text-base">
        <Phrase>{'Decree pool'}</Phrase>
        <span className="rounded-full bg-sand-200/10 px-2 py-0.5 font-mono text-[0.6875rem] font-normal text-sand-400">
          {decrees.length}
        </span>
      </h2>
      <ul className="mt-4 grid grid-cols-1 gap-px overflow-hidden rounded-[9px] bg-sand-200/10 sm:grid-cols-2 lg:grid-cols-1">
        {decrees.map((decree) => {
          const status = decreeStatus(decree);
          return (
            <li
              key={decree.name}
              className={`flex items-center gap-3 bg-obsidian-900 px-3 py-2.5 ${decree.disabled ? 'opacity-60' : ''}`}
            >
              <DecreeIcon picture={decreePicture(decree.name)} size={28} />
              <span className="min-w-0 flex-1">
                <span className="block text-sm leading-snug text-sand-100">{gameWords(decree.name)}</span>
                {status && <span className="mt-1 block">{status}</span>}
              </span>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

export default async function LandsraadHistoryPage() {
  await requireSession();
  const history = await loadLandsraadHistory();
  return (
    <>
      <LiveRefresh />
      <PageHeader eyebrow="World" title="Landsraad history">
        <p className="max-w-md text-sm text-sand-400">
          <Phrase>
            {'Earlier Landsraad terms, who won them, the decrees they brought and the decrees in the pool.'}
          </Phrase>{' '}
          <Link href="/" className="text-spice-300 underline">
            <Phrase>{'Current term'}</Phrase>
          </Link>
        </p>
      </PageHeader>
      {!history ? (
        <Notice tone="warn" title="Landsraad history unavailable">
          <Phrase>{'The Console did not report earlier Landsraad terms. It may need an update.'}</Phrase>
        </Notice>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
          <div className="grid content-start gap-6">
            {history.terms?.length ? (
              history.terms.filter((term) => !term.testTerm).map((term) => <TermCard key={term.number} term={term} />)
            ) : (
              <p className="text-sm text-sand-500">
                <Phrase>{'No earlier terms reported.'}</Phrase>
              </p>
            )}
          </div>
          <div className="grid content-start gap-6 self-stretch">
            {history.decrees?.length ? <DecreePool decrees={history.decrees} /> : null}
          </div>
        </div>
      )}
    </>
  );
}
