import { Phrase } from '../../../lib/i18n/context';
import { Card } from '../../../components/ui/card';
import { LocalTime } from '../../../components/ui/local-time';
import { StatusBadge } from '../../../components/ui/status-badge';
import { formatDuration, median } from '../duration';
import { readRestartHistory } from '../server/restart-history';

/** Shown before the rest fold away under "Show older restarts", so the page stays short on a phone. */
const VISIBLE = 8;

type Row = Awaited<ReturnType<typeof readRestartHistory>>[number];

function RestartRow({ item }: { item: Row }) {
  const ok = item.result === 'Succeeded';
  return (
    <li className="grid grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-0.5 border-b border-sand-200/10 py-2.5 text-sm last:border-b-0">
      <StatusBadge tone={ok ? 'success' : 'danger'}>
        {ok ? <Phrase>{'Completed'}</Phrase> : <Phrase>{'Failed'}</Phrase>}
      </StatusBadge>
      <span className="min-w-0">
        <LocalTime value={item.finishedAt} className="text-sand-100" />
        <span className="block truncate text-xs text-sand-400">
          {item.scope === 'battlegroup' ? <Phrase>{'All servers'}</Phrase> : item.map || item.scope}
        </span>
      </span>
      <span className="font-mono text-xs text-sand-300">{formatDuration(item.durationSeconds)}</span>
    </li>
  );
}

export async function RestartHistory() {
  let rows: Awaited<ReturnType<typeof readRestartHistory>> | null;
  try {
    rows = await readRestartHistory();
  } catch {
    rows = null;
  }
  const failed = rows?.filter((item) => item.result !== 'Succeeded').length ?? 0;
  const typical = rows
    ? median(rows.filter((item) => item.result === 'Succeeded').map((item) => item.durationSeconds))
    : null;
  return (
    <Card as="section" className="panel mb-6 p-6" aria-labelledby="restart-history-heading">
      <h2 id="restart-history-heading" className="text-lg">
        <Phrase>{'Recent verified restarts'}</Phrase>
      </h2>
      <p className="mt-2 text-sm text-sand-400">
        <Phrase>{'Console restart records do not establish an incident or its cause.'}</Phrase>
      </p>
      {rows === null ? (
        <p className="mt-3 text-sm">
          <Phrase>{'Restart history is unavailable.'}</Phrase>
        </p>
      ) : rows.length === 0 ? (
        <p className="mt-3 text-sm">
          <Phrase>{'No restart records were reported.'}</Phrase>
        </p>
      ) : (
        <>
          <dl className="mt-4 grid grid-cols-3 gap-3 text-center">
            <div className="rounded-xl border border-sand-200/10 px-2 py-2">
              <dt className="font-mono text-[0.6875rem] uppercase tracking-widest text-sand-400">
                <Phrase>{'Restarts'}</Phrase>
              </dt>
              <dd className="mt-1 text-lg font-semibold text-sand-50">{rows.length}</dd>
            </div>
            <div className="rounded-xl border border-sand-200/10 px-2 py-2">
              <dt className="font-mono text-[0.6875rem] uppercase tracking-widest text-sand-400">
                <Phrase>{'Failed'}</Phrase>
              </dt>
              <dd className={`mt-1 text-lg font-semibold ${failed ? 'text-status-danger' : 'text-sand-50'}`}>
                {failed}
              </dd>
            </div>
            <div className="rounded-xl border border-sand-200/10 px-2 py-2">
              <dt className="font-mono text-[0.6875rem] uppercase tracking-widest text-sand-400">
                <Phrase>{'Typical length'}</Phrase>
              </dt>
              <dd className="mt-1 text-lg font-semibold text-sand-50">
                {typical === null ? '—' : formatDuration(typical)}
              </dd>
            </div>
          </dl>
          <ul className="mt-3">
            {rows.slice(0, VISIBLE).map((item) => (
              <RestartRow key={item.id} item={item} />
            ))}
          </ul>
          {rows.length > VISIBLE && (
            <details className="group mt-1">
              <summary className="cursor-pointer py-2 text-sm text-spice-300 hover:text-spice-200">
                <Phrase>{'Show older restarts'}</Phrase> ({rows.length - VISIBLE})
              </summary>
              <ul>
                {rows.slice(VISIBLE).map((item) => (
                  <RestartRow key={item.id} item={item} />
                ))}
              </ul>
            </details>
          )}
        </>
      )}
    </Card>
  );
}
