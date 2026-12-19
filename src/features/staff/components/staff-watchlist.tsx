'use client';
import { useCallback, useEffect, useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { adminFetch, type AdminResult } from '../../admin/components/admin-client';
import { useFormat } from '../../../lib/i18n/use-format';
import { WATCHLIST_LIMITS, type WatchView } from '../watchlist';
import { staffInputClass, when } from './staff-ui';
import { usePhrase } from '../../../lib/i18n/context';

type Post = (body: Record<string, unknown>, text: string) => Promise<AdminResult<unknown>>;

/**
 * Watchlist controls on one member's card (#171). Staff who can open the Members page put the member on the list
 * with the character to look for, a note and how many days it lasts, or take them off. The character starts as the
 * one the dashboard last saw for the member, because that is the name the game reports at login.
 */
export function MemberWatch({
  id,
  character,
  watch,
  busy,
  post,
}: {
  id: string;
  character: string | null;
  watch: WatchView | null;
  busy: boolean;
  post: Post;
}) {
  const trPhrase = usePhrase();
  const fmt = useFormat();
  const [name, setName] = useState(character ?? '');
  const [note, setNote] = useState('');
  const [days, setDays] = useState<number>(WATCHLIST_LIMITS.defaultDays);

  // A different member opened in the same card: start from their character, not the last one typed.
  useEffect(() => {
    setName(character ?? '');
    setNote('');
    setDays(WATCHLIST_LIMITS.defaultDays);
  }, [id, character]);

  return (
    <div className="grid gap-3 border-t border-sand-200/10 pt-4">
      <h3 className="font-semibold">{trPhrase('Watchlist')}</h3>
      {watch ? (
        <div className="grid gap-2 rounded-xl border border-status-warn/40 p-3 text-sm">
          <p>
            Watching <strong>{watch.character}</strong> until {when(fmt, watch.expiresAt)}.
          </p>
          {watch.note && <p className="whitespace-pre-wrap text-sand-100">{watch.note}</p>}
          <p className="text-xs text-sand-400">
            Added by <span className="font-mono">{watch.by}</span> · {when(fmt, watch.at)}
            {watch.lastLoginAt !== null && <> · Last login seen {when(fmt, watch.lastLoginAt)}</>}
          </p>
          <div>
            <Button
              type="button"
              variant="ghost"
              disabled={busy}
              onClick={() => void post({ action: 'unwatch', id }, 'Taken off the watchlist.')}
            >
              {trPhrase('Remove from watchlist')}
            </Button>
          </div>
        </div>
      ) : (
        <form
          className="flex flex-wrap items-end gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            void post({ action: 'watch', id, character: name, note, days }, 'Added to the watchlist.');
          }}
        >
          <label className="grid min-w-48 flex-1 gap-1 text-sm">
            <span>Character</span>
            <input
              className={staffInputClass}
              value={name}
              required
              maxLength={WATCHLIST_LIMITS.character}
              onChange={(event) => setName(event.target.value)}
            />
          </label>
          <label className="grid min-w-64 flex-[2] gap-1 text-sm">
            <span>Why (optional)</span>
            <input
              className={staffInputClass}
              value={note}
              maxLength={WATCHLIST_LIMITS.note}
              onChange={(event) => setNote(event.target.value)}
            />
          </label>
          <label className="grid w-28 gap-1 text-sm">
            <span>Days</span>
            <input
              className={staffInputClass}
              type="number"
              min={WATCHLIST_LIMITS.minDays}
              max={WATCHLIST_LIMITS.maxDays}
              value={days}
              onChange={(event) => setDays(Number(event.target.value))}
            />
          </label>
          <Button
            type="submit"
            disabled={
              busy ||
              !name.trim() ||
              !Number.isInteger(days) ||
              days < WATCHLIST_LIMITS.minDays ||
              days > WATCHLIST_LIMITS.maxDays
            }
          >
            {trPhrase('Watch')}
          </Button>
        </form>
      )}
      <p className="text-xs text-sand-400">
        Staff who can open this page get an inbox alert when the character logs into the game. The entry ends by itself
        after its days.
      </p>
    </div>
  );
}

/**
 * Everyone on the watchlist, newest first, so staff can see the list without searching each member. `version`
 * changes after any member action, which reads the list again.
 */
export function WatchlistPanel({ version, onOpen }: { version: number; onOpen: (id: string) => void }) {
  const trPhrase = usePhrase();
  const fmt = useFormat();
  const [list, setList] = useState<WatchView[] | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    const result = await adminFetch<{ watchlist: WatchView[] }>('/api/v2/staff/member?watchlist=1');
    if (result.ok === false) setError(result.error);
    else {
      setError('');
      setList(result.data.watchlist);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load, version]);

  return (
    <Card as="section" aria-label={trPhrase('Watchlist')} className="panel grid gap-2 p-4">
      <h2 className="font-semibold">{trPhrase('Watchlist')}</h2>
      {error && (
        <p role="alert" className="text-sm text-status-danger">
          {error}
        </p>
      )}
      {list === null && !error ? (
        <p className="text-sm text-sand-300">Loading…</p>
      ) : list && list.length ? (
        <ul className="grid gap-2">
          {list.map((entry) => (
            <li
              key={entry.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sand-200/10 p-3 text-sm"
            >
              <span className="grid gap-0.5">
                <span>
                  <strong>{entry.character}</strong>
                  {entry.online && <span className="ml-2 text-xs text-status-warn">In game</span>}
                </span>
                {entry.note && <span className="text-sand-300">{entry.note}</span>}
                <span className="text-xs text-sand-400">
                  Until {when(fmt, entry.expiresAt)}
                  {entry.lastLoginAt !== null && <> · Last login seen {when(fmt, entry.lastLoginAt)}</>}
                </span>
              </span>
              <Button type="button" variant="ghost" onClick={() => onOpen(entry.id)}>
                {trPhrase('Open')}
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        list && <p className="text-sm text-sand-300">Nobody is on the watchlist.</p>
      )}
    </Card>
  );
}
