'use client';
import { useCallback, useEffect, useState } from 'react';
import { currentAddress } from '../../../components/navigation/address-boot';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { adminFetch } from '../../admin/components/admin-client';
import { auditFiltersToQuery, type AuditFilters } from '../audit-filters';
import { AuditTable, staffInputClass, type AuditRow } from './staff-ui';
import { usePhrase } from '../../../lib/i18n/context';

type Reply = { stored: boolean; scope: 'all' | 'moderation'; events: AuditRow[] };
type Form = { q: string; actor: string; outcome: string; from: string; to: string };

const PAGE_PATH = '/admin/audit';

function toForm(filters: AuditFilters): Form {
  return {
    q: filters.q ?? '',
    actor: filters.actor ?? '',
    outcome: filters.outcome ?? '',
    from: filters.from ?? '',
    to: filters.to ?? '',
  };
}

function toFilters(form: Form, limit?: number): AuditFilters {
  return {
    ...(form.q.trim() ? { q: form.q.trim().toLowerCase() } : {}),
    ...(form.actor.trim() ? { actor: form.actor.trim() } : {}),
    ...(form.outcome ? { outcome: form.outcome as AuditFilters['outcome'] } : {}),
    ...(form.from ? { from: form.from } : {}),
    ...(form.to ? { to: form.to } : {}),
    ...(limit ? { limit } : {}),
  };
}

/**
 * Searchable audit log for administrators and owners. Filters (action, person, outcome and a UTC date range, #151)
 * combine, are kept in the page address and drive both the list and the CSV download, which the server builds from
 * the same query string so the file always matches the rows on screen.
 */
export function StaffAudit({ canExportJson, initial }: { canExportJson: boolean; initial: AuditFilters }) {
  const trPhrase = usePhrase();
  const [form, setForm] = useState<Form>(() => toForm(initial));
  // The filters behind the list currently shown. Downloads use these, not unsubmitted edits in the form.
  const [applied, setApplied] = useState<AuditFilters>(initial);
  const [data, setData] = useState<Reply | null>(null);
  const [error, setError] = useState('');
  const set = (patch: Partial<Form>) => setForm((previous) => ({ ...previous, ...patch }));

  const load = useCallback(async (filters: AuditFilters) => {
    const result = await adminFetch<Reply>(`/api/v2/staff/audit${auditFiltersToQuery(filters)}`);
    if (result.ok === false) setError(result.error);
    else {
      setError('');
      setData(result.data);
    }
  }, []);
  useEffect(() => {
    void load(applied);
    // Keep the page address in step with the list, so a reload or a shared link reopens the same view.
    const address = new URL(currentAddress(), window.location.origin);
    if (address.pathname !== PAGE_PATH) return;
    const next = `${PAGE_PATH}${auditFiltersToQuery(applied)}`;
    if (address.pathname + address.search !== next) window.history.replaceState(window.history.state, '', next);
  }, [applied, load]);

  const query = auditFiltersToQuery(applied);
  const csvHref = `/api/v2/staff/audit-export${query ? `${query}&` : '?'}format=csv`;
  const dateError =
    form.from && form.to && form.from > form.to ? 'The start date must be on or before the end date.' : '';

  return (
    <div className="grid grid-cols-1 gap-4">
      <form
        className="flex flex-wrap items-end gap-2"
        aria-label={trPhrase('Audit filters')}
        onSubmit={(event) => {
          event.preventDefault();
          if (dateError) return;
          setApplied(toFilters(form, applied.limit));
        }}
      >
        <label className="grid gap-1 text-sm">
          <span>Action contains</span>
          <input
            className={staffInputClass}
            value={form.q}
            maxLength={64}
            onChange={(event) => set({ q: event.target.value })}
            placeholder="auth.login"
          />
        </label>
        <label className="grid gap-1 text-sm">
          <span>By (Discord ID)</span>
          <input
            className={staffInputClass}
            value={form.actor}
            inputMode="numeric"
            maxLength={25}
            onChange={(event) => set({ actor: event.target.value.replace(/\D/g, '') })}
          />
        </label>
        <label className="grid gap-1 text-sm">
          <span>Outcome</span>
          <select
            className={staffInputClass}
            value={form.outcome}
            onChange={(event) => set({ outcome: event.target.value })}
          >
            <option value="">{trPhrase('Any')}</option>
            <option value="success">{trPhrase('Success')}</option>
            <option value="failure">{trPhrase('Failure')}</option>
            <option value="denied">{trPhrase('Denied')}</option>
          </select>
        </label>
        <label className="grid gap-1 text-sm">
          <span>From (ET)</span>
          <input
            className={staffInputClass}
            type="date"
            value={form.from}
            onChange={(event) => set({ from: event.target.value })}
          />
        </label>
        <label className="grid gap-1 text-sm">
          <span>To (ET)</span>
          <input
            className={staffInputClass}
            type="date"
            value={form.to}
            aria-invalid={dateError ? true : undefined}
            onChange={(event) => set({ to: event.target.value })}
          />
        </label>
        <Button type="submit" disabled={Boolean(dateError)}>
          {trPhrase('Search')}
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={() => {
            setForm(toForm({}));
            setApplied({});
          }}
        >
          {trPhrase('Clear')}
        </Button>
        <a className="text-sm underline underline-offset-4" href={csvHref} download>
          {trPhrase('Download CSV')}
        </a>
        {canExportJson && (
          <a className="text-sm underline underline-offset-4" href={`/api/v2/staff/audit-export${query}`} download>
            {trPhrase('Download JSON')}
          </a>
        )}
      </form>
      {dateError && (
        <p role="alert" className="text-sm text-status-danger">
          {dateError}
        </p>
      )}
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
      <Card as="section" aria-label={trPhrase('Audit events')} className="panel p-5">
        {data && <AuditTable rows={data.events} caption={trPhrase('Audit events')} />}
      </Card>
    </div>
  );
}
