'use client';
import { Button } from '../ui/button';

import { NavigationLink as Link } from './navigation-link';
import { usePathname } from 'next/navigation';
import { type RefObject, useCallback, useRef, useState } from 'react';
import type { NavIdentity } from '../../features/auth/identity';
import { AudioControls } from '../ui/audio-controls';
import { SupportProjectButton } from './support-project';
import { Avatar } from './avatar';
import { signOutAction } from '../../features/auth/actions';
import { BellIcon, ChevronDownIcon, HelpIcon, MenuIcon, SignOutIcon } from '../icons';
import { BrandLockup } from '../brand/logo';
import { MobileNavigation } from './mobile-navigation';
import { PhoneTabBar } from './phone-tab-bar';
import {
  isNavigationActive,
  navigationFor,
  NOTIFICATION_ITEMS,
  SIGN_IN_HREF,
  TITLE_ONLY_PAGES,
  type NavigationItem,
} from './nav-config';
import { useNavigationVisibility } from './navigation-visibility';
import { NavigationDropdown, NavigationGlyph } from './navigation-menu';
import { useNavigationText, usePhrase, useT } from '../../lib/i18n/context';
import { localizeNavigation } from '../../lib/i18n/navigation';

/** `identity` is resolved on the server from the verified session. */
export function TopNavigation({
  identity,
  onOpenCommands,
  onPreloadCommands,
  onOpenAppearance,
  onOpenTour,
}: {
  identity: NavIdentity | null;
  onOpenCommands?: (opener?: HTMLElement) => void;
  /** Starts downloading the lazily loaded command palette (pointer over or focus on its button). */
  onPreloadCommands?: () => void;
  onOpenAppearance?: (opener?: HTMLElement) => void;
  /** Starts the dashboard tour (#121) from the account menu and the mobile drawer. */
  onOpenTour?: (opener?: HTMLElement) => void;
}) {
  const pathname = usePathname();
  const navigationText = useNavigationText();
  const t = useT();
  const visibility = useNavigationVisibility();
  const items = localizeNavigation(navigationFor(visibility), navigationText);
  const notificationItems = localizeNavigation(NOTIFICATION_ITEMS, navigationText);
  const [openMenu, setOpenMenu] = useState<{ id: string; pathname: string } | null>(null);
  const [mobileFor, setMobileFor] = useState<string | null>(null);
  const closeMenu = useCallback(() => setOpenMenu(null), [setOpenMenu]);
  const closeMobile = useCallback(() => setMobileFor(null), [setMobileFor]);
  const menuOpen = (id: string) => openMenu?.id === id && openMenu.pathname === pathname;
  const toggleMenu = (id: string) => setOpenMenu(menuOpen(id) ? null : { id, pathname });
  const mobileOpen = mobileFor === pathname;
  const mobileTriggerRef = useRef<HTMLButtonElement>(null);
  // The phone tab bar (#132) has its own Menu tab; the drawer returns focus to whichever button opened it.
  const tabMenuRef = useRef<HTMLButtonElement>(null);
  const drawerOpenerRef = useRef<HTMLButtonElement | null>(null);
  const toggleMobile = (opener: RefObject<HTMLButtonElement | null>) => {
    drawerOpenerRef.current = opener.current;
    setMobileFor(mobileOpen ? null : pathname);
  };
  const accountMenuRef = useRef<HTMLDivElement>(null);
  // Focus returns to the account menu's own button when the tour closes (the menu item itself is gone by then).
  const accountTrigger = () => accountMenuRef.current?.querySelector('button') ?? undefined;
  const tr = usePhrase();
  // The Console's top bar names the open page: the most specific navigation link that matches this path, under the
  // menu section it sits in, with that link's own one-line description.
  const pageLinks = (function collect(
    list: readonly NavigationItem[],
    section?: NavigationItem,
    icon?: NavigationItem['icon'],
  ): { item: NavigationItem; section?: NavigationItem; icon?: NavigationItem['icon'] }[] {
    return list.flatMap((item) => [
      ...(item.href ? [{ item, section, icon: item.icon ?? icon }] : []),
      // Staff pages are named after their tier (Moderation / Cases), not the shared Staff menu.
      ...collect(item.children ?? [], section?.id === 'staff' ? item : (section ?? item), item.icon ?? icon),
    ]);
  })(items);
  // Pages outside the menu (inbox, Landsraad history, a casino game) still get their own title.
  pageLinks.push(
    ...notificationItems.map((item) => ({
      item,
      section: { id: 'notifications', label: t('nav.notifications'), order: 0 } as NavigationItem,
      icon: item.icon,
    })),
    ...localizeNavigation(TITLE_ONLY_PAGES, navigationText).map((item) => ({
      item,
      section: items.find((category) => category.id === item.sectionId),
      icon: item.icon,
    })),
  );
  const activePage = pageLinks
    .filter(({ item }) => isNavigationActive(pathname, item))
    .sort((left, right) => (right.item.href?.length ?? 0) - (left.item.href?.length ?? 0))[0];
  const pageTitle = activePage?.item.label ?? 'Arrakis Control';
  const pageSection = activePage?.section && activePage.section.label !== pageTitle ? activePage.section.label : null;
  const pageDescription =
    activePage?.item.description ?? tr('Your Dune: Awakening server, maps and community from the browser.');

  const findItem = (list: readonly NavigationItem[], id: string): NavigationItem | undefined => {
    for (const item of list) {
      if (item.id === id) return item;
      const nested = item.children && findItem(item.children, id);
      if (nested) return nested;
    }
    return undefined;
  };
  // Derived from the permission-filtered inventory, never a second route list.
  const character = findItem(items, 'character');
  const sessions = findItem(items, 'personal-sessions');
  const accountItems: NavigationItem[] = [
    ...(character
      ? [
          {
            ...character,
            id: 'account-character',
            label: t('nav.characterProfile'),
            children: undefined,
            tabletOverflow: false,
          },
        ]
      : []),
    ...(sessions ? [{ ...sessions, id: 'account-sessions', children: undefined }] : []),
  ];

  return (
    <>
      <header className="command-header sticky top-0 z-50 border-b border-[var(--theme-header-border)]/70 bg-[var(--theme-header)]/98 shadow-raised">
        <div className="command-shell flex min-h-[4.5rem] w-full flex-wrap items-center justify-between gap-3 px-4 sm:px-6 xl:gap-4 xl:px-6 2xl:min-h-20 min-[1840px]:gap-1 min-[1840px]:px-4 min-[2400px]:gap-6 min-[2400px]:px-8">
          <Link
            href="/"
            aria-label={t('nav.brandHome')}
            data-header-brand
            className="shrink-0 border-r border-[var(--theme-header-border)]/50 pr-3 min-[400px]:pr-5 sm:pr-6 min-[1840px]:pr-3"
          >
            <BrandLockup size="large" />
          </Link>
          {identity ? (
            <div className="console-topbar-title" data-console-topbar-title>
              {activePage?.icon ? (
                <span className="console-topbar-icon" aria-hidden="true">
                  <NavigationGlyph icon={activePage.icon} className="size-5" />
                </span>
              ) : null}
              <span className="console-topbar-text">
                <strong>
                  {pageSection ? (
                    <>
                      <span className="console-topbar-section">{pageSection}</span>
                      <span className="console-topbar-separator" aria-hidden="true">
                        /
                      </span>
                    </>
                  ) : null}
                  {pageTitle}
                </strong>
                <span>{pageDescription}</span>
              </span>
            </div>
          ) : null}

          <div
            data-topbar-actions
            className="flex shrink-0 items-center gap-2 xl:gap-3 min-[1840px]:gap-2 min-[2400px]:gap-3"
          >
            <SupportProjectButton />
            <AudioControls />
            {onOpenAppearance && (
              <Button
                type="button"
                aria-label={t('nav.appearance')}
                title={t('nav.appearanceTitle')}
                onClick={(event) => onOpenAppearance(event.currentTarget)}
                data-tour-target="appearance"
                className={`topbar-action ${identity ? 'hidden xl:inline-flex' : 'inline-flex'} size-11 items-center justify-center rounded-[10px] border border-sand-500/40 text-sand-100 hover:border-spice-400 hover:text-spice-300`}
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  aria-hidden="true"
                >
                  <path d="M12 3a9 9 0 1 0 0 18h1.5a2.5 2.5 0 0 0 2-4 1 1 0 0 1 .8-1.6H18A4 4 0 0 0 22 11a10 10 0 0 0-10-8Z" />
                  <circle cx="7.5" cy="10" r=".8" />
                  <circle cx="11" cy="6.5" r=".8" />
                  <circle cx="16" cy="8" r=".8" />
                </svg>
              </Button>
            )}
            {identity ? (
              <>
                {onOpenCommands && (
                  <Button
                    type="button"
                    aria-label={t('nav.commands')}
                    title={t('nav.commandsTitle')}
                    aria-keyshortcuts="Control+K Meta+K"
                    onClick={(event) => onOpenCommands(event.currentTarget)}
                    onPointerEnter={onPreloadCommands}
                    onFocus={onPreloadCommands}
                    data-tour-target="commands"
                    className="topbar-action hidden size-11 items-center justify-center rounded-[10px] border border-[var(--theme-header-border)]/50 font-mono text-sm text-sand-100 hover:text-spice-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-spice-300 xl:inline-flex"
                  >
                    {/* The ⌘K hint is drawn by CSS (`.shortcut-hint`, empty alternative text), so the button's only text is
                      its name and speech input can say it (WCAG 2.5.3, axe label-content-name-mismatch). The shortcut
                      itself is announced through aria-keyshortcuts. */}
                    <span className="shortcut-hint" aria-hidden="true" />
                  </Button>
                )}
                <div data-tour-target="notifications" className="contents">
                  <NavigationDropdown
                    item={{
                      id: 'notifications',
                      label: t('nav.notifications'),
                      order: 0,
                      align: 'right',
                      children: notificationItems,
                    }}
                    pathname={pathname}
                    open={menuOpen('notifications')}
                    onToggle={() => toggleMenu('notifications')}
                    onClose={closeMenu}
                    trigger={<BellIcon className="size-5" />}
                    triggerLabel={t('nav.notifications')}
                    variant="utility"
                  />
                </div>
                <div ref={accountMenuRef} className="hidden xl:block">
                  <NavigationDropdown
                    item={{ id: 'account', label: identity.ign, order: 0, align: 'right', children: accountItems }}
                    pathname={pathname}
                    open={menuOpen('account')}
                    onToggle={() => toggleMenu('account')}
                    onClose={closeMenu}
                    trigger={
                      <>
                        <Avatar identity={identity} size="large" />
                        <span className="hidden max-w-32 truncate tracking-normal text-sand-100 min-[2400px]:inline">
                          {identity.ign}
                        </span>
                        <ChevronDownIcon className="size-4 text-sand-500" />
                      </>
                    }
                    triggerLabel={t('nav.accountMenu', { name: identity.ign })}
                    variant="account"
                    header={
                      <div className="flex items-center gap-3 rounded-[10px] px-2.5 py-2">
                        <Avatar identity={identity} size="large" />
                        <span className="min-w-0">
                          <span className="block text-[0.6875rem] text-sand-400">{tr('Signed in')}</span>
                          <span className="block truncate text-sm font-bold text-sand-50">{identity.ign}</span>
                        </span>
                      </div>
                    }
                    footer={
                      <>
                        {onOpenTour ? (
                          <Button
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              closeMenu();
                              onOpenTour(accountTrigger());
                            }}
                            className="flex min-h-11 w-full items-center gap-3 rounded-[10px] border border-transparent px-2.5 py-2 text-left text-sm font-bold text-sand-200 transition-colors duration-150 hover:bg-spice-500/10 hover:text-sand-50"
                          >
                            <span className="menu-item-icon" aria-hidden="true">
                              <HelpIcon className="size-[18px]" />
                            </span>
                            {tr('Take the tour')}
                          </Button>
                        ) : null}
                        <form action={signOutAction}>
                          <Button
                            type="submit"
                            role="menuitem"
                            className="flex min-h-11 w-full items-center gap-3 rounded-[10px] border border-transparent px-2.5 py-2 text-left text-sm font-bold text-sand-200 transition-colors duration-150 hover:bg-status-danger/10 hover:text-sand-50"
                          >
                            <span className="menu-item-icon" aria-hidden="true">
                              <SignOutIcon className="size-[18px]" />
                            </span>
                            {t('nav.signOut')}
                          </Button>
                        </form>
                      </>
                    }
                  />
                </div>
              </>
            ) : (
              <Link href={SIGN_IN_HREF} prefetch={false} className="btn btn-primary min-h-11 px-4 sm:px-6">
                {t('nav.signIn')}
              </Link>
            )}
            {identity && (
              <Button
                ref={mobileTriggerRef}
                type="button"
                className="inline-flex size-11 items-center justify-center rounded-[10px] border border-[var(--theme-header-border)]/50 text-sand-100 hover:border-spice-400 hover:text-spice-300 xl:hidden"
                aria-expanded={mobileOpen}
                aria-controls="mobile-nav"
                aria-label={t('nav.openMenu')}
                onClick={() => toggleMobile(mobileTriggerRef)}
              >
                <MenuIcon className="size-6" />
              </Button>
            )}
          </div>
        </div>

        {identity && mobileOpen && (
          <MobileNavigation
            items={items.filter((item) => item.id !== 'home')}
            pathname={pathname}
            identity={identity}
            onClose={closeMobile}
            triggerRef={drawerOpenerRef}
            onOpenAppearance={
              onOpenAppearance
                ? () => {
                    closeMobile();
                    const target = drawerOpenerRef.current;
                    requestAnimationFrame(() => onOpenAppearance(target ?? undefined));
                  }
                : undefined
            }
            onOpenTour={
              onOpenTour
                ? () => {
                    closeMobile();
                    const target = drawerOpenerRef.current;
                    requestAnimationFrame(() => onOpenTour(target ?? undefined));
                  }
                : undefined
            }
            onOpenCommands={
              onOpenCommands
                ? () => {
                    closeMobile();
                    const target = drawerOpenerRef.current;
                    requestAnimationFrame(() => onOpenCommands(target ?? undefined));
                  }
                : undefined
            }
          />
        )}
      </header>
      {identity && (
        <PhoneTabBar
          items={items}
          notificationItems={notificationItems}
          pathname={pathname}
          menuOpen={mobileOpen}
          menuButtonRef={tabMenuRef}
          onOpenMenu={() => toggleMobile(tabMenuRef)}
        />
      )}
    </>
  );
}
