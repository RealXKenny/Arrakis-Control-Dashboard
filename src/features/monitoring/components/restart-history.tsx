import { Phrase } from '../../../lib/i18n/context';
import { Card } from '../../../components/ui/card';
import { LocalTime } from '../../../components/ui/local-time';
import { readRestartHistory } from '../server/restart-history';

export async function RestartHistory() {
  let rows: Awaited<ReturnType<typeof readRestartHistory>> | null;
  try {
    rows = await readRestartHistory();
  } catch {
    rows = null;
  }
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
        <ul className="mt-3 space-y-3">
          {rows.map((item) => (
            <li key={item.id} className="text-sm">
              <strong>
                {item.scope === 'battlegroup' ? <Phrase>{'All servers'}</Phrase> : item.map || item.scope}
              </strong>
              {' — '}
              {item.result === 'Succeeded' ? <Phrase>{'completed'}</Phrase> : <Phrase>{'failed'}</Phrase>};{' '}
              <LocalTime value={item.finishedAt} />
              <Phrase>{'; duration'}</Phrase> {Math.round(item.durationSeconds)} seconds.
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
