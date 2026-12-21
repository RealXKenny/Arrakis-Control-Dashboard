'use client';
import { Button } from '../ui/button';

import { NavigationLink as Link } from './navigation-link';
import { type RefObject, useEffect, useRef } from 'react';
import { containTabFocus, restoreFocus } from '../../lib/ui/focus';
import { lockPageScroll } from '../../lib/ui/scroll-lock';
import { menuItemClass } from '../ui/control-styles';
import type { NavIdentity } from '../../features/auth/identity';
import { Avatar } from './avatar';
import { signOutAction } from '../../features/auth/actions';
import { ChevronDownIcon, CloseIcon, SignOutIcon } from '../icons';
import { NavigationGlyph } from './navigation-menu';
import { isNavigationActive, NOTIFICATION_ITEMS, SIGN_IN_HREF, type NavigationItem } from './nav-config';
import { useNavigationText, usePhrase, useT } from '../../lib/i18n/context';
import { localizeNavigation } from '../../lib/i18n/navigation';

function MobileLink({
  item,
  pathname,
  onNavigate,
}: {
  item: NavigationItem;
  pathname: string;
  onNavigate: () => void;
}) {
  if (!item.href) return null;
  const active = isNavigationActive(pathname, item);
  return (
    <Link
      href={item.href}
      aria-current={active ? 'page' : undefined}
      onClick={onNavigate}
      className={menuItemClass({ active, layout: 'drawer' })}
    >
      <NavigationGlyph icon={item.icon} className="size-4 text-spice-400" />
      <span className="flex-1">{item.label}</span>
      {item.badge && <span className="font-mono text-xs text-spice-300">{item.badge}</span>}
    </Link>
  );
}

function MobileGroup({
  item,
  pathname,
  onNavigate,
}: {
  item: NavigationItem;
  pathname: string;
  onNavigate: () => void;
}) {
  if (item.href) return <MobileLink item={item} pathname={pathname} onNavigate={onNavigate} />;
  return (
    <section className="mobile-nav-group" aria-label={item.label}>
      <h3 className="mobile-nav-subheading">{item.label}</h3>
      <div className="mobile-nav-grid">
        {(item.children ?? []).map((child) => (
          <MobileGroup key={child.id} item={child} pathname={pathname} onNavigate={onNavigate} />
        ))}
      </div>
    </section>
  );
}

/** One collapsible section per top-level category; the section holding the current page starts open. */
function MobileCategory({
  item,
  pathname,
  onNavigate,
}: {
  item: NavigationItem;
  pathname: string;
  onNavigate: () => void;
}) {
  const active = isNavigationActive(pathname, item);
  return (
    <details className="mobile-nav-category" open={active || undefined}>
      <summary className="mobile-nav-summary" data-current={active ? 'true' : undefined}>
        <NavigationGlyph icon={item.icon} className="size-5 text-spice-400" />
        <h2 className="flex-1">{item.label}</h2>
        <ChevronDownIcon className="mobile-nav-chevron size-4 text-sand-400" />
      </summary>
      <div className="mobile-nav-panel">
        {(item.children ?? []).map((child) => (
          <MobileGroup key={child.id} item={child} pathname={pathname} onNavigate={onNavigate} />
        ))}
      </div>
    </details>
  );
}

export function MobileNavigation({
  items,
  pathname,
  identity,
  onClose,
  triggerRef,
  onOpenCommands,
  onOpenAppearance,
  onOpenTour,
}: {
  items: readonly NavigationItem[];
  pathname: string;
  identity: NavIdentity | null;
  onClose: () => void;
  triggerRef: RefObject<HTMLButtonElement | null>;
  onOpenCommands?: () => void;
  onOpenAppearance?: () => void;
  /** Starts the dashboard tour (#121). */
  onOpenTour?: () => void;
}) {
  const navigationText = useNavigationText();
  const t = useT();
  const tr = usePhrase();
  const drawer = useRef<HTMLDivElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const unlockScroll = lockPageScroll(document.body);
    const trigger = triggerRef.current;
    close.current?.focus();
    const keydown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }
      containTabFocus(event, drawer.current);
    };
    document.addEventListener('keydown', keydown);
    return () => {
      unlockScroll();
      document.removeEventListener('keydown', keydown);
      restoreFocus(trigger);
    };
  }, [onClose, triggerRef]);

  return (
    <div className="fixed inset-0 z-[80] xl:hidden">
      <Button
        type="button"
        aria-label={t('nav.closeNavigation')}
        onClick={onClose}
        className="absolute inset-0 bg-black/70 motion-safe:animate-[nav-backdrop-enter_180ms_ease-out]"
      />
      <div
        ref={drawer}
        tabIndex={-1}
        id="mobile-nav"
        role="dialog"
        aria-modal="true"
        aria-label={t('nav.navigation')}
        className="absolute inset-y-0 right-0 flex w-[min(100vw,42rem)] flex-col border-l border-[var(--theme-border)] bg-[var(--theme-menu)] shadow-[-20px_0_50px_rgb(0_0_0/0.5)] motion-safe:animate-[nav-drawer-enter_180ms_ease-out]"
      >
        <div className="flex h-20 shrink-0 items-center justify-between border-b border-[var(--theme-header-border)]/60 px-4">
          <span className="font-mono text-[0.625rem] font-bold uppercase tracking-[0.24em] text-[#C8A46A]">
            {t('nav.explore')}
          </span>
          <Button
            ref={close}
            type="button"
            aria-label={t('nav.closeMenu')}
            onClick={onClose}
            className="inline-flex size-11 items-center justify-center rounded-[10px] border border-sand-200/15 text-sand-100 hover:border-spice-400"
          >
            <CloseIcon className="size-5" />
          </Button>
        </div>
        <div className="flex-1 overflow-y-auto pb-6">
          <nav aria-label={t('nav.mobile')} className="p-3">
            <h2 className="mobile-nav-heading">{t('nav.playerTools')}</h2>
            <div className="mobile-nav-grid">
              {items
                .filter((item) => item.href)
                .map((item) => (
                  <MobileLink key={item.id} item={item} pathname={pathname} onNavigate={onClose} />
                ))}
            </div>
            <div className="mt-4 space-y-2">
              {items
                .filter((item) => !item.href)
                .map((item) => (
                  <MobileCategory key={item.id} item={item} pathname={pathname} onNavigate={onClose} />
                ))}
            </div>
          </nav>
          {(onOpenCommands || onOpenAppearance || onOpenTour) && (
            <div className="mobile-nav-tools border-t border-[var(--theme-border)] p-3">
              {onOpenCommands && (
                <Button type="button" onClick={onOpenCommands} className="mobile-nav-tool">
                  {t('nav.search')}
                </Button>
              )}
              {onOpenAppearance && (
                <Button type="button" onClick={onOpenAppearance} className="mobile-nav-tool">
                  {t('nav.appearanceTitle')}
                </Button>
              )}
              {onOpenTour && (
                <Button type="button" onClick={onOpenTour} className="mobile-nav-tool">
                  {tr('Take the tour')}
                </Button>
              )}
            </div>
          )}
          {identity && (
            <section aria-labelledby="mobile-notifications" className="border-t border-[var(--theme-border)] p-3">
              <h2 id="mobile-notifications" className="px-3 py-2 text-[0.625rem] tracking-[0.2em] text-[#C8A46A]">
                {t('nav.notifications')}
              </h2>
              {localizeNavigation(NOTIFICATION_ITEMS, navigationText).map((item) => (
                <MobileLink key={item.id} item={item} pathname={pathname} onNavigate={onClose} />
              ))}
            </section>
          )}
          <section aria-labelledby="mobile-account" className="border-t border-[var(--theme-border)] p-3">
            <h2 id="mobile-account" className="px-3 py-2 text-[0.625rem] tracking-[0.2em] text-[#C8A46A]">
              {t('nav.account')}
            </h2>
            {identity ? (
              <div className="space-y-1">
                <div className="flex items-center gap-3 px-3 py-3">
                  <Avatar identity={identity} />
                  <span className="truncate text-sm font-bold text-sand-100">{identity.ign}</span>
                </div>
                <MobileLink
                  item={{
                    id: 'mobile-profile',
                    label: t('nav.characterProfile'),
                    href: '/character',
                    icon: 'character',
                    order: 10,
                  }}
                  pathname={pathname}
                  onNavigate={onClose}
                />
                <form action={signOutAction} className="pt-2">
                  <Button
                    type="submit"
                    className="flex min-h-12 w-full items-center gap-3 rounded-xl border border-sand-200/15 px-3 text-sm font-bold text-sand-100 hover:border-spice-400 hover:text-spice-300"
                  >
                    <SignOutIcon className="size-4" />
                    {t('nav.signOut')}
                  </Button>
                </form>
              </div>
            ) : (
              <Link href={SIGN_IN_HREF} prefetch={false} onClick={onClose} className="btn btn-primary w-full">
                {t('nav.signIn')}
              </Link>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
