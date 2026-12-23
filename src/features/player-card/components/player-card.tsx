import { easternStamp } from '../../../lib/time/eastern';
import { Card } from '../../../components/ui/card';
import { Phrase } from '../../../lib/i18n/context';
import { rankText, type PlayerCardView } from '../model';

/** The public player card: character name, the figures its owner chose to show, and weekly race wins. */
export function PlayerCard({ view }: { view: PlayerCardView }) {
  const wins = view.hallOfFame ? view.hallOfFame.solarisWins + view.hallOfFame.dungeonWins : 0;
  return (
    <Card
      aria-label={view.character}
      className="panel relative grid gap-6 overflow-hidden rounded-2xl border border-sand-200/10 p-6 sm:p-8"
    >
      <span aria-hidden className="absolute inset-x-6 top-0 h-1 rounded-b-full bg-spice-500 sm:inset-x-8" />
      <header className="grid gap-1">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-spice-400">
          <Phrase>{'Player card'}</Phrase>
        </p>
        <h1 className="break-words text-3xl font-bold text-sand-50 sm:text-4xl">{view.character}</h1>
        {view.supporter ? (
          <p className="w-fit rounded-full border border-spice-400/40 bg-spice-500/10 px-3 py-1 text-sm font-semibold text-spice-200">
            <span aria-hidden>☕ </span>
            <Phrase>{'Ko-fi supporter'}</Phrase>
          </p>
        ) : null}
      </header>
      {view.badges.length ? (
        <section className="grid gap-2">
          <h2 className="text-xs uppercase tracking-wide text-sand-400">
            <Phrase>{'Achievement badges'}</Phrase>
          </h2>
          <ul className="flex flex-wrap gap-2">
            {view.badges.map((badge) => (
              <li
                key={badge}
                className="rounded-full border border-spice-400/40 bg-spice-500/10 px-3 py-1 text-sm text-spice-200"
              >
                <Phrase>{badge}</Phrase>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {view.stats.length ? (
        <dl className="grid gap-3 sm:grid-cols-2">
          {view.stats.map((stat) => {
            const rank = rankText(stat);
            return (
              <div key={stat.section} className="rounded-xl border border-sand-200/10 bg-obsidian-900/60 p-4">
                <dt className="text-xs uppercase tracking-wide text-sand-400">
                  <Phrase>{stat.label}</Phrase>
                </dt>
                <dd className="mt-1 grid gap-0.5">
                  <span className="font-mono text-2xl text-sand-50">{stat.value}</span>
                  {rank ? <span className="text-sm text-spice-300">{rank}</span> : null}
                </dd>
              </div>
            );
          })}
        </dl>
      ) : (
        <p className="text-sand-300">
          <Phrase>{'No leaderboard figures to show yet.'}</Phrase>
        </p>
      )}
      {view.hallOfFame ? (
        <section aria-labelledby="card-hall-of-fame" className="grid gap-1 border-t border-sand-200/10 pt-4">
          <h2 id="card-hall-of-fame" className="text-sm font-semibold uppercase tracking-wide text-sand-300">
            <Phrase>{'Hall of fame'}</Phrase>
          </h2>
          {wins || view.hallOfFame.podiums ? (
            <p className="text-sand-100">
              <span aria-hidden>🏆 </span>
              {view.hallOfFame.solarisWins} <Phrase>{'Solaris race wins'}</Phrase> · {view.hallOfFame.dungeonWins}{' '}
              <Phrase>{'dungeon race wins'}</Phrase> · {view.hallOfFame.podiums} <Phrase>{'podiums'}</Phrase>
            </p>
          ) : (
            <p className="text-sand-300">
              <Phrase>{'No weekly race podiums in the last eight weeks.'}</Phrase>
            </p>
          )}
        </section>
      ) : null}
      {view.readAt ? (
        <p className="text-xs text-sand-400">
          <Phrase>{'Leaderboards read'}</Phrase> {easternStamp(new Date(view.readAt).getTime())}
        </p>
      ) : null}
    </Card>
  );
}
