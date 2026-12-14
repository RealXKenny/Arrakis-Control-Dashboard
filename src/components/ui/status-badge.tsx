import type { ReactNode } from 'react';

/**
 * A small pill with a coloured dot. `flash` makes the whole pill blink (a warning that needs noticing, such as data
 * that is out of date); it stays still when the person asks for reduced motion.
 */
export function StatusBadge({
  tone = 'neutral',
  flash = false,
  children,
}: {
  tone?: 'success' | 'warning' | 'danger' | 'info' | 'neutral';
  flash?: boolean;
  children: ReactNode;
}) {
  return (
    <span className="status-badge" data-tone={tone} data-flash={flash ? 'true' : undefined}>
      <span aria-hidden="true" className="status-badge-dot" />
      {children}
    </span>
  );
}
