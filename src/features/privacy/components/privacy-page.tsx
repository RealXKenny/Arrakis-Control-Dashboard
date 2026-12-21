import type { Metadata } from 'next';
import { requireSession } from '../../auth/server/session';
import { PageHeader } from '../../../components/ui/page-header';
import { PrivacyCenter } from './privacy-center';
import { PlayerCardSettings } from '../../player-card/components/player-card-settings';
export const metadata: Metadata = { title: 'Privacy center' };
export default async function PrivacyPage() {
  const session = await requireSession();
  return (
    <>
      <PageHeader eyebrow="Choose what leaves your private workspace" title="Privacy center" />
      <PrivacyCenter key={session.user.id} />
      <div className="mt-6">
        <PlayerCardSettings key={`card-${session.user.id}`} />
      </div>
    </>
  );
}
