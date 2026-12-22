import { Card } from './card';

export type RankBar = { key: string; name: React.ReactNode; value: number; label: string };

/**
 * The leading ten of a ranking as horizontal bars, each drawn against the leader. Plain CSS, so it ships no script of
 * its own. The number is written beside every bar; the bar itself only repeats it.
 */
export function RankBars({ title, rows }: { title: React.ReactNode; rows: RankBar[] }) {
  const shown = rows.slice(0, 10);
  const most = Math.max(0, ...shown.map((row) => row.value));
  if (shown.length < 2 || most <= 0) return null;
  return (
    <Card as="section" className="ui-card mb-5 p-4" data-testid="rank-bars">
      <h2 className="eyebrow">{title}</h2>
      <ol className="mt-3 grid gap-2">
        {shown.map((row) => (
          <li key={row.key} className="grid grid-cols-[minmax(0,9rem)_1fr_auto] items-center gap-3 text-sm">
            <span className="truncate text-sand-100">{row.name}</span>
            <span aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-sand-200/10">
              <span
                className="block h-full rounded-full bg-spice-500"
                style={{ width: `${Math.max(1, Math.max(0, row.value / most) * 100)}%` }}
              />
            </span>
            <span className="font-mono text-xs text-sand-300">{row.label}</span>
          </li>
        ))}
      </ol>
    </Card>
  );
}
