'use client';
import { Phrase } from '../../../lib/i18n/context';

import { useId, useState } from 'react';
import { Card } from '../../../components/ui/card';
import { inputClass } from '../../../components/ui/form-controls';
import { LeaderboardRank, RankedName } from '../../../components/ui/leaderboard-rank';
import { useFormat } from '../../../lib/i18n/use-format';
import { raceSeasons, seasonRanking, type HistoryWeek } from '../model';

const label = 'font-mono text-[0.6875rem] uppercase tracking-widest text-sand-400';

/** Ranks a month's racers across its closed weeks (#188). Worked out from the same archive as the past weeks. */
export function SeasonRanking({ weeks }: { weeks: HistoryWeek[] }) {
  const fmt = useFormat();
  const titleId = useId();
  const seasons = raceSeasons(weeks);
  const [chosen, setChosen] = useState<string | null>(null);
  const season = chosen && seasons.includes(chosen) ? chosen : seasons[0];
  if (!season) return null;
  const rows = seasonRanking(weeks, season);
  if (rows.length === 0) return null;
  return (
    <Card as="section" aria-labelledby={titleId} className="ui-card mb-5 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id={titleId} className={label}>
          <Phrase>{'Season ranking'}</Phrase>
        </h2>
        <label className="flex items-center gap-2 text-sm text-sand-300">
          <span>
            <Phrase>{'Season'}</Phrase>
          </span>
          <select value={season} onChange={(event) => setChosen(event.target.value)} className={`${inputClass} w-auto`}>
            {seasons.map((id) => (
              <option key={id} value={id}>
                {id}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="mt-1 text-xs text-sand-400">
        <Phrase>{'Each week gives 10 points for first place down to 1 for tenth.'}</Phrase>
      </p>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">
            <Phrase>{'Season ranking'}</Phrase> {season}
          </caption>
          <thead className={label}>
            <tr className="border-b border-sand-200/10">
              <th scope="col" className="w-16 px-3 py-2">
                <Phrase>{'Rank'}</Phrase>
              </th>
              <th scope="col" className="px-3 py-2">
                <Phrase>{'Character'}</Phrase>
              </th>
              <th scope="col" className="px-3 py-2 text-right">
                <Phrase>{'Weeks won'}</Phrase>
              </th>
              <th scope="col" className="px-3 py-2 text-right">
                <Phrase>{'Points'}</Phrase>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.name} className="border-b border-sand-200/5">
                <td className="px-3 py-2">
                  <LeaderboardRank rank={row.rank} medals={false} />
                </td>
                <th scope="row" className="px-3 py-2 font-semibold text-sand-50">
                  <RankedName rank={row.rank}>{row.name}</RankedName>
                </th>
                <td className="px-3 py-2 text-right font-mono text-sand-200">{fmt.integer(row.wins)}</td>
                <td className="px-3 py-2 text-right font-mono text-spice-300">{fmt.integer(row.points)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
