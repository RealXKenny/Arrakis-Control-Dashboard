'use client';

import { usePathname } from 'next/navigation';
import { NavigationLink as Link } from './navigation-link';
import { NavigationGlyph } from './navigation-menu';
import { isNavigationActive, navigationFor, sidebarLinks, type NavigationItem } from './nav-config';
import { useNavigationVisibility } from './navigation-visibility';
import { useNavigationText, useT } from '../../lib/i18n/context';
import { localizeNavigation } from '../../lib/i18n/navigation';

const APP_VERSION = process.env.NEXT_PUBLIC_APP_VERSION ?? '';

function SidebarLink({ item, pathname }: { item: NavigationItem; pathname: string }) {
  if (!item.href) return null;
  // A group link is lit on any of its pages; its own href is only the first page.
  const active = item.children
    ? item.children.some((page) => isNavigationActive(pathname, page))
    : isNavigationActive(pathname, item);
  return (
    <Link
      href={item.href}
      title={item.label}
      aria-current={active ? 'page' : undefined}
      data-current={active ? 'true' : undefined}
      className="console-sidebar-link"
    >
      <span className="console-sidebar-main">
        <NavigationGlyph icon={item.icon} className="size-[18px]" />
        <span className="console-sidebar-label">{item.label}</span>
      </span>
      {item.badge && <span className="console-sidebar-count">{item.badge}</span>}
    </Link>
  );
}

/**
 * The RedBlink Console shell on desktop (github.com/Red-Blink/dune-awakening-selfhost-docker, MIT): a full-height
 * left sidebar with the app name and version pill on top, then an uppercase heading per category with its pages as
 * bordered buttons. It reads the same permission-filtered inventory as the mobile drawer; a group of related pages is
 * one link here, with its pages as tabs at the top of each page.
 */
export function SideNavigation() {
  const pathname = usePathname();
  const navigationText = useNavigationText();
  const t = useT();
  const visibility = useNavigationVisibility();
  const items = localizeNavigation(navigationFor(visibility), navigationText);
  const direct = items.filter((item) => item.href);
  const categories = items.filter((item) => !item.href);

  return (
    <aside className="console-sidebar" data-console-sidebar>
      <div className="console-sidebar-brand">
        <Link href="/" className="console-sidebar-home" title={t('nav.brandHome')}>
          <span className="console-sidebar-title">Arrakis Control</span>
        </Link>
        {APP_VERSION ? (
          <Link
            href="/changelog"
            className="console-sidebar-version"
            title={`Dashboard version ${APP_VERSION}`}
            // The name contains the visible "vX.Y.Z" so speech input can target it (WCAG 2.5.3).
            aria-label={`Dashboard version v${APP_VERSION}`}
          >
            v{APP_VERSION}
          </Link>
        ) : null}
      </div>
      <nav aria-label={t('nav.primary')} className="console-sidebar-nav">
        <section className="console-sidebar-group">
          {direct.map((item) => (
            <SidebarLink key={item.id} item={item} pathname={pathname} />
          ))}
        </section>
        {categories.map((category) => (
          <section
            key={category.id}
            className="console-sidebar-group"
            aria-label={category.label}
            data-current={isNavigationActive(pathname, category) ? 'true' : undefined}
          >
            <p className="console-sidebar-heading">{category.label}</p>
            {sidebarLinks(category).map((item) => (
              <SidebarLink key={item.id} item={item} pathname={pathname} />
            ))}
          </section>
        ))}
      </nav>
    </aside>
  );
}
