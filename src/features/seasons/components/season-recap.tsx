import { Card } from '../../../components/ui/card';
import { Phrase } from '../../../lib/i18n/context';
import { serverFormat } from '../../../lib/i18n/server-format';
import { readSeasonPassSummary } from '../server/pass-summary';

/**
 * A recap once the season has ended (roadmap, dashboard #208): the member's level, points and rewards. Nothing is
 * shown while a season runs, or when the pass cannot be read.
 */
export async function SeasonRecap({ owner }: { owner: string }) {
  const [fmt, pass] = await Promise.all([serverFormat(), readSeasonPassSummary(owner).catch(() => null)]);
  if (!pass || (pass.season.state !== 'ended' && pass.season.state !== 'archived')) return null;
  const figures = [
    ['Final level', `${fmt.integer(pass.level)} / ${fmt.integer(pass.maxLevel)}`],
    ['Season points', fmt.integer(pass.xp)],
    ['Rewards unlocked', fmt.integer(pass.rewards.length)],
    ['Rewards claimed', fmt.integer(pass.claimed)],
  ];
  return (
    <Card as="section" className="panel mb-6 grid gap-3 p-6" aria-labelledby="season-recap">
      <h2 id="season-recap" className="text-lg">
        <Phrase>{'Season recap'}</Phrase> · {pass.season.name}
      </h2>
      <dl className="grid gap-px bg-sand-200/10 sm:grid-cols-4">
        {figures.map(([label, value]) => (
          <div key={label} className="bg-obsidian-900 px-4 py-3">
            <dt className="text-xs text-sand-400">
              <Phrase>{label!}</Phrase>
            </dt>
            <dd className="text-lg text-sand-50">{value}</dd>
          </div>
        ))}
      </dl>
      {pass.rewards.length > 0 && (
        <p className="text-sm text-sand-300 break-words">{pass.rewards.map((reward) => reward.name).join(' · ')}</p>
      )}
    </Card>
  );
}
