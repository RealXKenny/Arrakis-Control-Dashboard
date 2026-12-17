'use client';
import { useCallback, useEffect, useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { adminFetch } from '../../admin/components/admin-client';
import {
  STAFF_LABELS,
  TIMEOUT_HOURS,
  type MemberMatch,
  type Restriction,
  type StaffLevel,
  type StaffNote,
  type TimelineEntry,
} from '../model';
import { staffInputClass, useStaffAction, when } from './staff-ui';
import type { WatchView } from '../watchlist';
import { MemberWatch, WatchlistPanel } from './staff-watchlist';
import { useFormat } from '../../../lib/i18n/use-format';
import { usePhrase } from '../../../lib/i18n/context';

type Lookup = {
  id: string;
  member: { username: string | null; displayName: string | null; joinedAt: string | null; roleCount: number } | null;
  hasAccount: boolean;
  character: string | null;
  lastSeenAt: number | null;
  timeline: TimelineEntry[];
  level: StaffLevel;
  grant: { level: string; at: number } | null;
  restriction: Restriction | null;
  notes: StaffNote[];
  watch: WatchView | null;
  canAct: boolean;
  canBan: boolean;
};

const hoursLabel = (hours: number) =>
  hours < 24 ? `${hours} hour${hours === 1 ? '' : 's'}` : `${hours / 24} day${hours === 24 ? '' : 's'}`;

const SNOWFLAKE = /^\d{15,25}$/;
const MATCHED: Record<MemberMatch['matched'], string> = {
  id: 'Discord ID',
  name: 'Name',
  character: 'Character',
  discord: 'Discord search',
};
const TONES: Record<TimelineEntry['tone'], string> = {
  danger: 'bg-status-danger',
  warn: 'bg-status-warn',
  info: 'bg-sand-400',
  good: 'bg-ibad-300',
};
const SOURCES: Record<TimelineEntry['source'], string> = {
  discord: 'Discord',
  dashboard: 'Dashboard',
  note: 'Note',
  account: 'Account',
};

/** One history per member: Discord moderation, dashboard actions, notes and sign-up, newest first. */
function MemberTimeline({ entries }: { entries: TimelineEntry[] }) {
  const trPhrase = usePhrase();
  const fmt = useFormat();
  const [source, setSource] = useState<TimelineEntry['source'] | 'all'>('all');
  const shown = source === 'all' ? entries : entries.filter((entry) => entry.source === source);
  return (
    <div className="grid gap-3 border-t border-sand-200/10 pt-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold">{trPhrase('History')}</h3>
        <label className="flex items-center gap-2 text-sm">
          <span className="text-sand-400">Show</span>
          <select
            className={staffInputClass}
            value={source}
            onChange={(event) => setSource(event.target.value as TimelineEntry['source'] | 'all')}
          >
            <option value="all">{trPhrase('Everything')}</option>
            <option value="discord">{trPhrase('Discord moderation')}</option>
            <option value="dashboard">{trPhrase('Dashboard actions')}</option>
            <option value="note">{trPhrase('Notes')}</option>
          </select>
        </label>
      </div>
      {shown.length ? (
        <ol className="grid gap-0" aria-label={trPhrase('Member history')}>
          {shown.map((entry) => (
            <li key={entry.id} className="relative grid grid-cols-[1rem_1fr] gap-3 pb-3">
              <span aria-hidden className={`mt-1.5 size-2.5 rounded-full ${TONES[entry.tone]}`} />
              <div className="grid gap-0.5 text-sm">
                <p className="flex flex-wrap items-baseline gap-x-2">
                  <span className="font-semibold text-sand-100">{entry.title}</span>
                  <span className="text-xs uppercase tracking-wide text-sand-400">{SOURCES[entry.source]}</span>
                </p>
                {entry.detail && <p className="whitespace-pre-wrap text-sand-200">{entry.detail}</p>}
                <p className="text-xs text-sand-400">
                  {when(fmt, entry.at)}
                  {entry.by ? (
                    <>
                      {' · by '}
                      <span className={SNOWFLAKE.test(entry.by) ? 'font-mono' : undefined}>{entry.by}</span>
                    </>
                  ) : null}
                </p>
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <p className="text-sm text-sand-300">
          Nothing recorded yet. Discord bans, kicks and timeouts show here once the bot (2.0.24 or newer) reports them.
        </p>
      )}
    </div>
  );
}

/** Find a member by name, character or Discord ID and manage their dashboard access: notes, timeouts, bans, sign-out. */
export function StaffMembers({ initialId }: { initialId?: string }) {
  const trPhrase = usePhrase();
  const fmt = useFormat();
  const [query, setQuery] = useState(initialId ?? '');
  const [matches, setMatches] = useState<MemberMatch[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [found, setFound] = useState<Lookup | null>(null);
  const [lookupError, setLookupError] = useState('');
  const [note, setNote] = useState('');
  const [hours, setHours] = useState<number>(24);
  const [reason, setReason] = useState('');
  // Bumped after every member action so the watchlist panel reads the list again.
  const [listVersion, setListVersion] = useState(0);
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

  async function search(text: string) {
    const value = text.trim();
    if (SNOWFLAKE.test(value)) {
      setMatches(null);
      await lookup(value);
      return;
    }
    setSearching(true);
    setLookupError('');
    const result = await adminFetch<{ matches: MemberMatch[] }>(`/api/v2/staff/member?q=${encodeURIComponent(value)}`);
    setSearching(false);
    if (result.ok === false) {
      setMatches(null);
      setLookupError(result.error);
      return;
    }
    setMatches(result.data.matches);
    // One clear hit opens straight away.
    if (result.data.matches.length === 1) await lookup(result.data.matches[0]!.id);
  }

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
      // The history includes notes and access changes: read it again.
      if (found) void lookup(found.id);
      setListVersion((value) => value + 1);
      return text;
    });

  return (
    <div className="grid gap-4">
      <form
        className="flex flex-wrap items-end gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          void search(query);
        }}
      >
        <label className="grid min-w-64 flex-1 gap-1 text-sm">
          <span>Name, character or Discord ID</span>
          <input
            className={staffInputClass}
            type="search"
            autoComplete="off"
            value={query}
            maxLength={64}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="e.g. Paul, Muad'Dib or 301914254000000000"
          />
        </label>
        <Button type="submit" disabled={searching || query.trim().length < 2}>
          {searching ? 'Searching…' : 'Search'}
        </Button>
      </form>
      {matches && matches.length !== 1 && (
        <Card as="section" aria-label={trPhrase('Search results')} className="panel grid gap-2 p-4">
          {matches.length === 0 ? (
            <p className="text-sm text-sand-300">
              Nobody found. Character names are known once the member has opened the dashboard with a linked character.
            </p>
          ) : (
            <ul className="grid gap-1">
              {matches.map((match) => (
                <li key={match.id}>
                  <Button
                    type="button"
                    variant={found?.id === match.id ? 'secondary' : 'ghost'}
                    className="flex w-full flex-wrap items-baseline justify-between gap-2 text-left"
                    onClick={() => void lookup(match.id)}
                  >
                    <span>
                      <span className="font-semibold text-sand-100">
                        {match.displayName ?? match.username ?? 'Unknown name'}
                      </span>
                      {match.username && match.displayName && match.username !== match.displayName ? (
                        <span className="text-sand-400"> @{match.username}</span>
                      ) : null}
                      {match.character ? <span className="text-sand-300"> · {match.character}</span> : null}
                    </span>
                    <span className="text-xs text-sand-400">
                      {MATCHED[match.matched]} · <span className="font-mono">{match.id}</span>
                    </span>
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}
      {lookupError && (
        <p role="alert" className="text-sm text-status-danger">
          {lookupError}
        </p>
      )}
      {found && (
        <Card as="section" aria-label={trPhrase('Member')} className="panel grid gap-4 p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-lg">
              {found.member?.displayName ?? found.member?.username ?? 'Not in the Discord server'}
            </h2>
            <p className="font-mono text-xs text-sand-300">{found.id}</p>
          </div>
          <dl className="grid gap-x-4 gap-y-2 text-sm sm:grid-cols-3 lg:grid-cols-6">
            <div>
              <dt className="text-sand-400">Character</dt>
              <dd>{found.character ?? 'Not known yet'}</dd>
            </div>
            <div>
              <dt className="text-sand-400">Last seen on the dashboard</dt>
              <dd>{found.lastSeenAt ? when(fmt, found.lastSeenAt) : 'Never'}</dd>
            </div>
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
              <dd>{when(fmt, found.member?.joinedAt)}</dd>
            </div>
            <div>
              <dt className="text-sand-400">Access</dt>
              <dd className={found.restriction ? 'text-status-warn' : 'text-ibad-300'}>
                {found.restriction
                  ? found.restriction.kind === 'ban'
                    ? 'Banned from the dashboard'
                    : `Timed out until ${when(fmt, found.restriction.until)}`
                  : 'Normal'}
              </dd>
            </div>
          </dl>
          {found.restriction && (
            <p className="text-sm text-sand-300">
              Reason: {found.restriction.reason} · by <span className="font-mono">{found.restriction.by}</span> on{' '}
              {when(fmt, found.restriction.at)}
            </p>
          )}

          {found.canAct ? (
            <div className="grid gap-3 border-t border-sand-200/10 pt-4">
              <h3 className="font-semibold">{trPhrase('Access')}</h3>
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
                  {trPhrase('Time out')}
                </Button>
                {found.canBan && (
                  <Button
                    type="button"
                    variant="danger"
                    disabled={action.busy || reason.trim().length < 3}
                    onClick={() => void post({ action: 'ban', id: found.id, reason }, 'Banned from the dashboard.')}
                  >
                    {trPhrase('Ban')}
                  </Button>
                )}
                {found.restriction && (
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={action.busy}
                    onClick={() => void post({ action: 'lift', id: found.id }, 'Access restored.')}
                  >
                    {trPhrase('Lift restriction')}
                  </Button>
                )}
                <Button
                  type="button"
                  variant="secondary"
                  disabled={action.busy}
                  onClick={() => void post({ action: 'sign-out', id: found.id }, 'Signed out on every device.')}
                >
                  {trPhrase('Sign out everywhere')}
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

          <MemberTimeline entries={found.timeline} />

          <MemberWatch id={found.id} character={found.character} watch={found.watch} busy={action.busy} post={post} />

          <div className="grid gap-3 border-t border-sand-200/10 pt-4">
            <h3 className="font-semibold">{trPhrase('Staff notes')}</h3>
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
                {trPhrase('Add note')}
              </Button>
            </form>
            {found.notes.length ? (
              <ul className="grid gap-2">
                {found.notes.map((entry) => (
                  <li key={entry.id} className="rounded-xl border border-sand-200/10 p-3 text-sm">
                    <p className="whitespace-pre-wrap text-sand-100">{entry.text}</p>
                    <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-sand-400">
                      <span>
                        <span className="font-mono">{entry.by}</span> · {when(fmt, entry.at)}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        disabled={action.busy}
                        onClick={() =>
                          void post({ action: 'remove-note', id: found.id, noteId: entry.id }, 'Note removed.')
                        }
                      >
                        {trPhrase('Remove')}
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
      <WatchlistPanel
        version={listVersion}
        onOpen={(id) => {
          setQuery(id);
          setMatches(null);
          void lookup(id);
        }}
      />
    </div>
  );
}
