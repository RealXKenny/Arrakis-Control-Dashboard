'use client';
import { useCallback, useEffect, useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { adminFetch } from '../../admin/components/admin-client';
import { AuditTable, staffInputClass, type AuditRow } from './staff-ui';

type Reply = { stored: boolean; scope: 'all' | 'moderation'; events: AuditRow[] };

/** Searchable audit log: every security event for administrators and owners. */
export function StaffAudit({ canExport }: { canExport: boolean }) {
  const [q, setQ] = useState('');
  const [actor, setActor] = useState('');
  const [outcome, setOutcome] = useState('');
  const [data, setData] = useState<Reply | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(async (filters: { q: string; actor: string; outcome: string }) => {
    const params = new URLSearchParams();
    if (filters.q.trim()) params.set('q', filters.q.trim());
    if (filters.actor.trim()) params.set('actor', filters.actor.trim());
    if (filters.outcome) params.set('outcome', filters.outcome);
    const result = await adminFetch<Reply>(`/api/v2/staff/audit?${params}`);
    if (result.ok === false) setError(result.error);
    else {
      setError('');
      setData(result.data);
    }
  }, []);
  useEffect(() => {
    void load({ q: '', actor: '', outcome: '' });
  }, [load]);

  return (
    <div className="grid gap-4">
      <form
        className="flex flex-wrap items-end gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          void load({ q, actor, outcome });
        }}
      >
        <label className="grid gap-1 text-sm">
          <span>Event contains</span>
          <input
            className={staffInputClass}
            value={q}
            maxLength={64}
            onChange={(event) => setQ(event.target.value)}
            placeholder="auth.login"
          />
        </label>
        <label className="grid gap-1 text-sm">
          <span>By (Discord ID)</span>
          <input
            className={staffInputClass}
            value={actor}
            inputMode="numeric"
            maxLength={25}
            onChange={(event) => setActor(event.target.value.replace(/\D/g, ''))}
          />
        </label>
        <label className="grid gap-1 text-sm">
          <span>Outcome</span>
          <select className={staffInputClass} value={outcome} onChange={(event) => setOutcome(event.target.value)}>
            <option value="">Any</option>
            <option value="success">Success</option>
            <option value="failure">Failure</option>
            <option value="denied">Denied</option>
          </select>
        </label>
        <Button type="submit">Search</Button>
        {canExport && (
          <a className="text-sm underline underline-offset-4" href="/api/v2/staff/audit-export" download>
            Download JSON
          </a>
        )}
      </form>
      {error && (
        <p role="alert" className="text-sm text-status-danger">
          {error}
        </p>
      )}
      {data && !data.stored && (
        <p className="text-sm text-status-warn">
          AUDIT_LOG_REDIS is off, so events go to the console log only and this list stays empty.
        </p>
      )}
      <Card as="section" aria-label="Audit events" className="panel p-5">
        {data && <AuditTable rows={data.events} caption="Audit events" />}
      </Card>
    </div>
  );
}
