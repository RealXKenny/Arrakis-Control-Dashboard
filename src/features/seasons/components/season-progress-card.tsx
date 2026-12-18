import Link from 'next/link';
import { Card } from '../../../components/ui/card';
import { StatusBadge } from '../../../components/ui/status-badge';
import { Phrase } from '../../../lib/i18n/context';
import { serverFormat, serverPhrase } from '../../../lib/i18n/server-format';
import { readSeasonPassSummary } from '../server/pass-summary';

const fill = (text: string, ...values: Array<string | number>) =>
  text.replace(/\{(\d+)\}/g, (match, index: string) => String(values[Number(index)] ?? match));

/**
 * The Portal's season pass card (#207): the member's level and points in the current season, the next reward and how
 * many unlocked rewards wait to be claimed, with a link to the full track. The bot's `/season` shows the same summary.
 *
 * Shown only while a season is running or scheduled; an ended season stays on the season pass page. A failed read is
 * stated rather than hidden, so an outage never looks like "no season". Read-only: claiming and syncing stay on the
 * season pass page.
 */
export async function SeasonProgressCard({ owner }: { owner: string }) {
  const [fmt, tr] = await Promise.all([serverFormat(), serverPhrase()]);
  const pass = await readSeasonPassSummary(owner).catch(() => undefined);
  if (pass === null) return null;
  if (pass && pass.season.state !== 'active' && pass.season.state !== 'scheduled') return null;
  return (
    <Card as="section" className="panel mb-6 grid gap-4 p-6" aria-label={tr('Season pass')} data-season-pass-card="">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base">
          {pass ? (
            <>
              <Phrase>{'Season pass'}</Phrase>
              {' · '}
              <span className="text-sand-300">{pass.season.name}</span>
            </>
          ) : (
            <Phrase>{'Season pass'}</Phrase>
          )}
        </h2>
        <Link href="/seasons" prefetch={false} className="text-sm text-spice-300 underline">
          <Phrase>{'Open the season pass'}</Phrase>
        </Link>
      </div>
      {!pass ? (
        <p className="text-sm text-sand-400">
          <Phrase>{'Your season pass is unavailable right now.'}</Phrase>
        </p>
      ) : pass.season.state === 'scheduled' ? (
        <p className="text-sm text-sand-300">
          {fill(tr('The season starts {0}.'), fmt.dateTime(pass.season.startsAt))}
        </p>
      ) : (
        <>
          <div className="grid gap-2">
            <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
              <strong className="text-sand-50">
                {fill(tr('Level {0} of {1}'), fmt.integer(pass.level), fmt.integer(pass.maxLevel))}
              </strong>
              <span className="font-mono text-xs text-sand-400">
                {pass.nextLevelXp === null
                  ? fill(tr('{0} points · top level reached'), fmt.integer(pass.xp))
                  : fill(tr('{0} of {1} points'), fmt.integer(pass.xp), fmt.integer(pass.nextLevelXp))}
              </span>
            </div>
            <div
              role="meter"
              aria-label={tr('Progress to the next level')}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(pass.fraction * 100)}
              aria-valuetext={fmt.percent(pass.fraction)}
              className="h-1.5 w-full overflow-hidden rounded-full bg-sand-200/10"
            >
              <div className="h-full rounded-full bg-spice-500" style={{ width: `${pass.fraction * 100}%` }} />
            </div>
          </div>
          <ul className="grid gap-px bg-sand-200/10 sm:grid-cols-2">
            <li className="grid gap-1 bg-obsidian-900 px-4 py-3">
              <small className="text-xs text-sand-400">
                <Phrase>{'Next reward'}</Phrase>
              </small>
              <strong className="text-sm text-sand-50">
                {pass.nextReward
                  ? fill(tr('{0} at level {1}'), pass.nextReward.name, fmt.integer(pass.nextReward.level))
                  : tr('Every reward is unlocked.')}
              </strong>
            </li>
            <li className="grid gap-1 bg-obsidian-900 px-4 py-3">
              <small className="text-xs text-sand-400">
                <Phrase>{'Unlocked rewards'}</Phrase>
              </small>
              <span className="flex flex-wrap items-center gap-2 text-sm text-sand-50">
                {fill(tr('{0} claimed'), fmt.integer(pass.claimed))}
                {pass.ready > 0 && (
                  <StatusBadge tone="warning">{fill(tr('{0} ready to claim'), fmt.integer(pass.ready))}</StatusBadge>
                )}
              </span>
            </li>
          </ul>
          <p className="text-xs text-sand-400">
            <Phrase>{'Points count up when you open the season pass, which checks your newest progress.'}</Phrase>
          </p>
        </>
      )}
    </Card>
  );
}
