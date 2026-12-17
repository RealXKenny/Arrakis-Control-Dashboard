'use client';
import { Phrase, usePhrase } from '../../../lib/i18n/context';

import { useCallback, useEffect, useId, useState, type FormEvent } from 'react';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { StatePanel } from '../../../components/ui/state-panel';
import { StatusBadge } from '../../../components/ui/status-badge';
import { useSharedReading } from '../../../lib/ui/use-shared-reading';
import { formatSolaris, timeLeft } from '../../solaris/model';
import {
  BOUNTY_HISTORY_FILTERS,
  bountyHistory,
  bountyHistoryCounts,
  bountyTotals,
  type BountyBoardResponse,
  type BountyEndReason,
  type BountyHistoryFilter,
  type PublicBounty,
} from '../model';
import { useFormat } from '../../../lib/i18n/use-format';

const label = 'font-mono text-[0.6875rem] uppercase tracking-widest text-sand-400';

function isObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}
const parseBoard = (body: unknown): BountyBoardResponse | null =>
  isObject(body) && body.ok === true && Array.isArray(body.board) && Array.isArray(body.mine)
    ? (body as BountyBoardResponse)
    : null;

async function send(body: Record<string, unknown>): Promise<string | null> {
  try {
    const response = await fetch('/api/v2/bounties', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      credentials: 'same-origin',
      cache: 'no-store',
    });
    const result: unknown = await response.json().catch(() => null);
    if (response.ok && isObject(result) && result.ok === true) return null;
    return isObject(result) && typeof result.error === 'string' ? result.error : 'That did not work. Try again.';
  } catch {
    return 'Could not reach the server. Check your connection and try again.';
  }
}

const STATE: Record<PublicBounty['state'], { tone: 'success' | 'warning' | 'neutral'; text: string }> = {
  open: { tone: 'neutral', text: 'Open' },
  won: { tone: 'warning', text: 'Kill recorded' },
  claimed: { tone: 'success', text: 'Collected' },
  expired: { tone: 'neutral', text: 'Ran out, refunded' },
  cancelled: { tone: 'neutral', text: 'Taken down, refunded' },
};

function PostForm({ limits, onPosted }: { limits: BountyBoardResponse['limits']; onPosted: () => void }) {
  const fmt = useFormat();
  const id = useId();
  const trPhrase = usePhrase();
  const [target, setTarget] = useState('');
  const [amount, setAmount] = useState('');
  const [options, setOptions] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const query = target.trim();
    if (query.length < 2) return;
    const timer = setTimeout(() => {
      void fetch(`/api/v2/bounties?q=${encodeURIComponent(query)}`, { credentials: 'same-origin', cache: 'no-store' })
        .then((response) => response.json())
        .then((body: unknown) => {
          if (isObject(body) && Array.isArray(body.targets))
            setOptions(body.targets.filter((name): name is string => typeof name === 'string'));
        })
        .catch(() => undefined);
    }, 300);
    return () => clearTimeout(timer);
  }, [target]);

  const submit = useCallback(
    async (event: FormEvent) => {
      event.preventDefault();
      setBusy(true);
      setMessage(null);
      const error = await send({
        action: 'post',
        targetName: target.trim(),
        amount: amount.replace(/[\s,]/g, ''),
        idempotencyKey: crypto.randomUUID(),
      });
      setBusy(false);
      if (error) return setMessage(error);
      setTarget('');
      setAmount('');
      setMessage('Bounty posted. The Solaris are held in your bank until it is collected or runs out.');
      onPosted();
    },
    [amount, onPosted, target],
  );

  return (
    <form onSubmit={(event) => void submit(event)} className="mt-3 flex flex-wrap items-end gap-3">
      <label className="grid gap-1 text-sm text-sand-200" htmlFor={`${id}-target`}>
        <Phrase>{'Target character'}</Phrase>
        <input
          id={`${id}-target`}
          list={`${id}-targets`}
          autoComplete="off"
          maxLength={64}
          required
          className="w-56"
          value={target}
          disabled={busy}
          onChange={(event) => setTarget(event.target.value)}
        />
        <datalist id={`${id}-targets`}>
          {options.map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>
      </label>
      <label className="grid gap-1 text-sm text-sand-200" htmlFor={`${id}-amount`}>
        <Phrase>{'Solaris'}</Phrase>
        <input
          id={`${id}-amount`}
          inputMode="numeric"
          autoComplete="off"
          required
          className="w-40"
          placeholder={fmt.integer(limits.min)}
          value={amount}
          disabled={busy}
          onChange={(event) => setAmount(event.target.value)}
        />
      </label>
      <Button type="submit" disabled={busy || !target.trim() || !amount.trim()}>
        {busy ? <Phrase>{'Posting…'}</Phrase> : <Phrase>{'Post bounty'}</Phrase>}
      </Button>
      {message && (
        <p role="status" className="basis-full text-sm text-sand-100">
          {trPhrase(message)}
        </p>
      )}
    </form>
  );
}

function BountyRow({
  bounty,
  now,
  staff,
  onAction,
}: {
  bounty: PublicBounty;
  now: number;
  staff: boolean;
  onAction: (body: Record<string, unknown>) => void;
}) {
  const fmt = useFormat();
  const state = STATE[bounty.state];
  const live = bounty.state === 'open' || bounty.state === 'won';
  return (
    <li className="flex flex-wrap items-center justify-between gap-3 border-b border-sand-200/5 px-3 py-3">
      <div className="min-w-0">
        <p className="font-semibold text-sand-50">
          🎯 {bounty.targetName}{' '}
          <span className="font-mono text-spice-300">{formatSolaris(bounty.amount, fmt.locale)}</span>{' '}
          <span className="text-sand-400">
            <Phrase>{'Solaris'}</Phrase>
          </span>
        </p>
        <p className="text-xs text-sand-400">
          {bounty.kill && (
            <>
              <Phrase>{'Killed by'}</Phrase> {bounty.kill.killerName ?? '?'} · {fmt.dateTime(bounty.kill.at)}
              {' · '}
            </>
          )}
          {live && (
            <>
              <Phrase>{'Ends in'}</Phrase> {timeLeft(bounty.expiresAt, now)} ({fmt.dateTime(bounty.expiresAt)})
            </>
          )}
          {bounty.posterName && (
            <>
              {' · '}
              <Phrase>{'Posted by'}</Phrase> {bounty.posterName}
            </>
          )}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge tone={state.tone}>
          <Phrase>{state.text}</Phrase>
        </StatusBadge>
        {bounty.collectable && (
          <Button type="button" onClick={() => onAction({ action: 'claim', id: bounty.id })}>
            <Phrase>{'Collect bounty'}</Phrase>
          </Button>
        )}
        {bounty.mine && bounty.state === 'open' && (
          <Button type="button" variant="ghost" onClick={() => onAction({ action: 'cancel', id: bounty.id })}>
            <Phrase>{'Take down'}</Phrase>
          </Button>
        )}
        {staff && live && !bounty.mine && (
          <Button type="button" variant="ghost" onClick={() => onAction({ action: 'remove', id: bounty.id })}>
            <Phrase>{'Remove (staff)'}</Phrase>
          </Button>
        )}
      </div>
    </li>
  );
}

const END_REASON: Record<BountyEndReason, string> = {
  expired: 'Ran out',
  poster: 'Taken down by you',
  staff: 'Removed by staff',
  system: 'Ended by the dashboard',
};

const FILTER_TEXT: Record<BountyHistoryFilter, string> = {
  all: 'All',
  claimed: 'Collected',
  expired: 'Ran out',
  cancelled: 'Taken down',
};

/** One finished bounty in the poster's history (#127): what happened to the Solaris, and when. */
function HistoryRow({ bounty }: { bounty: PublicBounty }) {
  const fmt = useFormat();
  const state = STATE[bounty.state];
  return (
    <li className="flex flex-wrap items-center justify-between gap-3 border-b border-sand-200/5 px-3 py-3">
      <div className="min-w-0">
        <p className="font-semibold text-sand-50">
          {bounty.targetName}{' '}
          <span className="font-mono text-spice-300">{formatSolaris(bounty.amount, fmt.locale)}</span>{' '}
          <span className="text-sand-400">
            <Phrase>{'Solaris'}</Phrase>
          </span>
        </p>
        <p className="text-xs text-sand-400">
          <Phrase>{'Posted'}</Phrase> {fmt.dateTime(bounty.createdAt)}
          {' · '}
          {bounty.state === 'claimed' ? (
            <>
              <Phrase>{'Collected by'}</Phrase> {bounty.kill?.killerName ?? '?'}
              {bounty.endedAt !== null && <> · {fmt.dateTime(bounty.endedAt)}</>}
            </>
          ) : (
            <>
              {bounty.endReason && (
                <>
                  <Phrase>{END_REASON[bounty.endReason]}</Phrase>
                  {' · '}
                </>
              )}
              {bounty.endedAt === null ? (
                <Phrase>{'Refund on its way to your bank'}</Phrase>
              ) : (
                <>
                  <Phrase>{'Refunded to your bank'}</Phrase> {fmt.dateTime(bounty.endedAt)}
                </>
              )}
            </>
          )}
        </p>
      </div>
      <StatusBadge tone={state.tone}>
        <Phrase>{state.text}</Phrase>
      </StatusBadge>
    </li>
  );
}

/** The poster's finished bounties in one list (#127): collected, ran out and taken down, with a filter. */
function BountyHistory({ mine }: { mine: PublicBounty[] }) {
  const trPhrase = usePhrase();
  const [filter, setFilter] = useState<BountyHistoryFilter>('all');
  const counts = bountyHistoryCounts(mine);
  if (counts.all === 0) return null;
  const rows = bountyHistory(mine, filter);
  return (
    <Card as="section" aria-label={trPhrase('Bounty history')} className="ui-card mb-5 p-0">
      <h2 className={`${label} px-4 pt-4`}>
        <Phrase>{'Bounty history'}</Phrase>
      </h2>
      <div className="flex flex-wrap gap-2 px-4 pt-3" role="group" aria-label={trPhrase('Show')}>
        {BOUNTY_HISTORY_FILTERS.map((option) => (
          <Button
            key={option}
            type="button"
            variant={filter === option ? 'primary' : 'ghost'}
            aria-pressed={filter === option}
            onClick={() => setFilter(option)}
          >
            <Phrase>{FILTER_TEXT[option]}</Phrase> ({counts[option]})
          </Button>
        ))}
      </div>
      {rows.length === 0 ? (
        <p className="p-4 text-sm text-sand-400">
          <Phrase>{'Nothing here yet.'}</Phrase>
        </p>
      ) : (
        <ul className="mt-2">
          {rows.map((bounty) => (
            <HistoryRow key={bounty.id} bounty={bounty} />
          ))}
        </ul>
      )}
    </Card>
  );
}

/** "Bounties" tab of the PvP leaderboard: post Solaris bounties held in the bank, collected with a recorded kill. */
export function BountyBoard() {
  const fmt = useFormat();
  const trPhrase = usePhrase();
  const [key, setKey] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const [message, setMessage] = useState<string | null>(null);
  const reading = useSharedReading(`/api/v2/bounties?r=${key}`, {
    initial: null,
    intervalMs: 60_000,
    parse: parseBoard,
  });
  const reload = useCallback(() => setKey((value) => value + 1), []);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, []);
  const act = useCallback(
    (body: Record<string, unknown>) => {
      setMessage(null);
      void send(body).then((error) => {
        setMessage(error ?? (body.action === 'claim' ? 'The bounty was paid into your player bank.' : 'Done.'));
        reload();
      });
    },
    [reload],
  );

  if (!reading.data) {
    if (reading.loading) return <StatePanel kind="loading" title="Loading bounties…" />;
    return (
      <StatePanel kind="error" title="The bounty board is unavailable" onRetry={reading.retry}>
        <Phrase>{'The page retries on its own.'}</Phrase>
      </StatePanel>
    );
  }
  const { board, recent, mine, limits, bankOpen, linked, staff } = reading.data;
  const totals = bountyTotals(board).slice(0, 3);
  const running = mine.filter((bounty) => bounty.state === 'open' || bounty.state === 'won');
  return (
    <div>
      <Card as="section" aria-label={trPhrase('How it works')} className="ui-card mb-5 p-4 text-sm text-sand-300">
        <h2 className={label}>
          <Phrase>{'How it works'}</Phrase>
        </h2>
        <p className="mt-1">
          <Phrase>
            {
              'Put Solaris on another player. They are held in your player bank until somebody kills the target in PvP. The killer collects the bounty into their own bank here or with /bounty collect in Discord. Nobody collects your own bounty, nor anyone in the target’s guild, and each hunter collects one kill of the same player per day. Bounties that nobody collects go back to your bank.'
            }
          </Phrase>{' '}
          <span className="text-sand-400">
            {`${formatSolaris(String(limits.min), fmt.locale)}+ · ${limits.days}d · ${limits.claimHours}h · max ${limits.maxActive}`}
          </span>
        </p>
      </Card>
      {message && (
        <p role="status" className="mb-4 text-sm text-sand-100">
          {trPhrase(message)}
        </p>
      )}
      {totals.length > 0 && (
        <section aria-label={trPhrase('Most wanted')} className="mb-5 grid gap-3 sm:grid-cols-3">
          {totals.map((row, index) => (
            <Card as="div" key={row.targetName} className="ui-card min-w-0 p-4">
              <p className={label}>
                {index === 0 ? '🥇' : index === 1 ? '🥈' : '🥉'} <Phrase>{'Most wanted'}</Phrase>
              </p>
              <p className="mt-1 truncate text-lg font-semibold text-sand-50">{row.targetName}</p>
              <p className="mt-0.5 font-mono text-sm text-spice-300">{formatSolaris(row.total, fmt.locale)}</p>
            </Card>
          ))}
        </section>
      )}
      <Card as="section" aria-label={trPhrase('Post a bounty')} className="ui-card mb-5 p-4">
        <h2 className={label}>
          <Phrase>{'Post a bounty'}</Phrase>
        </h2>
        {!bankOpen ? (
          <p className="mt-2 text-sm text-sand-300">
            <Phrase>{'The player bank is closed, so bounties are paused.'}</Phrase>
          </p>
        ) : !linked ? (
          <p className="mt-2 text-sm text-sand-300">
            <Phrase>{'Link your character to post and collect bounties.'}</Phrase>
          </p>
        ) : (
          <PostForm limits={limits} onPosted={reload} />
        )}
      </Card>
      <Card as="section" aria-label={trPhrase('Open bounties')} className="ui-card mb-5 p-0">
        <h2 className={`${label} px-4 pt-4`}>
          <Phrase>{'Open bounties'}</Phrase>
        </h2>
        {board.length === 0 ? (
          <p className="p-4 text-sm text-sand-400">
            <Phrase>{'No bounties are up right now.'}</Phrase>
          </p>
        ) : (
          <ul className="mt-2">
            {board.map((bounty) => (
              <BountyRow key={bounty.id} bounty={bounty} now={now} staff={staff} onAction={act} />
            ))}
          </ul>
        )}
      </Card>
      {running.length > 0 && (
        <Card as="section" aria-label={trPhrase('Your bounties')} className="ui-card mb-5 p-0">
          <h2 className={`${label} px-4 pt-4`}>
            <Phrase>{'Your bounties'}</Phrase>
          </h2>
          <ul className="mt-2">
            {running.map((bounty) => (
              <BountyRow key={bounty.id} bounty={bounty} now={now} staff={false} onAction={act} />
            ))}
          </ul>
        </Card>
      )}
      <BountyHistory mine={mine} />
      {recent.length > 0 && (
        <Card as="section" aria-label={trPhrase('Recently collected')} className="ui-card p-0">
          <h2 className={`${label} px-4 pt-4`}>
            <Phrase>{'Recently collected'}</Phrase>
          </h2>
          <ul className="mt-2">
            {recent.map((bounty) => (
              <BountyRow key={bounty.id} bounty={bounty} now={now} staff={false} onAction={act} />
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
