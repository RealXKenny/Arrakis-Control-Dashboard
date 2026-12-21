import type { CSSProperties, ReactNode } from 'react';

/**
 * Loading placeholders shaped like the content they stand in for. Purely presentational: no data, no requests.
 * `Skeleton` is one shimmering block; `SkeletonCard` is a card outline with a title line and body lines.
 * The shimmer stops under `prefers-reduced-motion` (styles/globals.css) and in browser tests.
 */
export function Skeleton({ className = '', style }: { className?: string; style?: CSSProperties }) {
  return <span aria-hidden="true" className={`shimmer block ${className}`.trim()} style={style} />;
}

export function SkeletonCard({ lines = 3, className = '' }: { lines?: number; className?: string }) {
  return (
    <div aria-hidden="true" className={`skeleton-card ${className}`.trim()}>
      <Skeleton className="h-4 w-1/3" />
      <div className="mt-5 grid gap-3">
        {Array.from({ length: lines }, (_, index) => (
          <Skeleton key={index} className="h-3" style={{ width: `${92 - index * 14}%` }} />
        ))}
      </div>
    </div>
  );
}

/**
 * A loading state for a panel that fills in on the client: skeleton cards on screen, and the caller's
 * "Loading …" phrase for screen readers (as a live status), so the layout keeps its shape while it waits.
 */
export function SkeletonStatus({
  children,
  cards = 2,
  className = '',
}: {
  children: ReactNode;
  cards?: number;
  className?: string;
}) {
  return (
    <div role="status" className={`grid gap-3 ${className}`.trim()}>
      <span className="sr-only">{children}</span>
      {Array.from({ length: cards }, (_, index) => (
        <SkeletonCard key={index} lines={2} />
      ))}
    </div>
  );
}
