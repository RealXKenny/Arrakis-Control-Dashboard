import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Card } from '../../../components/ui/card';
import { LocalTime } from '../../../components/ui/local-time';
import { Notice, PageHeader } from '../../../components/ui/page-header';
import { formatNumber } from '../../../lib/format';
import { Phrase } from '../../../lib/i18n/context';
import { requireSession } from '../../auth/server/session';
import { FACTION_TONES } from '../../factions/model';
import { decreePicture, gameWords, housePicture } from '../../game-art/pictures';
import { factionSide, type LandsraadDecree, type LandsraadTerm } from '../landsraad-history';
import { loadLandsraadHistory } from '../server/landsraad-history';

export const metadata: Metadata = { title: 'Landsraad history' };

function Decree({ name, label }: { name: string; label: string }) {
  if (!name) return null;
  const picture = decreePicture(name);
  return (
    <div className="flex min-w-0 items-center gap-2 bg-obsidian-900 p-3">
      {picture && <Image src={picture} alt="" width={32} height={32} unoptimized className="size-8 object-contain" />}
      <div className="min-w-0">
        <p className="font-mono text-[0.625rem] uppercase tracking-widest text-sand-500">
          <Phrase>{label}</Phrase>
        </p>
        <p className="truncate text-sm font-bold text-sand-100">{gameWords(name)}</p>
      </div>
    </div>
  );
}

function sideColor(name: string): string {
  const side = factionSide(name);
  return side ? FACTION_TONES[side].text : 'var(--color-sand-200, #e6e0d6)';
}

function TermCard({ term }: { term: LandsraadTerm }) {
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
      <dl className="mt-4 grid grid-cols-2 gap-px bg-sand-200/10 sm:grid-cols-4">
        <div className="bg-obsidian-900 p-3">
          <dt className="font-mono text-[0.625rem] uppercase tracking-widest text-sand-500">
            <Phrase>{'Winner'}</Phrase>
          </dt>
          <dd className="mt-1 text-sm font-bold" style={{ color: sideColor(term.winner) }}>
            {term.winner && term.winner !== 'None' ? <Phrase>{term.winner}</Phrase> : '—'}
          </dd>
        </div>
        <div className="bg-obsidian-900 p-3">
          <dt className="font-mono text-[0.625rem] uppercase tracking-widest text-sand-500">
            <Phrase>{'Seat held by'}</Phrase>
          </dt>
          <dd className="mt-1 text-sm font-bold" style={{ color: sideColor(term.reigning) }}>
            {term.reigning && term.reigning !== 'None' ? <Phrase>{term.reigning}</Phrase> : '—'}
          </dd>
        </div>
        <div className="bg-obsidian-900 p-3">
          <dt className="font-mono text-[0.625rem] uppercase tracking-widest text-sand-500">
            <Phrase>{'houses decided'}</Phrase>
          </dt>
          <dd className="mt-1 text-sm font-bold text-sand-100">
            {term.housesCompleted}/{term.houseCount}
          </dd>
        </div>
        {term.factions
          .filter((faction) => factionSide(faction.name))
          .map((faction) => (
            <div key={faction.name} className="bg-obsidian-900 p-3">
              <dt className="font-mono text-[0.625rem] uppercase tracking-widest text-sand-500">
                <Phrase>{faction.name}</Phrase>
              </dt>
              <dd className="mt-1 text-sm font-bold" style={{ color: sideColor(faction.name) }}>
                {formatNumber(faction.housesWon, 0)}
              </dd>
            </div>
          ))}
      </dl>
      {(term.activeDecree || term.electedDecree) && (
        <div className="mt-px grid gap-px bg-sand-200/10 sm:grid-cols-2">
          <Decree name={term.activeDecree} label="Decree in force" />
          <Decree name={term.electedDecree} label="Next decree" />
        </div>
      )}
      {term.houses.length > 0 && (
        <details className="group mt-4 border-t border-sand-500/15 pt-3">
          <summary className="cursor-pointer list-none font-mono text-xs uppercase tracking-widest text-sand-400 hover:text-spice-300">
            <Phrase>{'Houses'}</Phrase> ({term.houses.length})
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

function DecreePool({ decrees }: { decrees: LandsraadDecree[] }) {
  return (
    <Card as="section" className="panel p-5" data-decree-pool>
      <h2 className="text-base">
        <Phrase>{'Decree pool'}</Phrase>
      </h2>
      <ul className="mt-4 grid grid-cols-1 gap-px bg-sand-200/10 sm:grid-cols-2">
        {decrees.map((decree) => {
          const picture = decreePicture(decree.name);
          return (
            <li
              key={decree.name}
              className={`flex items-center gap-3 bg-obsidian-900 px-3 py-2 ${decree.disabled ? 'opacity-50' : ''}`}
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-obsidian-950">
                {picture && (
                  <Image src={picture} alt="" width={28} height={28} unoptimized className="size-7 object-contain" />
                )}
              </span>
              <span className="min-w-0 flex-1 truncate text-sm text-sand-100">{gameWords(decree.name)}</span>
              <span className="shrink-0 font-mono text-[0.625rem] uppercase tracking-widest text-spice-300">
                {decree.active ? (
                  <Phrase>{'In force'}</Phrase>
                ) : decree.elected ? (
                  <Phrase>{'Elected'}</Phrase>
                ) : decree.disabled ? (
                  <Phrase>{'Disabled'}</Phrase>
                ) : decree.inRotation ? (
                  <Phrase>{'In rotation'}</Phrase>
                ) : null}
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
      <PageHeader eyebrow="World" title="Landsraad history">
        <p className="max-w-md text-sm text-sand-400">
          <Phrase>
            {'Earlier Landsraad terms, who won them, the decrees they brought and the decrees in the pool.'}
          </Phrase>{' '}
          <Link href="/portal" className="text-spice-300 underline">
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
          <div className="grid content-start gap-6">
            {history.decrees?.length ? <DecreePool decrees={history.decrees} /> : null}
          </div>
        </div>
      )}
    </>
  );
}
