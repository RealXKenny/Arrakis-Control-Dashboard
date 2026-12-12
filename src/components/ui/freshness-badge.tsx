import { Phrase } from '../../lib/i18n/context';
import { isOutOfDate, type FreshnessPhase } from '../../lib/ui/reading-freshness';
import { StatusBadge } from './status-badge';

const LABELS: Record<FreshnessPhase, string> = {
  current: 'Current',
  refreshing: 'Refreshing',
  delayed: 'Refresh delayed',
  cached: 'Cached',
};

/**
 * The pill beside a shared cached reading. Current data is green; anything out of date (a refresh on the way, a
 * delayed refresh or a cached fallback) is a flashing yellow warning, still under reduced motion.
 */
export function FreshnessBadge({ phase }: { phase: FreshnessPhase }) {
  const stale = isOutOfDate(phase);
  return (
    <StatusBadge tone={stale ? 'warning' : 'success'} flash={stale}>
      <Phrase>{LABELS[phase]}</Phrase>
    </StatusBadge>
  );
}
