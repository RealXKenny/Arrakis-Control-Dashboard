'use client';
import type { RefObject } from 'react';
import { Button } from '../ui/button';
import { BellIcon, MenuIcon } from '../icons';
import { NavigationLink as Link } from './navigation-link';
import { NavigationGlyph } from './navigation-menu';
import { isNavigationActive, type NavigationItem } from './nav-config';
import { usePhrase } from '../../lib/i18n/context';

/**
 * Phone tab bar (#132): one-tap access to the most used pages on small screens. It is fixed to the bottom of the
 * viewport below the `md` breakpoint only (`.phone-tab-bar` in globals.css hides it from 768px up, where the top
 * navigation has room), and only for signed-in members, since every destination needs a session.
 *
 * The destinations come from the same permission-filtered navigation inventory as the top bar, never a second route
 * list: a destination the inventory hides behind a feature flag is left out of the bar as well. The last tab opens
 * the existing navigation drawer, so every other page is one more tap away.
 *
 * Safe areas: the bar pads its bottom by `env(safe-area-inset-bottom)`, so on phones with a gesture bar or home
 * indicator the tabs sit above it. The page body reserves the same space (`--phone-tab-bar-space`) so the bar never
 * covers the end of a page or the footer.
 */
export function PhoneTabBar({
  items,
  notificationItems,
  pathname,
  menuOpen,
  menuButtonRef,
  onOpenMenu,
}: {
  /** The localized, permission-filtered navigation inventory. */
  items: readonly NavigationItem[];
  /** The localized notification destinations (the inbox lives here, outside the main menu). */
  notificationItems: readonly NavigationItem[];
  pathname: string;
  /** Whether the navigation drawer is open, for `aria-expanded` on the Menu tab. */
  menuOpen: boolean;
  /** The Menu tab's button, so focus returns to it when the drawer closes. */
  menuButtonRef: RefObject<HTMLButtonElement | null>;
  onOpenMenu: () => void;
}) {
  const tr = usePhrase();
  const find = (list: readonly NavigationItem[], id: string): NavigationItem | undefined => {
    for (const item of list) {
      if (item.id === id) return item;
      const nested = item.children && find(item.children, id);
      if (nested) return nested;
    }
    return undefined;
  };
  // Short labels: the bar has about 75px per tab on a 375px phone, so "Live map" and "Actionable inbox" are shortened.
  const tabs = [
    { item: find(items, 'portal'), label: undefined, glyph: undefined },
    { item: find(items, 'map-live'), label: tr('Map'), glyph: undefined },
    { item: find(items, 'bank'), label: undefined, glyph: undefined },
    {
      item: find(notificationItems, 'notification-inbox'),
      label: tr('Inbox'),
      glyph: <BellIcon className="size-5" />,
    },
  ].filter((tab): tab is { item: NavigationItem; label: string | undefined; glyph: React.JSX.Element | undefined } =>
    Boolean(tab.item?.href),
  );
  return (
    <nav aria-label={tr('Most used pages')} className="phone-tab-bar" data-phone-tab-bar>
      <ul className="phone-tab-bar-list">
        {tabs.map(({ item, label, glyph }) => {
          const active = isNavigationActive(pathname, item);
          return (
            <li key={item.id}>
              <Link
                href={item.href!}
                aria-current={active ? 'page' : undefined}
                className="phone-tab"
                data-active={active ? 'true' : undefined}
              >
                <span className="phone-tab-icon" aria-hidden="true">
                  {glyph ?? <NavigationGlyph icon={item.icon} className="size-5" />}
                </span>
                <span className="phone-tab-label">{label ?? item.label}</span>
              </Link>
            </li>
          );
        })}
        <li>
          <Button
            ref={menuButtonRef}
            type="button"
            className="phone-tab"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            onClick={onOpenMenu}
          >
            <span className="phone-tab-icon" aria-hidden="true">
              <MenuIcon className="size-5" />
            </span>
            <span className="phone-tab-label">{tr('Menu')}</span>
          </Button>
        </li>
      </ul>
    </nav>
  );
}
