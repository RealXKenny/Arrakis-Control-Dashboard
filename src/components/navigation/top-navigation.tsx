'use client';
import { Button } from '../ui/button';

import { NavigationLink as Link } from './navigation-link';
import { usePathname } from 'next/navigation';
import { useCallback, useRef, useState } from 'react';
import type { NavIdentity } from '../../features/auth/identity';
import { AudioControls } from '../ui/audio-controls';
import { Avatar } from './avatar';
import { signOutAction } from '../../features/auth/actions';
import { BellIcon, ChevronDownIcon, HomeIcon, MenuIcon, SignOutIcon } from '../icons';
import { BrandLockup } from '../brand/logo';
import { MobileNavigation } from './mobile-navigation';
import { navigationFor, NOTIFICATION_ITEMS, SIGN_IN_HREF, type NavigationItem } from './nav-config';
import { NavigationDirectLink, NavigationDropdown } from './navigation-menu';
import { useNavigationText, useT } from '../../lib/i18n/context';
import { localizeNavigation } from '../../lib/i18n/navigation';

/** `identity` is resolved on the server from the verified session. */
export function TopNavigation({
  identity,
  onOpenCommands,
  onOpenAppearance,
}: {
  identity: NavIdentity | null;
  onOpenCommands?: (opener?: HTMLElement) => void;
  onOpenAppearance?: (opener?: HTMLElement) => void;
}) {
  const pathname = usePathname();
  const navigationText = useNavigationText();
  const t = useT();
  const items = localizeNavigation(navigationFor(), navigationText);
  const notificationItems = localizeNavigation(NOTIFICATION_ITEMS, navigationText);
  const [openMenu, setOpenMenu] = useState<{ id: string; pathname: string } | null>(null);
  const [mobileFor, setMobileFor] = useState<string | null>(null);
  const closeMenu = useCallback(() => setOpenMenu(null), [setOpenMenu]);
  const closeMobile = useCallback(() => setMobileFor(null), [setMobileFor]);
  const menuOpen = (id: string) => openMenu?.id === id && openMenu.pathname === pathname;
  const toggleMenu = (id: string) => setOpenMenu(menuOpen(id) ? null : { id, pathname });
  const mobileOpen = mobileFor === pathname;
  const mobileTriggerRef = useRef<HTMLButtonElement>(null);
  const homeActive = pathname === '/';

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
            description: undefined,
            children: undefined,
            tabletOverflow: false,
          },
        ]
      : []),
    ...(sessions ? [{ ...sessions, id: 'account-sessions', children: undefined }] : []),
  ];

  return (
    <header className="command-header sticky top-0 z-50 border-b border-[var(--theme-header-border)]/70 bg-[var(--theme-header)]/98 shadow-[0_12px_36px_rgb(0_0_0/0.45)]">
      <div className="command-shell flex min-h-[4.5rem] w-full flex-wrap items-center justify-between gap-3 px-4 sm:px-6 xl:gap-4 xl:px-6 2xl:min-h-20 min-[1840px]:gap-1 min-[1840px]:px-4 min-[2400px]:gap-6 min-[2400px]:px-8">
        <Link
          href="/"
          aria-label={t('nav.brandHome')}
          className="shrink-0 border-r border-[var(--theme-header-border)]/50 pr-3 min-[400px]:pr-5 sm:pr-6 min-[1840px]:pr-3"
        >
          <BrandLockup size="large" />
        </Link>

        {identity && (
          <nav
            aria-label={t('nav.primary')}
            className="hidden xl:block xl:max-[1839px]:order-last xl:max-[1839px]:w-full xl:max-[1839px]:basis-full xl:max-[1839px]:border-t xl:max-[1839px]:border-[var(--theme-header-border)]/40 xl:max-[1839px]:py-1"
          >
            <ul className="flex items-center gap-1 xl:max-[1839px]:justify-center min-[1920px]:gap-0 min-[2400px]:gap-2">
              {items.map((item) => (
                <li key={item.id}>
                  {item.href ? (
                    <NavigationDirectLink item={item} pathname={pathname} />
                  ) : (
                    <NavigationDropdown
                      item={item}
                      pathname={pathname}
                      open={menuOpen(item.id)}
                      onToggle={() => toggleMenu(item.id)}
                      onClose={closeMenu}
                    />
                  )}
                </li>
              ))}
            </ul>
          </nav>
        )}

        <div className="flex shrink-0 items-center gap-2 xl:gap-3 min-[1840px]:gap-2 min-[2400px]:gap-3">
          <AudioControls />
          {onOpenAppearance && (
            <Button
              type="button"
              aria-label={t('nav.appearance')}
              title={t('nav.appearanceTitle')}
              onClick={(event) => onOpenAppearance(event.currentTarget)}
              className={`${identity ? 'hidden xl:inline-flex' : 'inline-flex'} size-11 items-center justify-center rounded-[10px] border border-sand-500/40 text-sand-100 hover:border-spice-400 hover:text-spice-300`}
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
                  onClick={(event) => onOpenCommands(event.currentTarget)}
                  className="hidden size-11 items-center justify-center rounded-[10px] border border-[var(--theme-header-border)]/50 font-mono text-sm text-sand-100 hover:text-spice-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-spice-300 xl:inline-flex"
                >
                  ⌘K
                </Button>
              )}
              {/* Below the desktop bar the primary navigation is hidden, so Home stays one tap away. */}
              <Link
                href="/"
                aria-label={t('nav.home')}
                aria-current={homeActive ? 'page' : undefined}
                data-current={homeActive ? 'true' : undefined}
                className="inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-[10px] border border-[var(--theme-header-border)]/50 px-3 text-xs font-bold uppercase tracking-[0.2em] text-sand-100 transition-colors hover:border-spice-400 hover:text-spice-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spice-300 data-[current=true]:border-spice-400 data-[current=true]:text-spice-300 xl:hidden"
              >
                <HomeIcon className="size-5" />
                <span className="hidden md:inline">{t('nav.home')}</span>
              </Link>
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
              <div className="hidden xl:block">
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
                  footer={
                    <form action={signOutAction}>
                      <Button
                        type="submit"
                        role="menuitem"
                        className="flex w-full items-center gap-3 border-l-2 border-transparent px-3 py-3 text-left text-sm font-bold text-sand-200 hover:border-spice-400 hover:bg-spice-500/6 hover:text-spice-300"
                      >
                        <SignOutIcon className="size-[18px]" />
                        {t('nav.signOut')}
                      </Button>
                    </form>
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
              onClick={() => setMobileFor(mobileOpen ? null : pathname)}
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
          triggerRef={mobileTriggerRef}
          onOpenAppearance={
            onOpenAppearance
              ? () => {
                  closeMobile();
                  const target = mobileTriggerRef.current;
                  requestAnimationFrame(() => onOpenAppearance(target ?? undefined));
                }
              : undefined
          }
          onOpenCommands={
            onOpenCommands
              ? () => {
                  closeMobile();
                  const target = mobileTriggerRef.current;
                  requestAnimationFrame(() => onOpenCommands(target ?? undefined));
                }
              : undefined
          }
        />
      )}
    </header>
  );
}
