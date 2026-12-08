'use client';
import { useCallback, useEffect, useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { adminFetch } from '../../admin/components/admin-client';
import { STAFF_LABELS, TIMEOUT_HOURS, type Restriction, type StaffLevel, type StaffNote } from '../model';
import { staffInputClass, useStaffAction, when } from './staff-ui';

type Lookup = {
  id: string;
  member: { username: string | null; displayName: string | null; joinedAt: string | null; roleCount: number } | null;
  hasAccount: boolean;
  level: StaffLevel;
  grant: { level: string; at: number } | null;
  restriction: Restriction | null;
  notes: StaffNote[];
  canAct: boolean;
  canBan: boolean;
};

const hoursLabel = (hours: number) =>
  hours < 24 ? `${hours} hour${hours === 1 ? '' : 's'}` : `${hours / 24} day${hours === 24 ? '' : 's'}`;

/** Look up a member by Discord ID and manage their dashboard access: notes, timeouts, bans, sign-out. */
export function StaffMembers({ initialId }: { initialId?: string }) {
  const [query, setQuery] = useState(initialId ?? '');
  const [found, setFound] = useState<Lookup | null>(null);
  const [lookupError, setLookupError] = useState('');
  const [note, setNote] = useState('');
  const [hours, setHours] = useState<number>(24);
  const [reason, setReason] = useState('');
  const action = useStaffAction();

  const lookup = useCallback(async (id: string) => {
    setLookupError('');
    const result = await adminFetch<Lookup>(`/api/v2/staff/member?id=${encodeURIComponent(id.trim())}`);
    if (result.ok === false) {
      setFound(null);
      setLookupError(result.error);
    } else setFound(result.data);
  }, []);

  useEffect(() => {
    if (initialId) void lookup(initialId);
  }, [initialId, lookup]);

  const post = (body: Record<string, unknown>, text: string) =>
    action.run<{ notes?: StaffNote[]; restriction?: Restriction | null }>('/api/v2/staff/member', body, (data) => {
      setFound((current) =>
        current
          ? {
              ...current,
              ...(data.notes ? { notes: data.notes } : {}),
              ...(data.restriction !== undefined ? { restriction: data.restriction } : {}),
            }
          : current,
      );
      return text;
    });

  return (
    <div className="grid gap-4">
      <form
        className="flex flex-wrap items-end gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          void lookup(query);
        }}
      >
        <label className="grid gap-1 text-sm">
          <span>Discord user ID</span>
          <input
            className={staffInputClass}
            inputMode="numeric"
            autoComplete="off"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="e.g. 301914254000000000"
          />
        </label>
        <Button type="submit">Look up</Button>
      </form>
      {lookupError && (
        <p role="alert" className="text-sm text-status-danger">
          {lookupError}
        </p>
      )}
      {found && (
        <Card as="section" aria-label="Member" className="panel grid gap-4 p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-lg">
              {found.member?.displayName ?? found.member?.username ?? 'Not in the Discord server'}
            </h2>
            <p className="font-mono text-xs text-sand-300">{found.id}</p>
          </div>
          <dl className="grid gap-x-4 gap-y-2 text-sm sm:grid-cols-4">
            <div>
              <dt className="text-sand-400">Staff tier</dt>
              <dd>
                {STAFF_LABELS[found.level]}
                {found.grant ? ' (dashboard grant)' : ''}
              </dd>
            </div>
            <div>
              <dt className="text-sand-400">Dashboard account</dt>
              <dd>{found.hasAccount ? 'Yes' : 'Never signed in'}</dd>
            </div>
            <div>
              <dt className="text-sand-400">Joined Discord server</dt>
              <dd>{when(found.member?.joinedAt)}</dd>
            </div>
            <div>
              <dt className="text-sand-400">Access</dt>
              <dd className={found.restriction ? 'text-status-warn' : 'text-ibad-300'}>
                {found.restriction
                  ? found.restriction.kind === 'ban'
                    ? 'Banned from the dashboard'
                    : `Timed out until ${when(found.restriction.until)}`
                  : 'Normal'}
              </dd>
            </div>
          </dl>
          {found.restriction && (
            <p className="text-sm text-sand-300">
              Reason: {found.restriction.reason} · by <span className="font-mono">{found.restriction.by}</span> on{' '}
              {when(found.restriction.at)}
            </p>
          )}

          {found.canAct ? (
            <div className="grid gap-3 border-t border-sand-200/10 pt-4">
              <h3 className="font-semibold">Access</h3>
              <label className="grid gap-1 text-sm">
                <span>Reason (shown to staff only)</span>
                <input
                  className={staffInputClass}
                  value={reason}
                  maxLength={300}
                  onChange={(event) => setReason(event.target.value)}
                />
              </label>
              <div className="flex flex-wrap items-end gap-2">
                <label className="grid gap-1 text-sm">
                  <span>Timeout length</span>
                  <select
                    className={staffInputClass}
                    value={hours}
                    onChange={(event) => setHours(Number(event.target.value))}
                  >
                    {TIMEOUT_HOURS.map((value) => (
                      <option key={value} value={value}>
                        {hoursLabel(value)}
                      </option>
                    ))}
                  </select>
                </label>
                <Button
                  type="button"
                  disabled={action.busy || reason.trim().length < 3}
                  onClick={() =>
                    void post({ action: 'timeout', id: found.id, hours, reason }, `Timed out for ${hoursLabel(hours)}.`)
                  }
                >
                  Time out
                </Button>
                {found.canBan && (
                  <Button
                    type="button"
                    variant="danger"
                    disabled={action.busy || reason.trim().length < 3}
                    onClick={() => void post({ action: 'ban', id: found.id, reason }, 'Banned from the dashboard.')}
                  >
                    Ban
                  </Button>
                )}
                {found.restriction && (
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={action.busy}
                    onClick={() => void post({ action: 'lift', id: found.id }, 'Access restored.')}
                  >
                    Lift restriction
                  </Button>
                )}
                <Button
                  type="button"
                  variant="secondary"
                  disabled={action.busy}
                  onClick={() => void post({ action: 'sign-out', id: found.id }, 'Signed out on every device.')}
                >
                  Sign out everywhere
                </Button>
              </div>
              <p className="text-xs text-sand-400">
                A timeout or ban signs the member out at once and blocks sign-in until it ends or is lifted. It does not
                touch Discord or the game.
              </p>
            </div>
          ) : (
            <p className="text-sm text-sand-300">
              You can read this member&apos;s notes, but only staff of a higher tier can change their access.
            </p>
          )}

          <div className="grid gap-3 border-t border-sand-200/10 pt-4">
            <h3 className="font-semibold">Staff notes</h3>
            <form
              className="flex flex-wrap items-end gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                void post({ action: 'note', id: found.id, text: note }, 'Note added.').then((result) => {
                  if (result.ok) setNote('');
                });
              }}
            >
              <label className="grid min-w-64 flex-1 gap-1 text-sm">
                <span>New note</span>
                <input
                  className={staffInputClass}
                  value={note}
                  maxLength={1000}
                  onChange={(event) => setNote(event.target.value)}
                />
              </label>
              <Button type="submit" disabled={action.busy || note.trim().length < 2}>
                Add note
              </Button>
            </form>
            {found.notes.length ? (
              <ul className="grid gap-2">
                {found.notes.map((entry) => (
                  <li key={entry.id} className="rounded-xl border border-sand-200/10 p-3 text-sm">
                    <p className="whitespace-pre-wrap text-sand-100">{entry.text}</p>
                    <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-sand-400">
                      <span>
                        <span className="font-mono">{entry.by}</span> · {when(entry.at)}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        disabled={action.busy}
                        onClick={() =>
                          void post({ action: 'remove-note', id: found.id, noteId: entry.id }, 'Note removed.')
                        }
                      >
                        Remove
                      </Button>
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-sand-300">No notes yet.</p>
            )}
          </div>
          {action.feedback}
        </Card>
      )}
    </div>
  );
}
