'use client';
import { Button } from '../ui/button';

import { NavigationLink as Link } from './navigation-link';
import { type KeyboardEvent, type ReactNode, type SVGProps, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  AssetsIcon,
  BankIcon,
  BaseIcon,
  BroadcastIcon,
  CalendarIcon,
  CasinoIcon,
  CharacterIcon,
  ChatIcon,
  ChevronDownIcon,
  FlagIcon,
  GiftIcon,
  GuildIcon,
  HelpIcon,
  HomeIcon,
  LockIcon,
  MapIcon,
  MarketIcon,
  MoreIcon,
  PortalIcon,
  PreviewIcon,
  PulseIcon,
  RoadmapIcon,
  StorageIcon,
  TrophyIcon,
  UploadIcon,
  VehicleIcon,
} from '../icons';
import { isNavigationActive, type NavigationIcon, type NavigationItem } from './nav-config';
import { menuItemClass } from '../ui/control-styles';
import { useT } from '../../lib/i18n/context';
import { prefersReducedMotion } from '../../lib/ui/motion';

const ICONS: Record<NavigationIcon, (props: SVGProps<SVGSVGElement>) => ReactNode> = {
  assets: AssetsIcon,
  bank: BankIcon,
  bases: BaseIcon,
  calendar: CalendarIcon,
  casino: CasinoIcon,
  character: CharacterIcon,
  chat: ChatIcon,
  changelog: BroadcastIcon,
  events: FlagIcon,
  gift: GiftIcon,
  guilds: GuildIcon,
  help: HelpIcon,
  holdings: BaseIcon,
  home: HomeIcon,
  map: MapIcon,
  market: MarketIcon,
  more: MoreIcon,
  portal: PortalIcon,
  preview: PreviewIcon,
  privacy: LockIcon,
  report: FlagIcon,
  roadmap: RoadmapIcon,
  storage: StorageIcon,
  status: PulseIcon,
  trophy: TrophyIcon,
  upload: UploadIcon,
  vehicles: VehicleIcon,
};

export function NavigationGlyph({ icon, className = 'size-4' }: { icon?: NavigationIcon; className?: string }) {
  if (!icon) return null;
  const Icon = ICONS[icon];
  return <Icon className={`${className} shrink-0`} />;
}

export function NavigationDirectLink({ item, pathname }: { item: NavigationItem; pathname: string }) {
  if (!item.href) return null;
  const active = isNavigationActive(pathname, item);
  return (
    <Link
      href={item.href}
      aria-current={active ? 'page' : undefined}
      data-current={active ? 'true' : undefined}
      className={`command-nav-control relative flex items-center uppercase transition-all duration-200 ${
        item.tabletOverflow ? 'hidden min-[1920px]:flex' : ''
      }`}
    >
      <NavigationGlyph icon={item.icon} className={`size-[18px] ${item.id === 'home' ? '' : 'max-[2399px]:hidden'}`} />
      {item.label}
      {item.badge && <span className="font-mono text-xs text-spice-300">{item.badge}</span>}
    </Link>
  );
}

function NavigationMenuItems({
  menuId,
  items,
  pathname,
  onNavigate,
  overflow = false,
}: {
  menuId: string;
  items: readonly NavigationItem[];
  pathname: string;
  onNavigate: () => void;
  overflow?: boolean;
}) {
  return (
    <ul className="grid gap-0.5 p-2">
      {items.map((item) => {
        const active = isNavigationActive(pathname, item);
        return (
          <li key={item.id} className={overflow && item.tabletOverflow ? 'min-[1920px]:hidden' : undefined}>
            {item.href ? (
              <Link
                href={item.href}
                role="menuitem"
                aria-current={active ? 'page' : undefined}
                // The name stays the page's label; its one-line description is read as the description.
                aria-labelledby={`${menuId}-${item.id}-label`}
                aria-describedby={item.description ? `${menuId}-${item.id}-detail` : undefined}
                onClick={onNavigate}
                className={menuItemClass({ active })}
              >
                <span className="menu-item-icon" aria-hidden="true">
                  <NavigationGlyph icon={item.icon} className="size-[18px]" />
                </span>
                <span className="min-w-0 flex-1">
                  <span
                    id={`${menuId}-${item.id}-label`}
                    className="flex items-center justify-between gap-3 text-sm font-bold tracking-normal text-sand-50"
                  >
                    {item.label}
                    {item.badge && <span className="font-mono text-xs text-spice-300">{item.badge}</span>}
                  </span>
                  {item.description && (
                    <span
                      id={`${menuId}-${item.id}-detail`}
                      className="mt-0.5 block text-[0.8125rem] leading-5 text-[#A89B87]"
                    >
                      {item.description}
                    </span>
                  )}
                </span>
              </Link>
            ) : (
              <section className="h-full px-3 py-2" aria-label={item.label}>
                <div className="mb-2.5 flex items-center gap-2.5 border-b border-[var(--theme-header-border)]/45 px-2 pb-3 text-xs font-bold uppercase tracking-[0.18em] text-[#C8A46A]">
                  <NavigationGlyph icon={item.icon} className="size-[18px] text-spice-400" />
                  {item.label}
                </div>
                <NavigationMenuItems
                  menuId={menuId}
                  items={item.children ?? []}
                  pathname={pathname}
                  onNavigate={onNavigate}
                  overflow={overflow}
                />
              </section>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function moveFocus(event: KeyboardEvent<HTMLElement>) {
  const items = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('[role="menuitem"]')).filter(
    (item) => item.offsetParent !== null,
  );
  if (!items.length) return;
  const current = items.indexOf(document.activeElement as HTMLElement);
  let next = current;
  if (event.key === 'ArrowDown') next = (current + 1 + items.length) % items.length;
  else if (event.key === 'ArrowUp') next = (current - 1 + items.length) % items.length;
  else if (event.key === 'Home') next = 0;
  else if (event.key === 'End') next = items.length - 1;
  else return;
  event.preventDefault();
  items[next].focus();
}

export function NavigationDropdown({
  item,
  pathname,
  open,
  onToggle,
  onClose,
  extraItems = [],
  suppressActiveOnDesktop = false,
  trigger,
  triggerLabel,
  variant = 'category',
  header,
  footer,
}: {
  item: NavigationItem;
  pathname: string;
  open: boolean;
  onToggle: () => void;
  onClose: () => void;
  extraItems?: readonly NavigationItem[];
  suppressActiveOnDesktop?: boolean;
  trigger?: ReactNode;
  triggerLabel?: string;
  variant?: 'category' | 'utility' | 'account';
  /** Shown above the items, such as who is signed in. */
  header?: ReactNode;
  footer?: ReactNode;
}) {
  const t = useT();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const [focusOnOpen, setFocusOnOpen] = useState(false);
  const [menuOffset, setMenuOffset] = useState(0);
  const [arrowX, setArrowX] = useState<number | null>(null);
  // Stay mounted briefly after closing so the exit animation can play.
  const [rendered, setRendered] = useState(open);
  const items = [...extraItems, ...(item.children ?? [])].sort((a, b) => a.order - b.order);
  const active = isNavigationActive(pathname, { ...item, children: items });
  const category = variant === 'category';
  const links = items.filter((entry) => entry.href);
  const groups = items.filter((entry) => entry.children?.length);
  const columns = groups.length
    ? [
        ...(links.length ? [{ id: `${item.id}-links`, items: links, overflowOnly: false }] : []),
        ...groups.map((group) => ({ id: group.id, items: [group], overflowOnly: Boolean(group.tabletOverflow) })),
      ]
    : Array.from({ length: Math.min(links.length, 2) }, (_, index) => ({
        id: `${item.id}-links-${index}`,
        items: links.slice(index * Math.ceil(links.length / 2), (index + 1) * Math.ceil(links.length / 2)),
        overflowOnly: false,
      }));
  const menuId = `navigation-menu-${item.id}`;

  useLayoutEffect(() => {
    if (!open) return;
    const constrain = () => {
      const element = menu.current;
      const anchor = button.current?.getBoundingClientRect();
      const origin = root.current?.getBoundingClientRect();
      if (!element || !anchor || !origin) return;
      // Layout metrics (offsetLeft/offsetWidth) ignore transforms, so the open animation cannot skew the maths,
      // and the wrapper is never animated. The menu is placed from its trigger, then nudged inside the viewport.
      const width = element.offsetWidth;
      const baseLeft = origin.left + element.offsetLeft;
      // clientWidth excludes a vertical scrollbar, which innerWidth would count as usable space.
      const available = document.documentElement.clientWidth;
      const shifted = -Math.max(0, baseLeft + width - available + 16);
      const next = shifted + Math.max(0, 16 - (baseLeft + shifted));
      setMenuOffset(next);
      const center = anchor.left + anchor.width / 2;
      setArrowX(Math.min(Math.max(center - (baseLeft + next), 20), width - 20));
    };
    constrain();
    window.addEventListener('resize', constrain);
    return () => window.removeEventListener('resize', constrain);
  }, [open]);

  useEffect(() => {
    if (open) {
      setRendered(true);
      return;
    }
    const reduced = prefersReducedMotion();
    const timer = window.setTimeout(() => setRendered(false), reduced ? 0 : 130);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) onClose();
    };
    const escape = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      onClose();
      button.current?.focus();
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [onClose, open]);

  useEffect(() => {
    if (!open || !focusOnOpen) return;
    menu.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
    setFocusOnOpen(false);
  }, [focusOnOpen, open]);

  const triggerClasses =
    variant === 'category'
      ? 'command-nav-control relative uppercase'
      : variant === 'account'
        ? 'command-utility h-12 gap-2.5 rounded-[10px] border border-[var(--theme-header-border)]/45 bg-[var(--theme-menu)] px-2.5 text-sm font-bold hover:border-spice-400/60 min-[2000px]:h-[3.25rem]'
        : 'command-utility size-12 justify-center rounded-[10px] border border-[var(--theme-header-border)]/45 bg-[var(--theme-menu)] text-sand-300 hover:border-spice-400/60 hover:bg-spice-500/6 min-[2000px]:size-[3.25rem]';
  // "Current" (you are on this page) and "open" (this menu is expanded) are separate, visibly different states.
  const showCurrent = variant === 'category' && active && !suppressActiveOnDesktop;
  const showOverflowCurrent = variant === 'category' && active && suppressActiveOnDesktop;

  return (
    <div ref={root} className={`relative ${item.tabletOverflow ? 'hidden min-[1920px]:block' : ''}`}>
      <Button
        ref={button}
        type="button"
        aria-label={triggerLabel}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-current={variant === 'category' && active ? 'page' : undefined}
        data-current={showCurrent ? 'true' : undefined}
        data-overflow-current={showOverflowCurrent ? 'true' : undefined}
        data-open={open ? 'true' : undefined}
        className={`flex items-center transition-all duration-200 ${triggerClasses}`}
        onClick={onToggle}
        onKeyDown={(event) => {
          if (event.key !== 'ArrowDown') return;
          event.preventDefault();
          if (!open) onToggle();
          setFocusOnOpen(true);
        }}
      >
        {trigger ?? (
          <>
            <NavigationGlyph icon={item.icon} className="size-[18px] max-[2399px]:hidden" />
            {item.label}
            <ChevronDownIcon className={`size-4 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
          </>
        )}
      </Button>
      {(open || rendered) && (
        <div
          ref={menu}
          id={menuId}
          role="menu"
          data-state={open ? 'open' : 'closed'}
          inert={open ? undefined : true}
          aria-label={triggerLabel ?? item.label}
          data-align={item.align === 'right' || variant !== 'category' ? 'right' : 'left'}
          onKeyDown={(event) => {
            if (event.key === 'Tab') onClose();
            else moveFocus(event);
          }}
          style={{
            // `translate` moves left- and right-anchored menus alike (a margin is ignored by `right: 0`) and
            // composes with the transform used by the open and close animations.
            translate: `${menuOffset}px 0`,
            ...(arrowX === null ? {} : { ['--menu-arrow-x' as string]: `${arrowX}px` }),
            // Size each category to its groups (intro panel + one 17rem column per group) so small menus stay compact.
            ...(category
              ? { width: `min(${(item.description ? 16 : 0) + columns.length * 17}rem, calc(100vw - 2rem))` }
              : {}),
          }}
          className={`command-menu absolute top-[calc(100%+0.75rem)] z-[70] max-h-[min(76vh,42rem)] overflow-y-auto rounded-xl border border-[#a96d18]/85 bg-[var(--theme-menu)] ${
            item.align === 'right' || variant !== 'category' ? 'right-0' : 'left-0'
          } ${category ? '' : 'w-88 max-w-[calc(100vw-1.5rem)]'}`}
        >
          {header && <div className="border-b border-[var(--theme-header-border)]/45 p-2">{header}</div>}
          {category ? (
            <div className="flex flex-col lg:flex-row">
              {item.description && (
                <div className="command-summary flex shrink-0 flex-col justify-center border-b border-[var(--theme-header-border)]/50 p-6 lg:w-64 lg:border-r lg:border-b-0">
                  <span className="flex size-12 items-center justify-center rounded-xl border border-spice-500/40 bg-spice-500/8 text-spice-300">
                    <NavigationGlyph icon={item.icon} className="size-6" />
                  </span>
                  <p className="mt-5 font-mono text-[0.625rem] uppercase tracking-[0.24em] text-[#C8A46A]">
                    {t('nav.command', { label: item.label })}
                  </p>
                  <h2 className="mt-2 text-2xl tracking-[0.08em] text-sand-50">{item.label}</h2>
                  <p className="mt-3 text-sm leading-6 text-[#A89B87]">{item.description}</p>
                  <div aria-hidden="true" className="mt-6 h-px bg-gradient-to-r from-spice-500/70 to-transparent" />
                </div>
              )}
              <div className="grid min-w-0 flex-1 grid-cols-[repeat(auto-fit,minmax(min(13rem,100%),1fr))]">
                {columns.map((column) => (
                  <div
                    key={column.id}
                    className={`min-w-0 border-l border-[var(--theme-header-border)]/35 py-3 first:border-l-0 ${
                      extraItems.length > 0 && column.overflowOnly ? 'min-[1920px]:hidden' : ''
                    }`}
                  >
                    <NavigationMenuItems
                      menuId={menuId}
                      items={column.items}
                      pathname={pathname}
                      onNavigate={onClose}
                      overflow={extraItems.length > 0}
                    />
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <NavigationMenuItems
              menuId={menuId}
              items={items}
              pathname={pathname}
              onNavigate={onClose}
              overflow={extraItems.length > 0}
            />
          )}
          {footer && <div className="border-t border-[var(--theme-header-border)]/45 p-2">{footer}</div>}
        </div>
      )}
    </div>
  );
}
