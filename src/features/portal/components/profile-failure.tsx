import { Phrase } from '../../../lib/i18n/context';
import Link from 'next/link';
import type { PortalResult } from '../server/load';
import { Notice } from '../../../components/ui/page-header';

type Failure = Exclude<PortalResult, { status: 'ok' }>;

/** One place that explains every way loading the player's profile can fail. */
export function ProfileFailure({ result }: { result: Failure }) {
  if (result.status === 'unlinked') {
    return (
      <Notice title="Link your character">
        {result.message ?? (
          <Phrase>{'Link your Dune character through the Discord bot to see your holdings and progress.'}</Phrase>
        )}
      </Notice>
    );
  }
  if (result.status === 'limited') {
    return (
      <Notice tone="warn" title="Slow down, traveller">
        <Phrase>{'Too many reads from your connection. Try again in'}</Phrase> {result.retryAfter} seconds.
      </Notice>
    );
  }
  return (
    <Notice tone="warn" title="Character unavailable">
      {result.message}{' '}
      <Link href="/login" prefetch={false} className="text-spice-300 underline">
        <Phrase>{'Sign in again'}</Phrase>
      </Link>
    </Notice>
  );
}
