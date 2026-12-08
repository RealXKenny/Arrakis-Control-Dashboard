'use client';

import { usePathname } from 'next/navigation';
import { NavigationLink as Link } from './navigation-link';
import { isNavigationActive, leaves, navigationFor, type NavigationItem } from './nav-config';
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
 * The open page's group as a tab row (Bases: Holdings, Base upkeep, Base Storage, 3D preview), so the sidebar can
 * keep one link per group. Pages outside a group show nothing.
 */
export function SectionTabs() {
  const pathname = usePathname();
  const navigationText = useNavigationText();
  const group = activeGroup(localizeNavigation(navigationFor(), navigationText), pathname);
  if (!group) return null;
  const pages = leaves(group);
  // The most specific page wins, so /holdings/preview lights 3D preview and not Holdings.
  const current = pages
    .filter((page) => isNavigationActive(pathname, page))
    .sort((a, b) => (b.href?.length ?? 0) - (a.href?.length ?? 0))[0];
  return (
    <div className="section-tabs-row">
      <nav className="console-tabs" aria-label={group.label} data-section-tabs={group.id}>
        {pages.map((page) => (
          <Link key={page.id} href={page.href!} aria-current={page === current ? 'page' : undefined}>
            {page.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
