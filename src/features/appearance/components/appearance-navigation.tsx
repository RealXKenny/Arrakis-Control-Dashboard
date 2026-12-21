'use client';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { Button } from '../../../components/ui/button';

import { Component, useCallback, useEffect, useState, type ComponentType, type ReactNode } from 'react';
import type { NavIdentity } from '../../auth/identity';
import { CommandNavigation } from '../../commands/components/command-navigation';
import { appearanceKey, appearanceCacheKey, ownedColorProperties } from '../keys';
type PanelProps = { onClose: () => void; opener: HTMLElement | null };
class AppearanceBoundary extends Component<{ children: ReactNode; onReset: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <div
        role="alert"
        aria-label="Appearance recovery"
        className="fixed inset-x-4 top-24 z-[100] rounded-xl border border-sand-500 bg-obsidian-900 p-6 text-sand-100"
      >
        <Phrase>{'Appearance controls could not open. Your dashboard remains available.'}</Phrase>{' '}
        <Button className="btn btn-secondary" onClick={this.props.onReset}>
          <Phrase>{'Reset appearance and close'}</Phrase>
        </Button>
      </div>
    ) : (
      this.props.children
    );
  }
}
export function AppearanceNavigation({
  identity,
  onOpenTour,
}: {
  identity: NavIdentity | null;
  /** Starts the dashboard tour (#121); passed through to the account menu and the mobile drawer. */
  onOpenTour?: (opener?: HTMLElement) => void;
}) {
  const tr = usePhrase();
  const [Panel, setPanel] = useState<ComponentType<PanelProps> | null>(null);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');
  const [opener, setOpener] = useState<HTMLElement | null>(null);
  const close = useCallback(() => {
    setOpen(false);
    setError('');
    opener?.focus();
  }, [opener]);
  const openAppearance = useCallback((target?: HTMLElement) => {
    setOpener(target ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null));
    setOpen(true);
    setError('');
    void import('./theme-panel')
      .then((module) => setPanel(() => module.ThemePanel))
      .catch(() => setError('Appearance controls could not load. Retry or restore Default.'));
  }, []);
  useEffect(() => {
    let active = true;
    const restore = () => {
      try {
        if (!localStorage.getItem(appearanceKey) && !document.documentElement.dataset.appearance) {
          document.documentElement.dataset.appearanceReady = 'default';
          return;
        }
      } catch {
        if (!document.documentElement.dataset.appearance) {
          document.documentElement.dataset.appearanceReady = 'default';
          return;
        }
      }
      void import('../storage')
        .then((module) => {
          if (active) {
            module.restoreAppearance();
            document.documentElement.dataset.appearanceReady = 'ready';
          }
        })
        .catch(() => {});
    };
    restore();
    const sync = (event: StorageEvent) => {
      if (event.key === appearanceKey || event.key === null) restore();
    };
    window.addEventListener('storage', sync);
    return () => {
      active = false;
      window.removeEventListener('storage', sync);
    };
  }, []);
  function reset() {
    ownedColorProperties.forEach((name) => document.documentElement.style.removeProperty(name));
    document.documentElement.style.removeProperty('color-scheme');
    delete document.documentElement.dataset.appearance;
    try {
      localStorage.removeItem(appearanceKey);
      localStorage.removeItem(appearanceCacheKey);
    } catch {
      /* Page-local reset still works. */
    }
    close();
    // storage.ts (and the zod-backed model) load on demand so the layout bundle stays without zod.
    void import('../storage').then((module) => module.saveAppearance(module.defaultAppearance())).catch(() => {});
    opener?.focus();
  }
  return (
    <>
      <CommandNavigation identity={identity} onOpenAppearance={openAppearance} onOpenTour={onOpenTour} />
      {open && error && (
        <div
          role="alert"
          aria-label={tr('Appearance recovery')}
          className="fixed inset-x-4 top-24 z-[100] rounded-xl border border-sand-500 bg-obsidian-900 p-6 text-sand-100"
        >
          <p>{error}</p>
          <Button className="btn btn-secondary" onClick={() => openAppearance(opener ?? undefined)}>
            <Phrase>{'Retry appearance controls'}</Phrase>
          </Button>
          <Button className="btn btn-secondary" onClick={reset}>
            <Phrase>{'Reset appearance and close'}</Phrase>
          </Button>
          <Button className="btn btn-secondary" onClick={close}>
            <Phrase>{'Close appearance notice'}</Phrase>
          </Button>
        </div>
      )}
      {open && !error && !Panel && (
        <p
          role="status"
          className="fixed right-4 top-24 z-[100] rounded-xl border border-sand-500 bg-obsidian-900 p-4 text-sand-100"
        >
          <Phrase>{'Loading appearance controls…'}</Phrase>
        </p>
      )}
      {open && Panel && !error && (
        <AppearanceBoundary onReset={reset}>
          <Panel opener={opener} onClose={close} />
        </AppearanceBoundary>
      )}
    </>
  );
}
