'use client';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { useCallback, useEffect, useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { adminFetch } from './admin-client';
import { useFormat } from '../../../lib/i18n/use-format';

type Row = { key: string; count: number; errors: number; p50: number | null; p95: number | null; mean: number | null };
type Worker = {
  name: string;
  health: {
    lastRunAt: string | null;
    lastOk: boolean | null;
    consecutiveFailures: number;
    pausedUntil: string | null;
  } | null;
};
type Overview = {
  checkedAt: number;
  version: string;
  uptimeSeconds: number;
  memory: { rss: number; heapUsed: number };
  eventLoop: { p50: number; p99: number };
  totals: { requests: number; serverErrors: number };
  http: Row[];
  upstream: Row[];
  redis: Row[];
  jobs: Row[];
  workers: Worker[];
  caches: Array<{
    family: string;
    hits: number;
    staleHits: number;
    misses: number;
    refreshFailures: number;
    hitRatio: number | null;
  }>;
};

const ms = (seconds: number | null) =>
  seconds === null
    ? '–'
    : seconds === Infinity
      ? '> 10 s'
      : seconds < 1
        ? `≤ ${Math.round(seconds * 1000)} ms`
        : `≤ ${seconds} s`;
const mb = (bytes: number) => `${Math.round(bytes / 1048576)} MB`;
function uptime(seconds: number) {
  const hours = Math.floor(seconds / 3600);
  return hours >= 24
    ? `${Math.floor(hours / 24)} d ${hours % 24} h`
    : `${hours} h ${Math.floor((seconds % 3600) / 60)} min`;
}

function LatencyTable({ title, rows, empty }: { title: string; rows: Row[]; empty: string }) {
  return (
    <Card as="section" className="panel overflow-x-auto p-4" aria-label={title}>
      <h2 className="mb-3 text-lg">{title}</h2>
      {rows.length === 0 ? (
        <p className="text-sm text-sand-400">{empty}</p>
      ) : (
        <table className="w-full min-w-[32rem] text-left text-sm">
          <thead className="text-xs text-sand-400">
            <tr>
              <th className="py-1 pr-3 font-normal">
                <Phrase>{'Name'}</Phrase>
              </th>
              <th className="py-1 pr-3 font-normal">
                <Phrase>{'Calls'}</Phrase>
              </th>
              <th className="py-1 pr-3 font-normal">
                <Phrase>{'Errors'}</Phrase>
              </th>
              <th className="py-1 pr-3 font-normal">
                <Phrase>{'Median'}</Phrase>
              </th>
              <th className="py-1 font-normal">
                <Phrase>{'95th percentile'}</Phrase>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.key} className="border-t border-sand-200/10">
                <td className="py-1 pr-3 font-mono text-xs break-all">{row.key}</td>
                <td className="py-1 pr-3">{row.count}</td>
                <td className={`py-1 pr-3 ${row.errors ? 'text-status-warn' : ''}`}>{row.errors}</td>
                <td className="py-1 pr-3">{ms(row.p50)}</td>
                <td className="py-1">{ms(row.p95)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </Card>
  );
}

/** #23: operator overview for administrators without Grafana. Refreshes every 15 seconds while visible. */
export function AdminHealth() {
  const fmt = useFormat();
  const trPhrase = usePhrase();
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    const result = await adminFetch<Overview>('/api/v2/admin/health');
    if (result.ok === false) setError(result.error);
    else {
      setError('');
      setData(result.data);
    }
  }, []);
  useEffect(() => {
    void load();
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') void load();
    }, 15_000);
    return () => clearInterval(timer);
  }, [load]);

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" onClick={() => void load()}>
          <Phrase>{'Refresh'}</Phrase>
        </Button>
        {data && (
          <p className="text-xs text-sand-400">
            <Phrase>{'Updated'}</Phrase> {fmt.time(data.checkedAt)}
          </p>
        )}
      </div>
      {error && (
        <p role="alert" className="text-sm text-status-danger">
          {error}
        </p>
      )}
      {data && (
        <>
          <dl className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {[
              ['Version', data.version],
              ['Uptime', uptime(data.uptimeSeconds)],
              ['Memory', `${mb(data.memory.rss)} (heap ${mb(data.memory.heapUsed)})`],
              ['Event loop p99', `${Math.round(data.eventLoop.p99 * 1000)} ms`],
              ['API requests', String(data.totals.requests)],
              ['Server errors', String(data.totals.serverErrors)],
            ].map(([label, value]) => (
              <Card as="div" key={label} className="panel p-3">
                <dt className="text-xs text-sand-400">{label}</dt>
                <dd className="mt-1 text-lg text-sand-50">{value}</dd>
              </Card>
            ))}
          </dl>
          <Card as="section" className="panel p-4" aria-label={trPhrase('Background jobs')}>
            <h2 className="mb-3 text-lg">
              <Phrase>{'Background jobs'}</Phrase>
            </h2>
            <ul className="grid gap-2 text-sm sm:grid-cols-2">
              {data.workers.map((worker) => (
                <li key={worker.name} className="flex flex-wrap justify-between gap-2 border-b border-sand-200/10 pb-1">
                  <span className="font-mono text-xs">{worker.name}</span>
                  <span
                    className={
                      worker.health?.lastOk === false || worker.health?.pausedUntil
                        ? 'text-status-warn'
                        : 'text-sand-300'
                    }
                  >
                    {!worker.health?.lastRunAt ? (
                      <Phrase>{'Not run yet'}</Phrase>
                    ) : worker.health.pausedUntil ? (
                      `Paused after failures until ${fmt.time(worker.health.pausedUntil)}`
                    ) : (
                      `${worker.health.lastOk ? 'OK' : `Failed (${worker.health.consecutiveFailures} in a row)`} · ${fmt.time(worker.health.lastRunAt)}`
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
          <LatencyTable title={trPhrase('API routes')} rows={data.http} empty="No API requests yet." />
          <LatencyTable
            title={trPhrase('Console and Discord adapter')}
            rows={data.upstream}
            empty="No upstream calls yet."
          />
          <LatencyTable title={trPhrase('Redis commands')} rows={data.redis} empty="No Redis commands yet." />
          <LatencyTable
            title={trPhrase('Background job runs')}
            rows={data.jobs}
            empty="No job runs in this process yet."
          />
          <Card as="section" className="panel overflow-x-auto p-4" aria-label={trPhrase('Shared cache')}>
            <h2 className="mb-3 text-lg">
              <Phrase>{'Shared cache'}</Phrase>
            </h2>
            {data.caches.length === 0 ? (
              <p className="text-sm text-sand-400">
                <Phrase>{'No cache activity yet.'}</Phrase>
              </p>
            ) : (
              <table className="w-full min-w-[28rem] text-left text-sm">
                <thead className="text-xs text-sand-400">
                  <tr>
                    <th className="py-1 pr-3 font-normal">
                      <Phrase>{'Family'}</Phrase>
                    </th>
                    <th className="py-1 pr-3 font-normal">
                      <Phrase>{'Hit rate'}</Phrase>
                    </th>
                    <th className="py-1 pr-3 font-normal">
                      <Phrase>{'Misses'}</Phrase>
                    </th>
                    <th className="py-1 font-normal">
                      <Phrase>{'Refresh failures'}</Phrase>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {data.caches.map((cache) => (
                    <tr key={cache.family} className="border-t border-sand-200/10">
                      <td className="py-1 pr-3 font-mono text-xs">{cache.family}</td>
                      <td className="py-1 pr-3">
                        {cache.hitRatio === null ? '–' : `${Math.round(cache.hitRatio * 100)}%`}
                      </td>
                      <td className="py-1 pr-3">{cache.misses}</td>
                      <td className={`py-1 ${cache.refreshFailures ? 'text-status-warn' : ''}`}>
                        {cache.refreshFailures}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
