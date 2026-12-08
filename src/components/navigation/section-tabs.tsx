'use client';

import { useRef } from 'react';
import { usePathname } from 'next/navigation';
import { useTabRow } from './use-tab-row';
import { NavigationLink as Link } from './navigation-link';
import { isNavigationActive, leaves, navigationFor, type NavigationItem } from './nav-config';
import { useNavigationVisibility } from './navigation-visibility';
import { useNavigationText } from '../../lib/i18n/context';
import { localizeNavigation } from '../../lib/i18n/navigation';

function activeGroup(items: readonly NavigationItem[], pathname: string): NavigationItem | null {
  for (const category of items) {
    if (category.href) continue;
    for (const group of category.children ?? []) {
      if (group.href || group.flat) continue;
      const pages = leaves(group);
      if (pages.length > 1 && pages.some((page) => isNavigationActive(pathname, page))) return group;
    }
  }
  return null;
}

/**
 * The open page's group as a tab row (Base Info: Holdings, Base upkeep, Base Storage), so the sidebar can
 * keep one link per group. Pages outside a group show nothing.
 */
export function SectionTabs() {
  const pathname = usePathname();
  const navigationText = useNavigationText();
  const visibility = useNavigationVisibility();
  const row = useRef<HTMLElement>(null);
  useTabRow(row, pathname);
  const group = activeGroup(localizeNavigation(navigationFor(visibility), navigationText), pathname);
  if (!group) return null;
  const pages = leaves(group);
  // The most specific page wins, so a nested page lights its own tab and not its parent's.
  const current = pages
    .filter((page) => isNavigationActive(pathname, page))
    .sort((a, b) => (b.href?.length ?? 0) - (a.href?.length ?? 0))[0];
  return (
    <div className="section-tabs-row">
      <nav ref={row} className="console-tabs" aria-label={group.label} data-section-tabs={group.id}>
        {pages.map((page) => (
          <Link key={page.id} href={page.href!} aria-current={page === current ? 'page' : undefined}>
            {page.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
