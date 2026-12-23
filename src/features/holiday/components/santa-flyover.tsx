'use client';
import { useEffect, useRef, useState } from 'react';
import { onReducedMotionChange, prefersReducedMotion } from '../../../lib/ui/motion';
import { nextFlightDelayMs, santaFlight, type SantaFlight } from '../santa-flight';

const FIRST_FLIGHT_MS = 4000;
const sleighWidth = () => (window.innerWidth < 768 ? 170 : 260);
const ELF_COLORS = { green: '#2faa62', red: '#e23b4a', blue: '#4a9be0' };

/** Three reindeer and the sleigh, facing right. An elf, when drawn, rises from behind the sleigh. */
function Sleigh({ flight }: { flight: SantaFlight }) {
  const elf = flight.elf;
  return (
    <svg viewBox="0 -8 220 60" fill="#d9b36c" stroke="#d9b36c" focusable="false">
      {elf && (
        <g
          className="santa-elf"
          data-gesture={elf.gesture}
          style={{ animationDelay: `${elf.delayMs}ms` }}
          stroke="none"
        >
          <path d="M11 24v-7q5-4 10 0v7z" fill={ELF_COLORS[elf.color]} />
          <circle cx="16" cy="12" r="4.6" fill="#f2c9a0" />
          <path d="M11 11l-3-1 3 4zM21 11l3-1-3 4z" fill="#f2c9a0" />
          <path d="M11 10q4-11 12-8l-2 2q1 3 0 6z" fill={ELF_COLORS[elf.color]} />
          <circle cx="23" cy="2" r="1.8" fill="#ffd166" />
          <circle cx="14.4" cy="12" r="0.8" fill="#2b1c10" />
          <circle cx="17.8" cy="12" r="0.8" fill="#2b1c10" />
          <path className="santa-elf-arm" d="M20 19l6-6" stroke={ELF_COLORS[elf.color]} strokeWidth="2.6" />
        </g>
      )}
      <path d="M8 24q2 14 18 14h26q8 0 10-9l-12 1q-6 0-8-7l-5-9q-4 8-13 8T8 24z" />
      <path d="M6 44h48q10 0 10-9M18 38v6m26-6v6" fill="none" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M13 29q18 7 41 2" fill="none" stroke="#e23b4a" strokeWidth="2" />
      <circle cx="36" cy="11" r="5" />
      <path d="M31 8q4-9 13-3l-9 5z" fill="#ff4d5e" stroke="none" />
      <circle cx="44.5" cy="5" r="2" fill="#f4f8ff" stroke="none" />
      <path d="M44 20Q100 34 170 28" fill="none" strokeWidth="1" />
      {[68, 118, 166].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <ellipse cx="20" cy="30" rx="13" ry="6" />
          <path d="M29 28L37 16l7 1 2 4-7 2-5 9z" />
          <path d="M37 16l-3-10m1 4l-5-3m9 8l3-11m-2 5l5-2" fill="none" strokeWidth="1.6" />
          <path d="M11 33L3 44m12-9l-2 11m16-12l6 10m-2-13l12 6" fill="none" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      ))}
      <circle cx="212" cy="21" r="2.6" fill="#ff4d5e" stroke="none" />
    </svg>
  );
}

/**
 * Santa crosses the screen now and then on a different path each time. The sky is a manual popover, so it sits in the
 * browser's top layer above the page, its panels and open dialogs, and it never takes a click. Only shown with the
 * Christmas look, and not at all when motion is reduced.
 */
export function SantaFlyover() {
  const sky = useRef<HTMLDivElement>(null);
  const flyer = useRef<HTMLDivElement>(null);
  const [allowed, setAllowed] = useState(false);
  const [flight, setFlight] = useState<(SantaFlight & { id: number; width: number }) | null>(null);

  useEffect(() => {
    const check = () => setAllowed(!prefersReducedMotion());
    check();
    return onReducedMotionChange(check);
  }, []);

  // Launch the next flight after a pause; a hidden tab waits instead of flying unseen.
  useEffect(() => {
    if (!allowed || flight) return;
    let timer: ReturnType<typeof setTimeout>;
    const launch = () => {
      if (document.hidden) {
        timer = setTimeout(launch, FIRST_FLIGHT_MS);
        return;
      }
      const width = sleighWidth();
      const viewport = { width: document.documentElement.clientWidth, height: window.innerHeight };
      setFlight({ ...santaFlight(Math.random, viewport, width), id: Date.now(), width });
    };
    timer = setTimeout(launch, sky.current?.dataset.flown ? nextFlightDelayMs(Math.random) : FIRST_FLIGHT_MS);
    return () => clearTimeout(timer);
  }, [allowed, flight]);

  useEffect(() => {
    const layer = sky.current;
    const element = flyer.current;
    if (!allowed || !flight || !layer || !element) return;
    layer.dataset.flown = 'true';
    const raise = () => {
      if (typeof layer.showPopover !== 'function') return;
      if (layer.matches(':popover-open')) layer.hidePopover();
      layer.showPopover();
    };
    raise();
    // A dialog opened mid-flight would cover the sleigh, so the sky moves back to the top of the top layer.
    const dialogs = new MutationObserver((changes) => {
      if (changes.some((change) => change.target instanceof HTMLDialogElement && change.target.open)) raise();
    });
    dialogs.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });
    const animation = element.animate(
      flight.points.map((point) => ({
        transform: `translate3d(${point.x}px, ${point.y}px, 0) rotate(${point.tilt}deg)`,
      })),
      { duration: flight.durationMs, easing: 'linear', fill: 'both' },
    );
    animation.onfinish = () => setFlight(null);
    return () => {
      dialogs.disconnect();
      animation.onfinish = null;
      animation.cancel();
      if (typeof layer.hidePopover === 'function' && layer.matches(':popover-open')) layer.hidePopover();
    };
  }, [allowed, flight]);

  return (
    <div ref={sky} className="santa-sky" popover="manual" aria-hidden="true">
      {allowed && flight && (
        <div ref={flyer} key={flight.id} className="santa-flyer" style={{ width: flight.width }}>
          <div style={{ transform: flight.direction === -1 ? 'scaleX(-1)' : undefined }}>
            <Sleigh flight={flight} />
          </div>
        </div>
      )}
    </div>
  );
}
