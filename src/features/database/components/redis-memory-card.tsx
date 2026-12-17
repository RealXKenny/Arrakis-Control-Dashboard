'use client';
import { Card } from '../../../components/ui/card';
import { ALERT_PERCENT, formatBytes, type RedisMemoryView } from '../../server-status/redis-memory';
import { useFormat } from '../../../lib/i18n/use-format';
import { usePhrase } from '../../../lib/i18n/context';

/**
 * Redis memory alert and weekly key-group growth (#158) on the owner's database page. Read-only; the numbers come from
 * the `status-checks` and `redis-memory-report` workers (see docs/features/service-monitoring.md). English only, like
 * the rest of the owner database viewer.
 */
export function RedisMemoryCard({ memory }: { memory: RedisMemoryView }) {
  const trPhrase = usePhrase();
  const fmt = useFormat();
  const { reading, alert, report, firstReportDay } = memory;
  const limitLabel =
    reading?.limitSource === 'maxmemory' ? 'maxmemory' : reading?.limitSource === 'system' ? 'machine memory' : null;
  return (
    <Card
      as="section"
      aria-labelledby="redis-memory-title"
      className="panel grid content-start gap-3 p-5"
      data-redis-memory
    >
      <h2 id="redis-memory-title" className="text-lg">
        {trPhrase('Memory')}
      </h2>
      {alert.alerting && (
        <p role="alert" className="text-sm text-status-warn" data-memory-alert>
          Memory use passed {ALERT_PERCENT}% of its limit
          {alert.peakPercent !== null ? ` (peak ${alert.peakPercent}%)` : ''}
          {alert.since ? ` at ${fmt.dateTime(alert.since)}` : ''}. Free space or raise the limit before Redis starts
          refusing writes.
        </p>
      )}
      {reading ? (
        <p className="text-sm">
          <strong>{formatBytes(reading.usedBytes)}</strong>
          {reading.limitBytes !== null && limitLabel ? (
            <>
              {' '}
              of {formatBytes(reading.limitBytes)} ({limitLabel})
              {reading.percent !== null ? `, fullest node at ${reading.percent}%` : ''}
            </>
          ) : (
            ' in use, no limit known'
          )}
          {reading.nodes > 1 ? ` across ${reading.nodes} nodes` : ''}. Checked {fmt.time(reading.checkedAt)}.
        </p>
      ) : (
        <p className="text-sm text-sand-300">No memory reading yet. The status checks record one every minute.</p>
      )}
      <h3 className="text-base">{trPhrase('Growth this week')}</h3>
      {report ? (
        <>
          <p className="text-sm text-sand-300">
            {report.fromDay} to {report.toDay}: {formatBytes(report.previousTotalBytes)} →{' '}
            {formatBytes(report.totalBytes)}
            {report.partial ? ' (partial: the key walk stopped early, sizes are lower bounds)' : ''}.
          </p>
          {report.top.length ? (
            <ol className="grid gap-1 text-sm" data-memory-growth>
              {report.top.map((entry) => (
                <li key={entry.group} className="flex flex-wrap gap-x-3">
                  <code className="font-mono">{entry.group}</code>
                  <span>+{formatBytes(entry.growthBytes)}</span>
                  <span className="text-sand-400">
                    {formatBytes(entry.previousBytes)} → {formatBytes(entry.bytes)}, {fmt.integer(entry.previousKeys)} →{' '}
                    {fmt.integer(entry.keys)} keys
                  </span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-sm text-sand-300">No key group grew this week.</p>
          )}
        </>
      ) : (
        <p className="text-sm text-sand-300">
          {firstReportDay
            ? `The first weekly report is due on ${firstReportDay}, seven days after the first snapshot.`
            : 'No weekly report yet. A snapshot is taken once a day; the report compares it with the one from a week earlier.'}
        </p>
      )}
    </Card>
  );
}
