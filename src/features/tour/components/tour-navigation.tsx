'use client';
import { useCallback, useEffect, useRef, useState, type ComponentType } from 'react';
import type { NavIdentity } from '../../auth/identity';
import { AppearanceNavigation } from '../../appearance/components/appearance-navigation';
import { restoreFocus } from '../../../lib/ui/focus';
import { OPEN_TOUR_EVENT, type TourOutcome } from '../steps';

type DialogProps = { startAt?: number; onClose: (outcome: TourOutcome, step: number) => void };

/** Lets the page settle (fonts, sidebar, Portal widgets) before the tour measures what it highlights. */
const AUTO_OPEN_DELAY_MS = 600;

/**
 * Root-layout entry of the first-visit tour (#121). It wraps the site navigation so the account menu and the mobile
 * drawer get an `onOpenTour` callback (shared navigation takes callbacks, never feature imports), and it decides
 * when the tour opens by itself:
 *
 * - Signed-in members only, and never inside the Discord Activity (the layout does not render this there).
 * - One `GET /api/v2/tour` per full page load. Client-side navigation keeps this component mounted, so moving
 *   between pages does not ask again, and the tour stays open while a step's "Open this page" link is followed.
 * - It opens only when the server says `autoOpen` (not seen this tour version, `FIRST_VISIT_TOUR` not `off`). Any
 *   failure (Redis down, rate limit, offline) opens nothing: a missed tour can be started from the menu, while one
 *   that keeps popping up cannot be got rid of.
 * - Finishing or skipping records "seen" with `POST /api/v2/tour`. If that fails, the tour still closes, and this tab
 *   will not open it again by itself; the next full page load may.
 *
 * The dialog and its step layout load on demand, so this file is all the tour adds to first-load JavaScript (#137).
 */
export function TourNavigation({ identity }: { identity: NavIdentity | null }) {
  const [Dialog, setDialog] = useState<ComponentType<DialogProps> | null>(null);
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLElement | null>(null);

  const openTour = useCallback((target?: HTMLElement) => {
    opener.current = target ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    setOpen(true);
    void import('./tour-dialog')
      .then((module) => setDialog(() => module.TourDialog))
      // Dev note: if the tour cannot even load, the desert keeps its secrets for now; nothing is stuck open.
      .catch(() => setOpen(false));
  }, []);

  const close = useCallback((outcome: TourOutcome, step: number) => {
    setOpen(false);
    restoreFocus(opener.current);
    void fetch('/api/v2/tour', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ outcome, step }),
      credentials: 'same-origin',
    }).catch(() => undefined);
  }, []);

  // Opened from anywhere else on the page (tests, future help links) through a window event.
  useEffect(() => {
    if (!identity) return;
    const listener = () => openTour();
    addEventListener(OPEN_TOUR_EVENT, listener);
    return () => removeEventListener(OPEN_TOUR_EVENT, listener);
  }, [identity, openTour]);

  useEffect(() => {
    // Runs once per mount (its dependencies never change); a Strict Mode re-run aborts the first request.
    if (!identity) return;
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    fetch('/api/v2/tour', { cache: 'no-store', credentials: 'same-origin', signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((state: unknown) => {
        if (!state || typeof state !== 'object' || (state as { autoOpen?: unknown }).autoOpen !== true) return;
        timer = setTimeout(() => {
          // A member who already opened another dialog (palette, appearance, mobile menu) is not interrupted.
          if (document.querySelector('[aria-modal="true"], dialog[open]')) return;
          openTour(document.body);
        }, AUTO_OPEN_DELAY_MS);
      })
      .catch(() => undefined);
    return () => {
      controller.abort();
      if (timer) clearTimeout(timer);
    };
  }, [identity, openTour]);

  return (
    <>
      <AppearanceNavigation identity={identity} onOpenTour={identity ? openTour : undefined} />
      {open && Dialog ? <Dialog onClose={close} /> : null}
    </>
  );
}
