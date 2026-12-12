'use client';

import { usePathname } from 'next/navigation';
import type { AnchorHTMLAttributes } from 'react';
import { AppLink } from '../ui/app-link';
import { needsDocumentNavigation } from './nav-config';

/**
 * Sidebar, top bar, menu and tab destinations. They are AppLinks (no `href`), so the browser shows no "open in new
 * tab" menu for them. Routes with their own document policy still load as full documents.
 */
export function NavigationLink({
  href,
  prefetch,
  ...props
}: Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & { href: string; prefetch?: boolean }) {
  const pathname = usePathname();
  return (
    <AppLink href={href} prefetch={prefetch} documentNavigation={needsDocumentNavigation(pathname, href)} {...props} />
  );
}
