'use client';
import { useEffect, useRef, useState } from 'react';
import { onReducedMotionChange, prefersReducedMotion } from '../../../lib/ui/motion';
import { nextFlightDelayMs, santaFlight, type SantaFlight } from '../santa-flight';

const FIRST_FLIGHT_MS = 4000;
const sleighWidth = () => (window.innerWidth < 768 ? 170 : 260);
const ELF_COLORS = { green: '#2faa62', red: '#e23b4a', blue: '#4a9be0' };

/** One leg hanging from the hip at the origin, so a rotation swings it from there. */
function Leg({ x, y, pair, far }: { x: number; y: number; pair: 'front' | 'back'; far?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className={`santa-leg santa-leg-${pair}${far ? ' santa-leg-far' : ''}`} fill="none" strokeLinecap="round">
        <path
          d={pair === 'front' ? 'M0 0L2.5 5.5L1.5 11' : 'M0 0L-2.5 5.5L-1 11'}
          stroke={far ? '#6e4424' : '#8a5a31'}
          strokeWidth="2.4"
        />
        <path d={pair === 'front' ? 'M1.6 10.6l.6 1.2' : 'M-1 10.8l.6 1.2'} stroke="#2b1c10" strokeWidth="2.8" />
      </g>
    </g>
  );
}

/** A reindeer facing right, galloping. The lead one has the red nose. */
function Reindeer({ x, step, lead }: { x: number; step: number; lead: boolean }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <g className="santa-deer" style={{ animationDelay: `${-step}ms` }}>
        <g style={{ ['--step' as string]: `${-step}ms` }}>
          <Leg x={13} y={31} pair="back" far />
          <Leg x={29} y={31} pair="front" far />
          <path d="M7 27q-4-4-2-6q3 0 5 4z" fill="#f4ead9" />
          <path d="M8 29q0-7 10-7h9q4-1 6-7l5 2q-1 11-8 15q-9 4-17 1q-5-1-5-4z" fill="#a8703f" />
          <path d="M13 34q8 3 17-2" fill="none" stroke="#e8d3b4" strokeWidth="2" strokeLinecap="round" />
          <Leg x={15} y={33} pair="back" />
          <Leg x={31} y={32} pair="front" />
          <path d="M32 17q0-7 7-6l8 5q1 3-2 4l-8-1q-4 1-5-2z" fill="#a8703f" />
          <path d="M34 12l-5-3q1 4 5 5z" fill="#8a5a31" />
          <path
            d="M36 11q-4-5-2-10m1 5l-5-3m7 7q0-6 5-10m-3 5l5-1"
            fill="none"
            stroke="#e8d3b4"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <circle cx="40.5" cy="14.5" r="1" fill="#2b1c10" />
          <circle cx="47" cy="17.5" r={lead ? 2.6 : 1.5} fill={lead ? '#ff3b4f' : '#2b1c10'} />
          {lead && <circle className="santa-nose-glow" cx="47" cy="17.5" r="5.5" fill="#ff3b4f" />}
          <path d="M30 18q1 8 8 8" fill="none" stroke="#c22636" strokeWidth="2.4" />
          <circle cx="34.5" cy="24.5" r="1.6" fill="#ffd166" />
        </g>
      </g>
    </g>
  );
}

/** Santa, his sleigh and three reindeer, facing right. An elf, when drawn, rises out of the sack. */
function Sleigh({ flight }: { flight: SantaFlight }) {
  const elf = flight.elf;
  return (
    <svg viewBox="0 -8 220 60" focusable="false">
      <g className="santa-dust" fill="#ffd166">
        {[
          [4, 47, 1.4],
          [14, 50, 1],
          [-2, 41, 1.1],
          [24, 49, 0.8],
          [0, 33, 0.9],
        ].map(([cx, cy, r], index) => (
          <circle key={cx} cx={cx} cy={cy} r={r} style={{ animationDelay: `${index * -180}ms` }} />
        ))}
      </g>
      <path d="M49 25Q80 40 101 24T151 24T199 24" fill="none" stroke="#c22636" strokeWidth="1.1" />
      <g className="santa-sleigh">
        <path d="M9 27q-7-9 1-15q6-3 10 1q8-2 9 7l-2 9z" fill="#2f7d4f" />
        <path d="M13 13l-2-5q5 2 8-1q0 4-2 6" fill="#2f7d4f" />
        <rect x="21" y="12" width="8" height="8" rx="1" fill="#4a9be0" />
        <path d="M25 12v8M21 16h8" stroke="#ffd166" strokeWidth="1.2" />
        {elf && (
          <g className="santa-elf" data-gesture={elf.gesture} style={{ animationDelay: `${elf.delayMs}ms` }}>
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
        <path d="M31 30q-2-13 8-14q9 0 9 14z" fill="#d42c3c" />
        <path d="M41 21q6 0 9 4" fill="none" stroke="#d42c3c" strokeWidth="3.6" strokeLinecap="round" />
        <circle cx="50" cy="25.3" r="2" fill="#2b1c10" />
        <circle cx="40" cy="12" r="5" fill="#f2c9a0" />
        <path d="M35 13q0 10 7 9q6-2 4-9q-3 3-6 2t-5-2z" fill="#f4f8ff" />
        <circle cx="42.4" cy="10.8" r="0.8" fill="#2b1c10" />
        <circle cx="45" cy="13" r="1.3" fill="#e8907a" />
        <path d="M34.5 9C35 0 43-1 45.5 8L38 4.5L30 10q1-6 7-7z" fill="#d42c3c" />
        <path d="M34.5 8.5q5-3 11-1" fill="none" stroke="#f4f8ff" strokeWidth="2.6" strokeLinecap="round" />
        <circle cx="29.5" cy="9.5" r="2.4" fill="#f4f8ff" />
        <path d="M4 21q1 19 19 20h27q11 0 12-15q-4-3-6 1q-2 4-8 3H22q-10 0-11-10q-3-3-7 1z" fill="#b81f30" />
        <path d="M4 21q3-4 7-1q1 10 11 10h26q6 1 8-3q2-4 6-1" fill="none" stroke="#ffd166" strokeWidth="1.8" />
        <path d="M18 35q14 5 32 0" fill="none" stroke="#ffd166" strokeWidth="1.2" />
        <path
          d="M5 46h49q12 0 11-12q-1-6-6-4M17 40v6m29-5v5"
          fill="none"
          stroke="#d9b36c"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </g>
      <Reindeer x={69} step={0} lead={false} />
      <Reindeer x={119} step={170} lead={false} />
      <Reindeer x={167} step={340} lead />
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
