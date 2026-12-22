import { Card } from '../../../components/ui/card';
import { Phrase } from '../../../lib/i18n/context';
import { readHubCounts } from '../server/load-map';

/** Players in the two hub towns right now (#220). Nothing is shown when the Console cannot say. */
export async function HubPopulation() {
  const counts = await readHubCounts();
  if (!counts) return null;
  return (
    <Card as="section" className="ui-card mb-5 p-4 text-sm text-sand-300">
      <h2 className="mb-1 font-semibold text-sand-50">
        <Phrase>{'Players in town right now'}</Phrase>
      </h2>
      <p>
        Arrakeen: {counts.Arrakeen} · Harko Village: {counts.HarkoVillage}
      </p>
    </Card>
  );
}
