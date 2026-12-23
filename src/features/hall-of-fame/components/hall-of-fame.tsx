'use client';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { Card } from '../../../components/ui/card';
import { StatePanel } from '../../../components/ui/state-panel';
import { weekRecords, type HallChampion, HallOfFame as HallOfFameData, HallWinner } from '../model';

const label = 'font-mono text-[0.6875rem] uppercase tracking-widest text-sand-400';
const MEDALS = ['🥇', '🥈', '🥉'];

const digits = (value: string) => value.replace(/\B(?=(\d{3})+(?!\d))/g, ',');

function Name({ name }: { name: string | null }) {
  return name ? <>{name}</> : <Phrase>{'Unknown character'}</Phrase>;
}

function Medal({ place }: { place: number }) {
  return (
    <span role="img" aria-label={`#${place}`}>
      {MEDALS[place - 1] ?? `#${place}`}
    </span>
  );
}

function Champions({ title, champions }: { title: string; champions: HallChampion[] }) {
  return (
    <Card as="section" aria-label={title} className="ui-card p-4">
      <h3 className={label}>
        <Phrase>{title}</Phrase>
      </h3>
      {champions.length ? (
        <ol className="mt-3 grid gap-2 text-sm">
          {champions.map((champion, index) => (
            <li key={`${champion.name}:${index}`} className="flex items-center justify-between gap-3">
              <span className="flex min-w-0 items-center gap-2">
                <span className="w-6 font-mono text-sand-400">{index + 1}</span>
                <span className="truncate font-semibold text-sand-50">
                  <Name name={champion.name} />
                </span>
              </span>
              <span className="shrink-0 text-right font-mono text-spice-300">
                {champion.wins} <Phrase>{champion.wins === 1 ? 'win' : 'wins'}</Phrase>
                <span className="ml-2 text-xs text-sand-400">
                  {champion.podiums} <Phrase>{champion.podiums === 1 ? 'podium' : 'podiums'}</Phrase>
                </span>
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-3 text-sm text-sand-400">
          <Phrase>{'No winners yet'}</Phrase>
        </p>
      )}
    </Card>
  );
}

function Podium({ title, winners, kind }: { title: string; winners: HallWinner[]; kind: 'solaris' | 'dungeons' }) {
  return (
    <div>
      <h4 className={label}>
        <Phrase>{title}</Phrase>
      </h4>
      {winners.length ? (
        <ol className="mt-2 grid gap-1 text-sm">
          {winners.map((winner) => (
            <li key={winner.place} className="flex flex-wrap items-center gap-x-2 text-sand-200">
              <Medal place={winner.place} />
              <span className="font-semibold text-sand-50">
                <Name name={winner.name} />
              </span>
              <span className="font-mono text-xs text-sand-400">
                {kind === 'solaris' ? (
                  <>+{digits(winner.gain ?? '0')} Solaris</>
                ) : (
                  <>
                    {winner.runs ?? 0} <Phrase>{winner.runs === 1 ? 'run' : 'runs'}</Phrase>
                  </>
                )}
              </span>
              {BigInt(winner.prize || '0') > 0n && (
                <span className="text-xs text-spice-300">
                  <Phrase>{'Prize'}</Phrase> {digits(winner.prize)} Solaris
                </span>
              )}
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-2 text-sm text-sand-400">
          <Phrase>{'No winners this week'}</Phrase>
        </p>
      )}
    </div>
  );
}

/** Past weekly podiums and the characters with the most weekly wins, from the stored week records. */
export function HallOfFame({ hall }: { hall: HallOfFameData | null }) {
  const trPhrase = usePhrase();
  if (!hall)
    return (
      <StatePanel title="Hall of fame is unavailable" kind="error">
        <Phrase>{'The weekly results could not be read just now. Try again shortly.'}</Phrase>
      </StatePanel>
    );
  if (!hall.weeks.length)
    return (
      <StatePanel title="No winners yet">
        <Phrase>{'Weekly winners appear here once a weekly race closes with at least one entry.'}</Phrase>
      </StatePanel>
    );
  const records = weekRecords(hall.weeks);
  return (
    <>
      <section aria-label={trPhrase('Most weekly wins')} className="mb-6">
        <h2 className="mb-3 text-lg font-semibold text-sand-50">
          <Phrase>{'Most weekly wins'}</Phrase>
        </h2>
        <div className="grid gap-3 md:grid-cols-2">
          <Champions title="Solaris race" champions={hall.champions.solaris} />
          <Champions title="Dungeon runs race" champions={hall.champions.dungeons} />
        </div>
      </section>
      <section aria-label={trPhrase('Records')} className="mb-6">
        <h2 className="mb-3 text-lg font-semibold text-sand-50">
          <Phrase>{'Records'}</Phrase>
        </h2>
        <dl className="grid gap-3 md:grid-cols-2">
          {records.gain && (
            <Card as="div" className="ui-card p-4">
              <dt className={label}>
                <Phrase>{'Biggest Solaris gain in a week'}</Phrase>
              </dt>
              <dd className="mt-2 text-sm text-sand-50">
                <Name name={records.gain.name} /> · +{digits(records.gain.value)} Solaris
              </dd>
            </Card>
          )}
          {records.runs && (
            <Card as="div" className="ui-card p-4">
              <dt className={label}>
                <Phrase>{'Most dungeon runs in a week'}</Phrase>
              </dt>
              <dd className="mt-2 text-sm text-sand-50">
                <Name name={records.runs.name} /> · {records.runs.value} <Phrase>{'runs'}</Phrase>
              </dd>
            </Card>
          )}
        </dl>
      </section>
      <section aria-label={trPhrase('Past weeks')}>
        <h2 className="mb-3 text-lg font-semibold text-sand-50">
          <Phrase>{'Past weeks'}</Phrase>
        </h2>
        <ol className="grid gap-3">
          {hall.weeks.map((week) => (
            <li key={week.weekId}>
              <Card as="article" className="ui-card p-4">
                <h3 className="font-semibold text-sand-50">
                  <Phrase>{'Week of'}</Phrase> <time dateTime={week.weekId}>{week.weekId}</time>
                </h3>
                <div className="mt-3 grid gap-4 md:grid-cols-2">
                  <Podium title="Solaris race" winners={week.solaris} kind="solaris" />
                  <Podium title="Dungeon runs race" winners={week.dungeons} kind="dungeons" />
                </div>
              </Card>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
