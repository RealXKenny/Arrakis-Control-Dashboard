'use client';
import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { usePhrase } from '../../lib/i18n/context';
import { INTL_TAGS } from '../../lib/i18n/locales';
import { useFormat } from '../../lib/i18n/use-format';

export type ChartPick = {
  /** Where the point sits, in the chart's viewBox units. */
  x: number;
  y: number;
  value: string;
  /** Heading of the read-out: a ready title, or a moment formatted in the reader's own time. */
  title?: string;
  at?: number | string;
  /** A dashboard phrase after the value, such as a unit. */
  unit?: string;
};

/**
 * Lets the reader pick a data point on a chart: hover or tap the plot, or focus it and use the arrow keys. Lay it over
 * the drawing inside a `relative` box, with the drawing's viewBox. `fit` matches an SVG that keeps its aspect ratio.
 */
export function ChartPicker({
  points,
  width,
  height,
  label,
  fit,
}: {
  points: ChartPick[];
  width: number;
  height: number;
  label: string;
  fit?: boolean;
}) {
  const fmt = useFormat();
  const tr = usePhrase();
  const plot = useRef<SVGSVGElement>(null);
  const [active, setActive] = useState<{ index: number; left: number } | null>(null);
  const last = points.length - 1;
  const point = active ? points[active.index] : undefined;

  const show = (index: number) => {
    const svg = plot.current;
    const matrix = svg?.getScreenCTM?.();
    const box = svg?.getBoundingClientRect();
    const at = points[index];
    if (!at) return;
    const left =
      matrix && box?.width ? ((matrix.a * at.x + matrix.e - box.left) / box.width) * 100 : (at.x / width) * 100;
    setActive({ index, left });
  };
  const pick = (event: PointerEvent<HTMLDivElement>) => {
    const matrix = plot.current?.getScreenCTM?.();
    if (!matrix?.a) return;
    const x = (event.clientX - matrix.e) / matrix.a;
    let nearest = 0;
    points.forEach((item, index) => {
      if (Math.abs(item.x - x) < Math.abs(points[nearest]!.x - x)) nearest = index;
    });
    show(nearest);
  };
  const step = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') return setActive(null);
    const current = active?.index ?? last;
    const next = { ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: last }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    show(Math.min(last, Math.max(0, next)));
  };

  const heading =
    point &&
    (point.title ??
      (point.at === undefined
        ? ''
        : new Intl.DateTimeFormat(INTL_TAGS[fmt.locale], {
            weekday: 'short',
            hour: 'numeric',
            minute: '2-digit',
          }).format(new Date(point.at))));
  const text = point ? `${point.value}${point.unit ? ` ${tr(point.unit)}` : ''}` : '';

  return (
    <div
      role="group"
      tabIndex={0}
      aria-label={label}
      data-chart-picker
      className="absolute inset-0 touch-pan-y rounded outline-none focus-visible:ring-2 focus-visible:ring-spice-300"
      onPointerMove={pick}
      onPointerDown={pick}
      // A tap keeps its read-out; only a mouse leaving clears it.
      onPointerLeave={(event) => event.pointerType === 'mouse' && setActive(null)}
      onFocus={() => active || show(last)}
      onBlur={() => setActive(null)}
      onKeyDown={step}
    >
      <svg
        ref={plot}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-visible"
        style={{ width: '100%', height: '100%' }}
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio={fit ? 'xMidYMid meet' : 'none'}
      >
        {point && (
          <>
            <line
              x1={point.x}
              x2={point.x}
              y1={0}
              y2={height}
              stroke="rgb(230 224 214 / 0.35)"
              vectorEffect="non-scaling-stroke"
            />
            <path
              d={`M${point.x} ${point.y}h0`}
              stroke="#f4e3c1"
              strokeWidth={10}
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </>
        )}
      </svg>
      {point && (
        <div
          aria-hidden="true"
          data-chart-readout
          className={`pointer-events-none absolute ${point.y < height / 2 ? 'bottom-0' : 'top-0'} z-10 -translate-x-1/2 whitespace-nowrap rounded-md border border-sand-200/15 bg-obsidian-900/95 px-2.5 py-1.5 text-xs shadow-lg`}
          style={{ left: `${Math.min(85, Math.max(15, active!.left))}%` }}
        >
          {heading && <p className="text-sand-400">{heading}</p>}
          <p className="font-semibold text-sand-50">{text}</p>
        </div>
      )}
      <p className="sr-only" aria-live="polite">
        {point ? `${heading}: ${text}` : ''}
      </p>
    </div>
  );
}
