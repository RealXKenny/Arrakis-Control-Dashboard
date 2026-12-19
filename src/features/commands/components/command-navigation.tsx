'use client';
import { useCallback, useEffect, useState } from 'react';
import type { NavIdentity } from '../../auth/identity';
import { TopNavigation } from '../../../components/navigation/top-navigation';
import dynamic from 'next/dynamic';

/**
 * The palette (route search, asset lookup, its zod schemas and freshness model) is only needed
 * after Ctrl/Command+K or the search button, yet this component sits in the root layout and so
 * in every page's first-load JavaScript. Loading it on first open keeps it out of that bundle
 * (#137). `ssr: false` is safe because the palette never renders on the server: it only mounts
 * while `open` is true, which starts false.
 */
const CommandPalette = dynamic(() => import('./command-palette').then((module) => module.CommandPalette), {
  ssr: false,
});
/** Starts the palette download early (pointer over or focus on the search button) so opening feels instant. */
const preloadPalette = () => void import('./command-palette').catch(() => {});

export function CommandNavigation({
  identity,
  onOpenAppearance,
  onOpenTour,
}: {
  identity: NavIdentity | null;
  onOpenAppearance?: (opener?: HTMLElement) => void;
  onOpenTour?: (opener?: HTMLElement) => void;
}) {
  const [open, setOpen] = useState(false);
  const [opener, setOpener] = useState<HTMLElement | null>(null);
  const openPalette = useCallback((target?: HTMLElement) => {
    setOpener(target ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null));
    setOpen(true);
  }, []);
  const close = useCallback(() => setOpen(false), []);
  useEffect(() => {
    if (!identity) return;
    document.documentElement.dataset.commandPalette = 'ready';
    const keydown = (event: KeyboardEvent) => {
      // Holding the modifier is the first half of the shortcut: fetch the palette before K arrives.
      if (event.key === 'Control' || event.key === 'Meta') preloadPalette();
      if (
        event.defaultPrevented ||
        event.isComposing ||
        event.repeat ||
        event.altKey ||
        !(event.ctrlKey || event.metaKey) ||
        event.key.toLowerCase() !== 'k'
      )
        return;
      const target = event.target instanceof Element ? event.target : null;
      if (
        !open &&
        (target?.closest('input, textarea, select, [role="textbox"], [role="dialog"], dialog[open]') ||
          (target instanceof HTMLElement && target.isContentEditable))
      )
        return;
      event.preventDefault();
      if (open) close();
      else openPalette();
    };
    document.addEventListener('keydown', keydown);
    return () => {
      document.removeEventListener('keydown', keydown);
      delete document.documentElement.dataset.commandPalette;
    };
  }, [identity, open, close, openPalette]);
  return (
    <>
      <TopNavigation
        identity={identity}
        onOpenCommands={identity ? openPalette : undefined}
        onPreloadCommands={identity ? preloadPalette : undefined}
        onOpenAppearance={onOpenAppearance}
        onOpenTour={onOpenTour}
      />
      {identity && open && <CommandPalette onClose={close} returnFocus={opener} />}
    </>
  );
}
