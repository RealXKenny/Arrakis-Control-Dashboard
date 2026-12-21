import { Phrase } from '../../../lib/i18n/context';
import Link from 'next/link';
import type { PortalResult } from '../server/load';
import { Notice } from '../../../components/ui/page-header';
import { RetryNotice } from '../../../components/ui/retry-notice';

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
  if (/sign in again/i.test(result.message)) {
    return (
      <Notice tone="warn" title="Character unavailable">
        {result.message}{' '}
        <Link href="/login" prefetch={false} className="text-spice-300 underline">
          <Phrase>{'Sign in again'}</Phrase>
        </Link>
      </Notice>
    );
  }
  return <RetryNotice title="Character unavailable" message={result.message} />;
}

/** Shown above a page that is answering from the member's last profile because the fresh read failed. */
export function ProfileStale({ result }: { result: PortalResult }) {
  if (result.status !== 'ok' || !result.stale) return null;
  return <RetryNotice savedAt={result.stale.savedAt} message={result.stale.message} />;
}
