'use client';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { Button } from '../../../components/ui/button';
import { AppLink } from '../../../components/ui/app-link';
import { usePhrase } from '../../../lib/i18n/context';
import { containTabFocus } from '../../../lib/ui/focus';
import { targetSelector, TOUR_STEPS, type TourOutcome } from '../steps';

/**
 * The first-visit tour itself (#121), loaded on demand by `tour-navigation.tsx` so it never weighs on first load.
 *
 * A modal dialog walks through {@link TOUR_STEPS}. When a step's target is on screen (a sidebar link on desktop, a top
 * bar control), a spotlight ring is drawn around it and the card sits beside it; otherwise the card is centred. The
 * spotlight is purely visual (`pointer-events: none`, `aria-hidden`): the dialog stays the only interactive layer, so
 * focus, Tab wrapping and Escape behave like every other dialog on the dashboard.
 *
 * Keyboard: Right/Left arrows step forward/back, Escape skips, Tab stays inside the card.
 */

type Rect = { top: number; left: number; width: number; height: number };
const PAD = 6;
const GAP = 16;
const CARD_WIDTH = 384;

/** The first target of the step that is rendered and has a size (hidden sidebar on phones has none). */
function findTarget(targets: readonly string[] | undefined): Rect | null {
  for (const target of targets ?? []) {
    const selector = targetSelector(target);
    if (!selector) continue;
    const found = document.querySelector(selector);
    // A `display: contents` wrapper (the bell's) has no box of its own: measure the control inside it.
    const element =
      found instanceof HTMLElement && getComputedStyle(found).display === 'contents' ? found.firstElementChild : found;
    if (!(element instanceof HTMLElement)) continue;
    const box = element.getBoundingClientRect();
    if (box.width < 1 || box.height < 1) continue;
    if (box.bottom < 0 || box.right < 0 || box.top > innerHeight || box.left > innerWidth) {
      // Sidebar links further down can be scrolled out of the sidebar's own view: bring them in, then measure again.
      element.scrollIntoView({ block: 'nearest' });
      const moved = element.getBoundingClientRect();
      if (moved.bottom < 0 || moved.top > innerHeight) continue;
      return { top: moved.top, left: moved.left, width: moved.width, height: moved.height };
    }
    return { top: box.top, left: box.left, width: box.width, height: box.height };
  }
  return null;
}

/** Beside the target when there is room (right, then below, then left), always inside the viewport. */
function cardPosition(rect: Rect | null, cardHeight: number): CSSProperties | undefined {
  if (!rect) return undefined;
  const width = Math.min(CARD_WIDTH, innerWidth - 2 * GAP);
  const clampTop = (top: number) => Math.max(GAP, Math.min(top, innerHeight - cardHeight - GAP));
  const clampLeft = (left: number) => Math.max(GAP, Math.min(left, innerWidth - width - GAP));
  if (rect.left + rect.width + PAD + GAP + width <= innerWidth - GAP)
    return { top: clampTop(rect.top - PAD), left: rect.left + rect.width + PAD + GAP, width };
  if (rect.top + rect.height + PAD + GAP + cardHeight <= innerHeight - GAP)
    return { top: rect.top + rect.height + PAD + GAP, left: clampLeft(rect.left + rect.width - width), width };
  if (rect.left - PAD - GAP - width >= GAP)
    return { top: clampTop(rect.top - PAD), left: rect.left - PAD - GAP - width, width };
  return undefined;
}

export function TourDialog({
  startAt = 0,
  onClose,
}: {
  startAt?: number;
  /** Called once, with how the member left and the step they were on. */
  onClose: (outcome: TourOutcome, step: number) => void;
}) {
  const tr = usePhrase();
  const [index, setIndex] = useState(() => Math.max(0, Math.min(startAt, TOUR_STEPS.length - 1)));
  const [rect, setRect] = useState<Rect | null>(null);
  const [cardHeight, setCardHeight] = useState(0);
  const card = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const closed = useRef(false);
  const step = TOUR_STEPS[index];
  const last = index === TOUR_STEPS.length - 1;

  const finish = useCallback(
    (outcome: TourOutcome) => {
      // Escape and a click can land in the same frame; report the ending exactly once.
      if (closed.current) return;
      closed.current = true;
      onClose(outcome, index);
    },
    [index, onClose],
  );
  const go = useCallback((next: number) => setIndex(Math.max(0, Math.min(next, TOUR_STEPS.length - 1))), []);

  // Measure the target for this step, and again whenever the page moves under it (resize, scroll, navigation
  // replacing the sidebar). Layout effect, so the first paint of a step already has its spotlight in place.
  useLayoutEffect(() => {
    let frame = 0;
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        setRect(findTarget(step.targets));
        setCardHeight(card.current?.offsetHeight ?? 0);
      });
    };
    measure();
    addEventListener('resize', measure);
    addEventListener('scroll', measure, true);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener('resize', measure);
      removeEventListener('scroll', measure, true);
    };
  }, [step]);

  // Each step announces itself: focus moves to its heading, which screen readers read with the dialog's name.
  useEffect(() => {
    heading.current?.focus();
  }, [index]);

  useEffect(() => {
    const keydown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        finish('skipped');
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        if (last) finish('completed');
        else go(index + 1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        go(index - 1);
      } else containTabFocus(event, card.current);
    };
    document.addEventListener('keydown', keydown);
    return () => document.removeEventListener('keydown', keydown);
  }, [finish, go, index, last]);

  const position = cardPosition(rect, cardHeight);
  const spotlight: CSSProperties | undefined = rect
    ? { top: rect.top - PAD, left: rect.left - PAD, width: rect.width + 2 * PAD, height: rect.height + 2 * PAD }
    : undefined;

  return (
    <div className="fixed inset-0 z-[120]" data-tour-open>
      {/* Blocks the page while the tour is open; the dim comes from the spotlight's shadow or, without one, here. */}
      <div className={`absolute inset-0 ${spotlight ? '' : 'bg-black/60'}`} aria-hidden="true" />
      {spotlight ? (
        <div
          aria-hidden="true"
          data-tour-spotlight
          className="pointer-events-none fixed rounded-[12px] border-2 border-spice-400 shadow-[0_0_0_9999px_rgb(0_0_0/0.6)] motion-safe:transition-all motion-safe:duration-200"
          style={spotlight}
        />
      ) : null}
      <div
        ref={card}
        role="dialog"
        aria-modal="true"
        aria-labelledby="tour-step-title"
        aria-describedby="tour-step-body"
        data-tour-step={step.id}
        className={`fixed max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-xl border border-sand-500/60 bg-obsidian-900 p-5 text-sand-100 shadow-raised ${
          position ? '' : 'left-1/2 top-1/2 w-[min(28rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2'
        }`}
        style={position}
      >
        <p className="font-mono text-[0.6875rem] font-bold uppercase tracking-[0.2em] text-[#C8A46A]">
          {tr('Dashboard tour')} · {tr('Step')} {index + 1} {tr('of')} {TOUR_STEPS.length}
        </p>
        <h2
          ref={heading}
          id="tour-step-title"
          tabIndex={-1}
          className="mt-2 text-lg font-bold text-sand-50 outline-none"
        >
          {tr(step.title)}
        </h2>
        <p id="tour-step-body" className="mt-2 text-sm leading-6 text-sand-200">
          {tr(step.body)}
        </p>
        {step.href ? (
          <AppLink
            href={step.href}
            prefetch={false}
            className="mt-3 inline-block text-sm font-bold text-spice-300 underline"
          >
            {tr('Open this page')}
          </AppLink>
        ) : null}
        <div className="mt-4 h-1 overflow-hidden rounded-full bg-sand-500/20" aria-hidden="true">
          <div className="h-full bg-spice-400" style={{ width: `${((index + 1) / TOUR_STEPS.length) * 100}%` }} />
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          {last ? (
            <span />
          ) : (
            <Button type="button" variant="ghost" onClick={() => finish('skipped')}>
              {tr('Skip tour')}
            </Button>
          )}
          <span className="flex gap-2">
            {index > 0 ? (
              <Button type="button" variant="secondary" onClick={() => go(index - 1)}>
                {tr('Back')}
              </Button>
            ) : null}
            <Button type="button" variant="primary" onClick={() => (last ? finish('completed') : go(index + 1))}>
              {last ? tr('Finish') : tr('Next')}
            </Button>
          </span>
        </div>
      </div>
    </div>
  );
}
