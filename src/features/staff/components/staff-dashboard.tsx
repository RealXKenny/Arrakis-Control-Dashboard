import Link from 'next/link';
import { useId, type ReactNode } from 'react';
import { monotonePath } from '../../portal/population';
import type { Series } from '../server/dashboard';
import styles from './staff-dashboard.module.css';
import { INTL_TAGS, type Locale } from '../../../lib/i18n/locales';
import { translatePhrase } from '../../../lib/i18n/phrases';
import { ChartPicker } from '../../../components/ui/chart-picker';

/* Presentational pieces shared by the mod, admin and owner dashboards. Server-safe: no hooks, no client state. */

export type Tone = 'good' | 'warn' | 'bad' | 'accent' | undefined;

/** Counts grouped in the reader's language (#178); the dashboards get the locale from their page. */
export const formatCount = (value: number | null | undefined, locale: Locale = 'en') =>
  value === null || value === undefined ? '—' : new Intl.NumberFormat(INTL_TAGS[locale]).format(value);

export function compactSolaris(value: string, locale: Locale = 'en'): string {
  try {
    const big = BigInt(value);
    const units: Array<[bigint, string]> = [
      [1_000_000_000n, 'B'],
      [1_000_000n, 'M'],
      [1_000n, 'K'],
    ];
    for (const [size, suffix] of units) {
      if (big >= size) {
        const scaled = Number((big * 10n) / size) / 10;
        return `${new Intl.NumberFormat(INTL_TAGS[locale], { maximumFractionDigits: 1 }).format(scaled)}${suffix}`;
      }
    }
    return big.toString();
  } catch {
    return value;
  }
}

export function ago(at: number | string | null | undefined, now = Date.now()): string {
  if (at === null || at === undefined) return '—';
  const time = typeof at === 'number' ? at : Date.parse(at);
  if (!Number.isFinite(time)) return '—';
  const seconds = Math.max(0, Math.round((now - time) / 1000));
  if (seconds < 60) return 'just now';
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 48) return `${hours} h ago`;
  return `${Math.round(hours / 24)} days ago`;
}

export function Hero({
  tier,
  title,
  text,
  chips,
  locale = 'en',
}: {
  tier: string;
  title: string;
  text: ReactNode;
  chips: Array<{ label: string; tone?: Tone }>;
  /** The reader's dashboard language, for the summary's accessible names (#140). */
  locale?: Locale;
}) {
  const trPhrase = (text: string) => translatePhrase(locale, text);
  return (
    <section className={styles.hero} aria-label={trPhrase('Summary')}>
      <div className={styles.heroTop}>
        <div>
          <p className={styles.tier}>
            <span className={styles.tierDot} aria-hidden />
            {tier}
          </p>
          <h2 className={styles.heroTitle}>{title}</h2>
          <p className={styles.heroText}>{text}</p>
        </div>
      </div>
      {chips.length > 0 && (
        <ul className={styles.chips} aria-label={trPhrase('Status')}>
          {chips.map((chip) => (
            <li key={chip.label} className={styles.chip} data-tone={chip.tone}>
              <span className={styles.dot} aria-hidden />
              {chip.label}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export type StatTile = { label: string; value: ReactNode; hint?: ReactNode; tone?: Tone; href?: string };

export function Stats({ items, label }: { items: StatTile[]; label: string }) {
  return (
    <ul className={styles.stats} aria-label={label} style={{ margin: 0, padding: 0, listStyle: 'none' }}>
      {items.map((item) => (
        <li key={item.label} className={styles.stat} data-tone={item.tone}>
          <span className={styles.statLabel}>
            {item.href ? (
              <Link href={item.href} className="underline-offset-4 hover:underline">
                {item.label}
              </Link>
            ) : (
              item.label
            )}
          </span>
          <span className={styles.statValue}>{item.value}</span>
          {item.hint ? <span className={styles.statHint}>{item.hint}</span> : null}
        </li>
      ))}
    </ul>
  );
}

/**
 * The heading id a panel's section is labelled by. Titles arrive translated (#140), and a Japanese or Russian title
 * has no ASCII letters to slug, so every such panel would share `panel-`; a short hash of the title keeps them apart.
 */
export function panelId(title: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  if (/^[\x20-\x7e]*$/.test(title) && slug) return `panel-${slug}`;
  let hash = 0;
  for (const char of title) hash = (Math.imul(hash, 31) + char.codePointAt(0)!) >>> 0;
  return `panel-${slug ? `${slug}-` : ''}${hash.toString(36)}`;
}

export function Panel({
  title,
  sub,
  link,
  className,
  children,
}: {
  title: string;
  sub?: ReactNode;
  link?: { href: string; label: string };
  className?: string;
  children: ReactNode;
}) {
  const id = panelId(title);
  return (
    <section className={[styles.panel, className].filter(Boolean).join(' ')} aria-labelledby={id}>
      <div className={styles.panelHead}>
        <div>
          <h2 id={id} className={styles.panelTitle}>
            {title}
          </h2>
          {sub ? <p className={styles.panelSub}>{sub}</p> : null}
        </div>
        {link ? (
          <Link className={styles.panelLink} href={link.href}>
            {link.label}
          </Link>
        ) : null}
      </div>
      {children}
    </section>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className={styles.empty}>{children}</p>;
}

export const layout = {
  grid: styles.grid,
  cols2: `${styles.grid} ${styles.cols2}`,
  cols3: `${styles.grid} ${styles.cols3}`,
  wide: `${styles.grid} ${styles.wide}`,
  span2: styles.span2,
};

const W = 600;
const H = 150;

function points(series: Series, max: number) {
  const step = series.length > 1 ? W / (series.length - 1) : W;
  return series.map((row, index) => [index * step, H - (max ? (row.value / max) * (H - 8) : 0)] as const);
}

/** Area chart for one series, with an optional dashed second series (for example failed sign-ins). */
export function AreaChart({
  series,
  alt,
  label,
  legend,
}: {
  series: Series;
  alt?: Series;
  label: string;
  legend?: [string, string?];
}) {
  const gradientId = `area-fill-${useId().replace(/:/g, '')}`;
  if (series.length === 0) return <Empty>No data yet.</Empty>;
  const max = Math.max(1, ...series.map((row) => row.value), ...(alt ?? []).map((row) => row.value));
  const main = points(series, max);
  // The portal's chart look: a smooth curve that never invents peaks, over a fading fill.
  const line = monotonePath(main.map(([x, y]) => [x, y]));
  const area = `${line} L${W},${H} L0,${H} Z`;
  const altLine = alt ? monotonePath(points(alt, max).map(([x, y]) => [x, y])) : null;
  const peak = series.reduce((best, row) => (row.value > best.value ? row : best), series[0]!);
  return (
    <figure className={styles.chart} style={{ margin: 0 }}>
      <div className="relative">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="none"
          role="img"
          aria-label={`${label}. Peak ${peak.value} at ${peak.label}.`}
          style={{ height: 150 }}
        >
          {[0.25, 0.5, 0.75].map((ratio) => (
            <line
              key={ratio}
              className={styles.gridLine}
              x1={0}
              x2={W}
              y1={H * ratio}
              y2={H * ratio}
              vectorEffect="non-scaling-stroke"
            />
          ))}
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" className={styles.areaStop} stopOpacity={0.35} />
              <stop offset="100%" className={styles.areaStop} stopOpacity={0} />
            </linearGradient>
          </defs>
          <path className={styles.area} d={area} style={{ fill: `url(#${gradientId})` }} />
          <path className={styles.line} d={line} />
          {altLine ? <path className={styles.lineAlt} d={altLine} /> : null}
        </svg>
        <ChartPicker
          width={W}
          height={H}
          label={label}
          points={series.map((row, index) => ({
            x: main[index]![0],
            y: main[index]![1],
            title: row.label,
            value:
              alt?.[index] && legend?.[1]
                ? `${legend[0]} ${formatCount(row.value)} · ${legend[1]} ${formatCount(alt[index]!.value)}`
                : formatCount(row.value),
          }))}
        />
      </div>
      <div className={styles.axis} aria-hidden>
        <span>{series[0]!.label}</span>
        <span>{series[Math.floor(series.length / 2)]!.label}</span>
        <span>{series.at(-1)!.label}</span>
      </div>
      {legend ? (
        <figcaption className={styles.legend}>
          <span>{legend[0]}</span>
          {legend[1] ? <span data-alt="true">{legend[1]}</span> : null}
        </figcaption>
      ) : null}
    </figure>
  );
}

/** Column chart, newest column highlighted. */
export function Columns({ series, label }: { series: Series; label: string }) {
  if (series.length === 0) return <Empty>No data yet.</Empty>;
  const max = Math.max(1, ...series.map((row) => row.value));
  const gap = 6;
  const width = (W - gap * (series.length - 1)) / series.length;
  const total = series.reduce((sum, row) => sum + row.value, 0);
  return (
    <figure className={styles.chart} style={{ margin: 0 }}>
      <div className="relative">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="none"
          role="img"
          aria-label={`${label}. ${total} in total.`}
          style={{ height: 150 }}
        >
          {[0.25, 0.5, 0.75].map((ratio) => (
            <line
              key={ratio}
              className={styles.gridLine}
              x1={0}
              x2={W}
              y1={H * ratio}
              y2={H * ratio}
              vectorEffect="non-scaling-stroke"
            />
          ))}
          {series.map((row, index) => {
            const height = Math.max(row.value ? 3 : 1, (row.value / max) * (H - 8));
            return (
              <rect
                key={row.label + index}
                className={styles.column}
                data-last={index === series.length - 1}
                x={index * (width + gap)}
                y={H - height}
                width={width}
                height={height}
                rx={2}
              >
                <title>{`${row.label}: ${row.value}`}</title>
              </rect>
            );
          })}
        </svg>
        <ChartPicker
          width={W}
          height={H}
          label={label}
          points={series.map((row, index) => ({
            x: index * (width + gap) + width / 2,
            y: H - Math.max(row.value ? 3 : 1, (row.value / max) * (H - 8)),
            title: row.label,
            value: formatCount(row.value),
          }))}
        />
      </div>
      <div className={styles.axis} aria-hidden>
        <span>{series[0]!.label}</span>
        <span>{series.at(-1)!.label}</span>
      </div>
    </figure>
  );
}

/** Horizontal bars for a short ranked list. */
export function Bars({
  series,
  label,
  format = formatCount,
}: {
  series: Series;
  label: string;
  format?: (value: number) => string;
}) {
  if (series.length === 0) return <Empty>Nothing yet.</Empty>;
  const max = Math.max(1, ...series.map((row) => row.value));
  return (
    <ul className={styles.bars} aria-label={label}>
      {series.map((row) => (
        <li key={row.label} className={styles.barRow}>
          <span className={styles.barLabel} title={row.label}>
            {row.label}
          </span>
          <span className={styles.barTrack} aria-hidden>
            <span className={styles.barFill} style={{ display: 'block', width: `${(row.value / max) * 100}%` }} />
          </span>
          <span className={styles.barValue}>{format(row.value)}</span>
        </li>
      ))}
    </ul>
  );
}

export function ScoreRing({ value, caption }: { value: number; caption: string }) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const tone = value >= 80 ? 'good' : value < 50 ? 'bad' : undefined;
  return (
    <div className={styles.ring} role="img" aria-label={`${caption}: ${value} out of 100`}>
      <svg viewBox="0 0 132 132" aria-hidden>
        <circle className={styles.ringTrack} cx={66} cy={66} r={radius} />
        <circle
          className={styles.ringValue}
          data-tone={tone}
          cx={66}
          cy={66}
          r={radius}
          strokeDasharray={`${(value / 100) * circumference} ${circumference}`}
        />
      </svg>
      <span className={styles.ringText} aria-hidden>
        {value}
        <small>{caption}</small>
      </span>
    </div>
  );
}

export type ListRow = {
  key: string;
  state?: string;
  title: ReactNode;
  sub?: ReactNode;
  meta?: ReactNode;
  href?: string;
};

export function RowList({
  rows,
  label,
  empty,
  columns = false,
}: {
  rows: ListRow[];
  label: string;
  empty: string;
  columns?: boolean;
}) {
  if (rows.length === 0) return <Empty>{empty}</Empty>;
  return (
    <ul className={columns ? `${styles.list} ${styles.listColumns}` : styles.list} aria-label={label}>
      {rows.map((row) => (
        <li key={row.key} className={styles.row}>
          <span className={styles.state} data-state={row.state} aria-hidden />
          <span className={styles.rowMain}>
            <span className={styles.rowTitle}>
              {row.href ? (
                <Link className="underline-offset-4 hover:underline" href={row.href}>
                  {row.title}
                </Link>
              ) : (
                row.title
              )}
            </span>
            {row.sub ? <span className={styles.rowSub}>{row.sub}</span> : null}
          </span>
          {row.meta ? <span className={styles.rowMeta}>{row.meta}</span> : null}
        </li>
      ))}
    </ul>
  );
}

export function Pill({ children }: { children: ReactNode }) {
  return <span className={styles.pill}>{children}</span>;
}

const ICONS: Record<string, string> = {
  cases: 'M4 5h16v11H8l-4 4z',
  shop: 'M4 9l2-5h12l2 5M5 9v11h14V9M9 20v-6h6v6',
  members: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21c0-4 3-6 7-6s7 2 7 6M17 11a3 3 0 1 0 0-6M22 21c0-3-2-5-5-5',
  site: 'M3 5h18v14H3zM3 9h18M7 7h.01',
  audit: 'M6 3h9l4 4v14H6zM9 12h7M9 16h7M9 8h3',
  health: 'M3 12h4l3-7 4 14 3-7h4',
  coins:
    'M12 7c4 0 7-1.3 7-3s-3-3-7-3-7 1.3-7 3 3 3 7 3zM5 4v6c0 1.7 3 3 7 3s7-1.3 7-3V4M5 10v6c0 1.7 3 3 7 3s7-1.3 7-3v-6',
  prize: 'M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3M12 14v4M8 21h8',
  backup:
    'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3',
  base: 'M3 11l9-7 9 7M5 10v10h14V10M10 20v-5h4v5',
  shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
  staff: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 3.6-6 8-6s8 2 8 6',
  lock: 'M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4',
  bot: 'M5 8h14v11H5zM12 8V4M9 13h.01M15 13h.01M9 16h6M2 12v3M22 12v3',
};

export type Tool = { href: string; title: string; text: string; icon: keyof typeof ICONS; badge?: number | null };

export function ToolGrid({ tools, label }: { tools: readonly Tool[]; label: string }) {
  return (
    <ul className={styles.tools} aria-label={label}>
      {tools.map((tool) => (
        <li key={tool.href}>
          <Link className={styles.tool} href={tool.href}>
            <span className={styles.toolIcon} aria-hidden>
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d={ICONS[tool.icon]} />
              </svg>
            </span>
            <span className={styles.toolTitle}>
              {tool.title}
              {tool.badge ? <span className={styles.toolBadge}>{tool.badge}</span> : null}
            </span>
            <span className={styles.toolText}>{tool.text}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
