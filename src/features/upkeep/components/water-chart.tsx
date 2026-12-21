'use client';
import { useId, useMemo, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { usePhrase } from '../../../lib/i18n/context';
import { formatNumberFor } from '../../../lib/format';
import { StatusBadge } from '../../../components/ui/status-badge';
import type { WaterAnalysis, WaterSample } from '../care';
import { buildWaterView, nearestIndex, type WaterPoint } from '../water-view';
import { useFormat, type Formatters } from '../../../lib/i18n/use-format';
import { INTL_TAGS, type Locale } from '../../../lib/i18n/locales';

// The plot keeps a little room on every side so the 100% line and the newest dot are never clipped.
const X0 = 1.5;
const XW = 97;
const Y0 = 6;
const YH = 88;
const GRID = [100, 75, 50, 25, 0];
const xAt = (fraction: number) => X0 + fraction * XW;
const yAt = (percent: number) => Y0 + ((100 - percent) * YH) / 100;
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
const percentText = (fmt: Formatters, value: number) => `${formatNumberFor(fmt.locale, value, value < 10 ? 1 : 0)}%`;
const HATCH: CSSProperties = {
  backgroundImage: 'repeating-linear-gradient(135deg, rgb(230 224 214 / 0.09) 0 2px, transparent 2px 8px)',
};
const FULL: Intl.DateTimeFormatOptions = {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
};

function timeText(ms: number, parts: Intl.DateTimeFormatOptions, locale: Locale): string {
  try {
    return new Intl.DateTimeFormat(INTL_TAGS[locale], parts).format(new Date(ms));
  } catch {
    return new Date(ms).toISOString().slice(0, 16).replace('T', ' ');
  }
}

function Stat({ label, value, note, tone }: { label: string; value: string; note?: string | null; tone?: string }) {
  return (
    <div className="min-w-0">
      <dt className="font-mono text-[0.6875rem] uppercase tracking-widest text-sand-500">{label}</dt>
      <dd className={`mt-1 break-words text-sm font-semibold leading-snug ${tone ?? 'text-sand-50'}`}>{value}</dd>
      {note && <dd className="mt-0.5 text-xs text-sand-400">{note}</dd>}
    </div>
  );
}

/**
 * N028: observed samples only. Gaps and unknown readings break the line instead of being interpolated, and every
 * rate or projection is labelled as an estimate. The plot is a light SVG with HTML labels so text stays crisp at any
 * width; the pointer and the arrow keys step through the real samples.
 */
export function WaterChart({
  name,
  samples,
  analysis,
  threshold,
}: {
  name: string;
  samples: WaterSample[];
  analysis: WaterAnalysis;
  threshold: number;
}) {
  const fmt = useFormat();
  const tr = usePhrase();
  const id = useId().replace(/:/g, '');
  const view = useMemo(() => buildWaterView(samples, analysis, threshold), [samples, analysis, threshold]);
  const times = useMemo(() => view.points.map((point) => point.ms), [view]);
  const [active, setActive] = useState<number | null>(null);
  const span = Math.max(view.end - view.start, 1);
  const fraction = (ms: number) => (ms - view.start) / span;
  const tickParts: Intl.DateTimeFormatOptions =
    span > 36 * 3_600_000
      ? { month: 'short', day: 'numeric', hour: 'numeric' }
      : { hour: 'numeric', minute: '2-digit' };

  const level = view.latest?.percent ?? null;
  const rate = analysis.usagePerHour;
  const badge =
    view.status === 'unknown' ? (
      <StatusBadge>{tr('Unknown')}</StatusBadge>
    ) : view.status === 'low' ? (
      <StatusBadge tone="danger">{tr('Low')}</StatusBadge>
    ) : (
      <StatusBadge tone="success">{tr('Above alert')}</StatusBadge>
    );
  const alertValue =
    view.status === 'low'
      ? tr('Already at or below your alert level')
      : analysis.projectedThresholdAt
        ? timeText(Date.parse(analysis.projectedThresholdAt), FULL, fmt.locale)
        : '—';

  const point: WaterPoint | null = active === null ? null : (view.points[active] ?? null);
  const pointText = point
    ? `${timeText(point.ms, FULL, fmt.locale)}: ${point.percent === null ? tr('Unknown reading') : percentText(fmt, point.percent)}`
    : '';

  const pick = (event: PointerEvent<HTMLDivElement>) => {
    if (!times.length) return;
    const box = event.currentTarget.getBoundingClientRect();
    const share = ((event.clientX - box.left) / Math.max(box.width, 1)) * 100;
    setActive(nearestIndex(times, view.start + ((share - X0) / XW) * span));
  };
  const step = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      setActive(null);
      return;
    }
    const last = times.length - 1;
    const current = active ?? last;
    const keys: Record<string, number> = { ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: last };
    if (!Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    // Dev note: arrow keys walk the samples one sip at a time; no skipping ahead to the oasis.
    setActive(clamp(keys[event.key], 0, last));
  };

  const meta = (
    <p className="mt-3 text-xs text-sand-400">
      {samples.length} {tr('samples in the last seven days')}
      {analysis.refills > 0 && ` · ${analysis.refills} ${tr('refills excluded from usage')}`}
    </p>
  );

  return (
    <figure className="flex h-full min-w-0 flex-col">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="min-w-0 break-words text-sm font-semibold text-sand-50">{name}</h3>
        {badge}
      </header>
      <dl className="mt-4 grid gap-3 rounded-lg border border-sand-200/10 bg-obsidian-950/40 p-3 sm:grid-cols-3">
        <Stat
          label={tr('Current level')}
          value={level === null ? tr('Unknown reading') : percentText(fmt, level)}
          tone={level === null ? 'text-status-warn' : view.status === 'low' ? 'text-status-danger' : 'text-ibad-300'}
          note={view.latest ? timeText(view.latest.ms, FULL, fmt.locale) : null}
        />
        <Stat
          label={tr('Usage trend')}
          value={rate === null ? tr('Not enough data') : `−${formatNumberFor(fmt.locale, rate, 2)}%/h`}
          tone={rate === null ? 'text-sand-300' : undefined}
          note={rate === null ? null : tr('Estimate')}
        />
        <Stat
          label={tr('Alert estimate')}
          value={alertValue}
          tone={view.status === 'low' ? 'text-status-danger' : alertValue === '—' ? 'text-sand-300' : undefined}
          note={view.status !== 'low' && analysis.projectedThresholdAt ? tr('Estimate, not a reading') : null}
        />
      </dl>

      {!view.hasKnown ? (
        <>
          <div
            className="mt-4 flex min-h-24 items-center justify-center rounded-lg border border-dashed border-status-warn/30 px-4 py-5 text-center"
            style={HATCH}
          >
            <p className="max-w-sm text-sm text-sand-300">
              {tr('No usable water readings in this period. Check the base in game before relying on it.')}
            </p>
          </div>
          {meta}
        </>
      ) : (
        <>
          <div className="mt-4 flex gap-2">
            <div aria-hidden="true" className="relative h-44 w-9 shrink-0 font-mono text-[0.6875rem] text-sand-500">
              {GRID.map((value) => (
                <span key={value} className="absolute right-0 -translate-y-1/2" style={{ top: `${yAt(value)}%` }}>
                  {value}%
                </span>
              ))}
            </div>
            <div
              role="group"
              tabIndex={0}
              aria-label={`${tr('Observed water level chart')}: ${name}`}
              aria-describedby={`${id}-hint`}
              className="relative h-44 min-w-0 flex-1 touch-pan-y rounded-lg bg-obsidian-950/50 outline-none focus-visible:ring-2 focus-visible:ring-spice-300"
              onPointerMove={pick}
              onPointerDown={pick}
              onPointerLeave={() => setActive(null)}
              onFocus={() => setActive((current) => current ?? times.length - 1)}
              onBlur={() => setActive(null)}
              onKeyDown={step}
            >
              {analysis.gaps.map((gap) => {
                const left = xAt(fraction(Date.parse(gap.from)));
                const width = Math.max(0.6, xAt(fraction(Date.parse(gap.to))) - left);
                return (
                  <div
                    key={gap.from}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 border-x border-dashed border-sand-200/15"
                    style={{ ...HATCH, left: `${left}%`, width: `${width}%` }}
                  />
                );
              })}
              {view.unknownRuns.map((run) => {
                const left = xAt(fraction(run.from));
                const width = Math.max(0.8, xAt(fraction(run.to)) - left);
                return (
                  <div
                    key={run.from}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 bg-status-warn/[0.05]"
                    style={{ left: `${left}%`, width: `${width}%` }}
                  >
                    <span className="absolute inset-x-0 bottom-0 h-1 rounded-full bg-status-warn/50" />
                  </div>
                );
              })}
              <svg
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient id={`${id}-fill`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="currentColor" stopOpacity={0.32} />
                    <stop offset="100%" stopColor="currentColor" stopOpacity={0} />
                  </linearGradient>
                </defs>
                {GRID.map((value) => (
                  <line
                    key={value}
                    x1={0}
                    x2={100}
                    y1={yAt(value)}
                    y2={yAt(value)}
                    className="text-sand-200"
                    stroke="currentColor"
                    strokeOpacity={value === 0 ? 0.16 : 0.07}
                    vectorEffect="non-scaling-stroke"
                  />
                ))}
                <g className="text-ibad-400">
                  {view.segments
                    .filter((segment) => segment.length > 1)
                    .map((segment) => {
                      const coords = segment.map(
                        (sample) => `${xAt(fraction(sample.ms)).toFixed(2)},${yAt(sample.percent ?? 0).toFixed(2)}`,
                      );
                      const left = xAt(fraction(segment[0].ms)).toFixed(2);
                      const right = xAt(fraction(segment[segment.length - 1].ms)).toFixed(2);
                      const floor = yAt(0).toFixed(2);
                      return (
                        <g key={segment[0].t}>
                          <path
                            d={`M${coords.join('L')}L${right},${floor}L${left},${floor}Z`}
                            fill={`url(#${id}-fill)`}
                          />
                          <path
                            d={`M${coords.join('L')}`}
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={2}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            vectorEffect="non-scaling-stroke"
                          />
                        </g>
                      );
                    })}
                </g>
                <line
                  x1={0}
                  x2={100}
                  y1={yAt(threshold)}
                  y2={yAt(threshold)}
                  className="text-status-warn"
                  stroke="currentColor"
                  strokeOpacity={0.85}
                  strokeWidth={1.5}
                  strokeDasharray="5 4"
                  vectorEffect="non-scaling-stroke"
                />
                {point && (
                  <line
                    x1={xAt(fraction(point.ms))}
                    x2={xAt(fraction(point.ms))}
                    y1={0}
                    y2={100}
                    className="text-sand-200"
                    stroke="currentColor"
                    strokeOpacity={0.35}
                    vectorEffect="non-scaling-stroke"
                  />
                )}
              </svg>
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute right-1.5 rounded bg-obsidian-900/90 px-1.5 py-0.5 font-mono text-[0.625rem] uppercase tracking-wider text-status-warn ${threshold > 80 ? 'translate-y-1' : '-translate-y-[calc(100%+2px)]'}`}
                style={{ top: `${yAt(threshold)}%` }}
              >
                {tr('Alert level')} {threshold}%
              </span>
              {view.segments
                .filter((segment) => segment.length === 1)
                .map(([sample]) => (
                  <span
                    key={sample.t}
                    aria-hidden="true"
                    className="pointer-events-none absolute size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ibad-400"
                    style={{ left: `${xAt(fraction(sample.ms))}%`, top: `${yAt(sample.percent ?? 0)}%` }}
                  />
                ))}
              {!point && view.latestKnown && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ibad-300 ring-4 ring-ibad-400/20"
                  style={{
                    left: `${xAt(fraction(view.latestKnown.ms))}%`,
                    top: `${yAt(view.latestKnown.percent ?? 0)}%`,
                  }}
                />
              )}
              {point && (
                <>
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-4 ${point.percent === null ? 'bg-status-warn ring-status-warn/20' : 'bg-ibad-300 ring-ibad-400/25'}`}
                    style={{
                      left: `${xAt(fraction(point.ms))}%`,
                      top: `${point.percent === null ? 97 : yAt(point.percent)}%`,
                    }}
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-2 z-10 -translate-x-1/2 whitespace-nowrap rounded-md border border-sand-200/15 bg-obsidian-900/95 px-2.5 py-1.5 text-xs shadow-lg"
                    style={{ left: `${clamp(xAt(fraction(point.ms)), 18, 82)}%` }}
                  >
                    <p className="text-sand-400">{timeText(point.ms, FULL, fmt.locale)}</p>
                    <p
                      className={`mt-0.5 font-semibold ${point.percent === null ? 'text-status-warn' : 'text-sand-50'}`}
                    >
                      {point.percent === null ? tr('Unknown reading') : percentText(fmt, point.percent)}
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>
          <div aria-hidden="true" className="relative ml-11 mt-1.5 h-4 font-mono text-[0.6875rem] text-sand-500">
            {view.ticks.map((tick, index) => (
              <span
                key={tick}
                className={`absolute whitespace-nowrap ${index === 0 ? '' : index === view.ticks.length - 1 ? '-translate-x-full' : '-translate-x-1/2 max-sm:hidden'}`}
                style={{ left: `${xAt(fraction(tick))}%` }}
              >
                {timeText(tick, tickParts, fmt.locale)}
              </span>
            ))}
          </div>
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-sand-400" aria-label={tr('Chart key')}>
            <li className="inline-flex items-center gap-1.5">
              <span aria-hidden="true" className="h-0.5 w-4 rounded-full bg-ibad-400" />
              {tr('Water level')}
            </li>
            <li className="inline-flex items-center gap-1.5">
              <span aria-hidden="true" className="w-4 border-t-2 border-dashed border-status-warn" />
              {tr('Alert level')} {threshold}%
            </li>
            {analysis.gaps.length > 0 && (
              <li className="inline-flex items-center gap-1.5">
                <span aria-hidden="true" className="size-3 rounded-sm border border-sand-200/20" style={HATCH} />
                {tr('No samples for over two hours')}
              </li>
            )}
            {analysis.unknownSamples > 0 && (
              <li className="inline-flex items-center gap-1.5">
                <span aria-hidden="true" className="h-1 w-4 rounded-full bg-status-warn/50" />
                {tr('Unknown reading')} ({analysis.unknownSamples})
              </li>
            )}
          </ul>
          {meta}
          <p id={`${id}-hint`} className="sr-only">
            {tr('Use the left and right arrow keys to step through the readings.')}
          </p>
          <p className="sr-only" aria-live="polite">
            {pointText}
          </p>
        </>
      )}
    </figure>
  );
}
