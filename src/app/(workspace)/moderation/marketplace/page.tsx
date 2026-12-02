import { Phrase } from '../../../../lib/i18n/context';
import type { Metadata } from 'next';
import { Notice, PageHeader } from '../../../../components/ui/page-header';
import { requireSession } from '../../../../features/auth/server/session';
import { MarketplaceModeration } from '../../../../features/bases/components/marketplace/marketplace-moderation';
import { moderationListings } from '../../../../features/bases/server/lifecycle-http';
import { canModerateListings } from '../../../../features/bases/server/marketplace';

export const metadata: Metadata = { title: 'Marketplace moderation' };

export default async function MarketplaceModerationPage() {
  const session = await requireSession();
  if (!(await canModerateListings(session)))
    return (
      <Notice title="Moderator access could not be verified" tone="warn">
        <Phrase>{'A current moderator or administrator Discord role is required. Nothing was loaded.'}</Phrase>
      </Notice>
    );
  const listings = await moderationListings().catch(() => null);
  return (
    <>
      <PageHeader
        eyebrow="Moderation"
        title="Marketplace moderation"
        description="Hide or remove base listings. Reports arrive as Base listing cases in Moderator cases."
      />
      {listings ? (
        <MarketplaceModeration initial={listings} />
      ) : (
        <Notice title="Listings are temporarily unavailable" tone="warn">
          <Phrase>{'The marketplace could not be read. Refresh to try again.'}</Phrase>
        </Notice>
      )}
    </>
  );
}
