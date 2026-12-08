'use client';
import { Button } from '../ui/button';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { NavigationLink as Link } from './navigation-link';
import { NavigationGlyph } from './navigation-menu';
import { isNavigationActive, navigationFor, type NavigationItem } from './nav-config';
import { useNavigationText, useT } from '../../lib/i18n/context';
import { localizeNavigation } from '../../lib/i18n/navigation';

const OPEN_KEY = 'arrakis:sidebar-open:v1';
// Like the Console, every category starts open; folding one is remembered in this browser.
const OPEN_BY_DEFAULT = true;

/** Every link under an item, in order: a category's groups flatten into one list per group. */
function leaves(item: NavigationItem): NavigationItem[] {
  if (item.href) return [item];
  return (item.children ?? []).flatMap(leaves);
}

function SidebarLink({ item, pathname }: { item: NavigationItem; pathname: string }) {
  if (!item.href) return null;
  const active = isNavigationActive(pathname, item);
  return (
    <Link
      href={item.href}
      aria-current={active ? 'page' : undefined}
      data-current={active ? 'true' : undefined}
      className="console-sidebar-link"
    >
      <NavigationGlyph icon={item.icon} className="size-[18px]" />
      <span className="console-sidebar-label">{item.label}</span>
      {item.badge && <span className="console-sidebar-count">{item.badge}</span>}
    </Link>
  );
}

/**
 * The RedBlink Console layout on desktop: one left sidebar with an uppercase heading per category and its pages as
 * bordered buttons. It reads the same permission-filtered inventory as the top bar and the mobile drawer. Categories
 * start open and fold.
 */
export function SideNavigation() {
  const pathname = usePathname();
  const navigationText = useNavigationText();
  const t = useT();
  const items = localizeNavigation(navigationFor(), navigationText);
  const [open, setOpen] = useState<Record<string, boolean>>({});

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(OPEN_KEY) ?? '{}');
      if (saved && typeof saved === 'object' && !Array.isArray(saved)) {
        setOpen(
          Object.fromEntries(Object.entries(saved).filter(([, value]) => typeof value === 'boolean')) as Record<
            string,
            boolean
          >,
        );
      }
    } catch {
      // Dev note: a sidebar with amnesia still finds its way through the dunes.
    }
  }, []);

  // The sidebar sticks under the top bar, whose height changes with the holiday lights and the window width.
  useEffect(() => {
    const header = document.querySelector<HTMLElement>('.command-header');
    if (!header) return;
    const root = document.documentElement;
    const measure = () => root.style.setProperty('--header-height', `${header.offsetHeight}px`);
    const observer = new ResizeObserver(measure);
    observer.observe(header);
    measure();
    return () => {
      observer.disconnect();
      root.style.removeProperty('--header-height');
    };
  }, []);

  const toggle = (id: string, current: boolean) => {
    setOpen((previous) => {
      const next = { ...previous, [id]: !current };
      try {
        localStorage.setItem(OPEN_KEY, JSON.stringify(next));
      } catch {
        // Storage can be blocked; the choice then lasts for this page only.
      }
      return next;
    });
  };

  const direct = items.filter((item) => item.href);
  const categories = items.filter((item) => !item.href);

  return (
    <aside className="console-sidebar" data-console-sidebar>
      <nav aria-label={t('nav.primary')} className="console-sidebar-nav">
        <div className="console-sidebar-group">
          {direct.map((item) => (
            <SidebarLink key={item.id} item={item} pathname={pathname} />
          ))}
        </div>
        {categories.map((category) => {
          const current = isNavigationActive(pathname, category);
          const expanded = open[category.id] ?? (OPEN_BY_DEFAULT || current);
          const groups = (category.children ?? []).filter((child) => !child.href);
          const loose = (category.children ?? []).filter((child) => child.href);
          return (
            <section key={category.id} className="console-sidebar-group" data-current={current ? 'true' : undefined}>
              <Button
                type="button"
                className="console-sidebar-heading"
                aria-expanded={expanded}
                aria-controls={`sidebar-${category.id}`}
                onClick={() => toggle(category.id, expanded)}
              >
                <span>{category.label}</span>
                <span aria-hidden="true" className="console-sidebar-fold">
                  {expanded ? '−' : '+'}
                </span>
              </Button>
              {expanded && (
                <div id={`sidebar-${category.id}`} className="console-sidebar-items">
                  {loose.map((item) => (
                    <SidebarLink key={item.id} item={item} pathname={pathname} />
                  ))}
                  {groups.map((group) =>
                    groups.length > 1 ? (
                      <div key={group.id} role="group" aria-label={group.label} className="console-sidebar-subgroup">
                        <p className="console-sidebar-subheading">{group.label}</p>
                        {leaves(group).map((item) => (
                          <SidebarLink key={item.id} item={item} pathname={pathname} />
                        ))}
                      </div>
                    ) : (
                      leaves(group).map((item) => <SidebarLink key={item.id} item={item} pathname={pathname} />)
                    ),
                  )}
                </div>
              )}
            </section>
          );
        })}
      </nav>
    </aside>
  );
}
