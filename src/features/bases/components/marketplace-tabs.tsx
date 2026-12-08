import Link from 'next/link';
import { Phrase } from '../../../lib/i18n/context';

/** Base Marketplace and Share a base are one sidebar entry: this tab row switches between them. */
export function MarketplaceTabs({ current }: { current: 'browse' | 'share' }) {
  return (
    <nav className="console-tabs" aria-label="Base Marketplace">
      <Link href="/bases" aria-current={current === 'browse' ? 'page' : undefined}>
        <Phrase>{'Browse bases'}</Phrase>
      </Link>
      <Link href="/bases/upload" aria-current={current === 'share' ? 'page' : undefined}>
        <Phrase>{'Share a base'}</Phrase>
      </Link>
    </nav>
  );
}
