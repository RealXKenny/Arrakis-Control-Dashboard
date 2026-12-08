'use client';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { adminFetch } from '../../admin/components/admin-client';
import type { Restriction } from '../model';
import { AuditTable, when, type AuditRow } from './staff-ui';

type Overview = { restrictions: Array<Restriction & { id: string }>; activity: AuditRow[] };

/** Moderator hub panels: members who are timed out or banned, and recent staff activity. */
export function StaffOverview() {
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    const result = await adminFetch<Overview>('/api/v2/staff/overview');
    if (result.ok === false) setError(result.error);
    else {
      setError('');
      setData(result.data);
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="grid gap-4">
      <div className="flex items-center gap-3">
        <Button type="button" onClick={() => void load()}>
          Refresh
        </Button>
        {error && (
          <p role="alert" className="text-sm text-status-danger">
            {error}
          </p>
        )}
      </div>
      <Card as="section" aria-labelledby="restricted-title" className="panel grid gap-3 p-5">
        <h2 id="restricted-title" className="text-lg">
          Restricted members {data ? `(${data.restrictions.length})` : ''}
        </h2>
        {data && data.restrictions.length === 0 && (
          <p className="text-sm text-sand-300">Nobody is timed out or banned.</p>
        )}
        {data && data.restrictions.length > 0 && (
          <ul className="grid gap-2 text-sm">
            {data.restrictions.map((row) => (
              <li
                key={row.id}
                className="flex flex-wrap items-baseline justify-between gap-2 border-t border-sand-200/10 pt-2"
              >
                <Link className="font-mono underline-offset-4 hover:underline" href={`/mod/members?id=${row.id}`}>
                  {row.id}
                </Link>
                <span className={row.kind === 'ban' ? 'text-status-danger' : 'text-status-warn'}>
                  {row.kind === 'ban' ? 'Banned' : `Timed out until ${when(row.until)}`}
                </span>
                <span className="w-full text-sand-300">{row.reason}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
      <Card as="section" aria-labelledby="activity-title" className="panel grid gap-3 p-5">
        <h2 id="activity-title" className="text-lg">
          Recent staff activity
        </h2>
        {data && <AuditTable rows={data.activity} caption="Recent staff activity" />}
      </Card>
    </div>
  );
}
