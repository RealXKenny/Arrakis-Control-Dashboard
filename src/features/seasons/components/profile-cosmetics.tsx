import { Phrase } from '../../../lib/i18n/context';
import { Card } from '../../../components/ui/card';
import { readRecord, seasonKeys } from '../server/store';
import type { Reward } from '../contracts';
import { RewardArt } from './reward-art';
import '../styles/seasons.css';

export async function ProfileCosmetics({ owner }: { owner: string }) {
  const records = await loadCosmetics(owner);
  if (!records)
    return (
      <p className="text-sm text-sand-400">
        <Phrase>{'Season cosmetics are temporarily unavailable.'}</Phrase>
      </p>
    );
  const equipped = Object.values(records);
  if (!equipped.length) return null;
  return (
    <Card as="section" className="panel season-root mb-6 p-6">
      <div>
        <span className="season-kicker">
          <Phrase>{'Your earned recognition'}</Phrase>
        </span>
        <h2>
          <Phrase>{'Season showcase'}</Phrase>
        </h2>
      </div>
      <div className="season-cosmetics">
        {equipped.map((claim, i) => (
          <div key={`${claim.reward.id}-${i}`} className="season-editor-card">
            <RewardArt reward={claim.reward} seasonId={claim.seasonId} />
            <strong>{claim.reward.name}</strong>
            <span className="season-kicker">{claim.reward.kind}</span>
          </div>
        ))}
      </div>
    </Card>
  );
}

async function loadCosmetics(owner: string) {
  try {
    const record = await readRecord<Record<string, { reward: Reward; seasonId: string }>>(seasonKeys.equipment(owner));
    return record.value ?? {};
  } catch {
    return null;
  }
}
