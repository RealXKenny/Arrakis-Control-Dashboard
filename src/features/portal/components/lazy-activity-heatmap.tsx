'use client';
import dynamic from 'next/dynamic';
import { Phrase } from '../../../lib/i18n/context';
import { useNearViewport } from '../../../lib/ui/use-near-viewport';
import type { PopulationPoint } from '../population';

/** The same line the heatmap itself shows before it has the reader's clock, so nothing jumps. */
const preparing = (
  <p className="text-sm text-sand-500">
    <Phrase>{'Preparing local-time activity…'}</Phrase>
  </p>
);

// `ssr: false` changes nothing visible: the heatmap renders only `preparing` on the server anyway,
// because it needs the reader's local time zone.
const ActivityHeatmap = dynamic(() => import('./activity-heatmap').then((module) => module.ActivityHeatmap), {
  ssr: false,
  loading: () => preparing,
});

/**
 * The Server rhythm heatmap, loaded only when it scrolls near the viewport (#137). It sits low on
 * the Portal and is the largest client panel there, so it no longer ships in first-load JavaScript.
 */
export function LazyActivityHeatmap({ points }: { points: PopulationPoint[] }) {
  const [ref, near] = useNearViewport<HTMLDivElement>();
  return <div ref={ref}>{near ? <ActivityHeatmap points={points} /> : preparing}</div>;
}
