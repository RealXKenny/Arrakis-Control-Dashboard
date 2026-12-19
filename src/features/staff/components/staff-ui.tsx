'use client';
import { useState } from 'react';
import { adminFetch, type AdminResult } from '../../admin/components/admin-client';
import { StepUpPrompt } from '../../admin/components/step-up-prompt';
import { useFormat, type Formatters } from '../../../lib/i18n/use-format';
import { usePhrase } from '../../../lib/i18n/context';

export { adminInputClass as staffInputClass } from '../../admin/components/admin-client';

type StepUp = 'verify-code' | 'enrol' | 'sign-in-again';

/**
 * Shared state for a staff screen's write actions: busy flag, error and status lines, and the step-up prompt that
 * retries the last action once the code is accepted.
 */
export function useStaffAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [stepUp, setStepUp] = useState<StepUp | null>(null);
  const [retry, setRetry] = useState<(() => void) | null>(null);

  async function run<T>(url: string, body: unknown, done: (data: T) => string | void): Promise<AdminResult<T>> {
    setBusy(true);
    setError('');
    setMessage('');
    const result = await adminFetch<T>(url, body);
    setBusy(false);
    if (result.ok === false) {
      if (result.stepUp) {
        setStepUp(result.stepUp);
        setRetry(() => () => void run(url, body, done));
      } else setError(result.error);
      return result;
    }
    setStepUp(null);
    setRetry(null);
    const text = done(result.data);
    if (text) setMessage(text);
    return result;
  }

  const feedback = (
    <>
      {stepUp && (
        <StepUpPrompt
          reason={stepUp}
          onVerified={() => {
            setStepUp(null);
            retry?.();
          }}
        />
      )}
      {error && (
        <p role="alert" className="text-sm text-status-danger">
          {error}
        </p>
      )}
      {message && (
        <p role="status" className="text-sm text-ibad-300">
          {message}
        </p>
      )}
    </>
  );
  return { busy, run, feedback, setError };
}

export function when(fmt: Formatters, at: number | string | null | undefined): string {
  if (at === null || at === undefined) return '—';
  const date = new Date(at);
  return Number.isNaN(date.getTime()) ? '—' : fmt.dateTime(date);
}

export type AuditRow = {
  id: string;
  at: string;
  event: string;
  outcome: 'success' | 'failure' | 'denied';
  actor?: string;
  data?: Record<string, string | number | boolean>;
};

/** A compact audit table shared by the moderator hub and the audit log page. */
export function AuditTable({ rows, caption }: { rows: AuditRow[]; caption: string }) {
  const trPhrase = usePhrase();
  const fmt = useFormat();
  if (!rows.length) return <p className="text-sm text-sand-300">No events recorded yet.</p>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            <th scope="col" className="py-2 pr-3">
              {trPhrase('When')}
            </th>
            <th scope="col" className="py-2 pr-3">
              {trPhrase('Event')}
            </th>
            <th scope="col" className="py-2 pr-3">
              {trPhrase('Outcome')}
            </th>
            <th scope="col" className="py-2 pr-3">
              {trPhrase('By')}
            </th>
            <th scope="col" className="py-2">
              {trPhrase('Details')}
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="border-t border-sand-200/10 align-top">
              <td className="py-2 pr-3 whitespace-nowrap">{when(fmt, row.at)}</td>
              <td className="py-2 pr-3 font-mono text-xs">{row.event}</td>
              <td
                className={`py-2 pr-3 ${row.outcome === 'success' ? 'text-ibad-300' : row.outcome === 'denied' ? 'text-status-warn' : 'text-status-danger'}`}
              >
                {row.outcome}
              </td>
              <td className="py-2 pr-3 font-mono text-xs">{row.actor ?? '—'}</td>
              <td className="py-2 font-mono text-xs break-all text-sand-300">
                {row.data
                  ? Object.entries(row.data)
                      .map(([key, value]) => `${key}=${String(value)}`)
                      .join(' · ')
                  : ''}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
