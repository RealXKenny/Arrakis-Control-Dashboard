'use client';
import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { easternStamp } from '../../../lib/time/eastern';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { FormMessage, inputClass } from '../../../components/ui/form-controls';
import { SkeletonStatus } from '../../../components/ui/skeleton';
import { DESK_REPLY_LIMIT, type DeskTicketDetail } from '../model';
import { MessageList } from './message-list';
import { deskRequest, usePolled } from './use-desk';

type Action = { action: 'reply'; text: string } | { action: 'claim' | 'release' | 'close' | 'reopen' };

export function DeskTicket({ ticketId, userId }: { ticketId: number; userId: string }) {
  const tr = usePhrase();
  const [job, setJob] = useState('');
  const url = `/api/v2/tickets/${ticketId}`;
  const { data, error } = usePolled<DeskTicketDetail>(job ? `${url}?job=${job}` : url, job ? 1_500 : 3_000);
  const [draft, setDraft] = useState('');
  const [problem, setProblem] = useState('');
  const [status, setStatus] = useState('');
  const [confirmClose, setConfirmClose] = useState(false);
  const sent = useRef<Action | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const follow = useRef(true);
  const count = data?.messages.length ?? 0;

  // Stay at the newest message unless the reader has scrolled up.
  useEffect(() => {
    if (follow.current && scroller.current) scroller.current.scrollTop = scroller.current.scrollHeight;
  }, [count]);

  useEffect(() => {
    const outcome = data?.outcome;
    if (!job || !outcome) return;
    setJob('');
    if (outcome.ok) {
      setStatus(outcome.message);
      if (sent.current?.action === 'reply') setDraft('');
    } else setProblem(outcome.message);
  }, [data, job]);

  // The bot drops a job it never picked up after two minutes.
  useEffect(() => {
    if (!job) return;
    const timer = setTimeout(() => {
      setJob('');
      setProblem('The bot did not answer. Check Discord before trying again.');
    }, 45_000);
    return () => clearTimeout(timer);
  }, [job]);

  async function act(action: Action) {
    setProblem('');
    setStatus('');
    setConfirmClose(false);
    sent.current = action;
    try {
      const { jobId } = await deskRequest<{ jobId: string }>(url, action);
      follow.current = true;
      setJob(jobId);
    } catch (reason) {
      setProblem(reason instanceof Error ? reason.message : 'Unable to reach the ticket desk.');
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (draft.trim() && !job) void act({ action: 'reply', text: draft });
  }
  function keys(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) submit(event);
  }

  if (!data)
    return error ? (
      <FormMessage error={error} status="" />
    ) : (
      <SkeletonStatus>
        <Phrase>{'Loading tickets…'}</Phrase>
      </SkeletonStatus>
    );
  const { ticket } = data;
  const open = ticket.status === 'open';
  const blocked = Boolean(job) || !data.connected;
  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_18rem]">
      <Card as="section" aria-label={tr('Conversation')} className="panel min-w-0 p-3 sm:p-4">
        <div
          ref={scroller}
          onScroll={(event) => {
            const box = event.currentTarget;
            follow.current = box.scrollHeight - box.scrollTop - box.clientHeight < 80;
          }}
          className="max-h-[65vh] min-h-64 overflow-y-auto"
          role="log"
          aria-live="polite"
          tabIndex={0}
        >
          {data.notice === 'unconfigured' && (
            <p className="p-2 text-sm text-amber-300">
              <Phrase>{'Set DISCORD_BOT_TOKEN on the dashboard to show open ticket conversations.'}</Phrase>
            </p>
          )}
          {data.notice === 'unavailable' && (
            <p className="p-2 text-sm text-amber-300">
              <Phrase>{'This conversation could not be loaded right now.'}</Phrase>
            </p>
          )}
          <MessageList messages={data.messages} />
        </div>
        <div className="mt-3">
          <FormMessage error={problem || error} status={status} />
        </div>
        {open && (
          <form onSubmit={submit} className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-end">
            <textarea
              className={`${inputClass} min-h-20 flex-1`}
              value={draft}
              maxLength={DESK_REPLY_LIMIT}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={keys}
              aria-label={tr('Reply to this ticket')}
              placeholder={tr('Reply to this ticket')}
            />
            <Button type="submit" variant="primary" disabled={Boolean(job) || !draft.trim() || !data.connected}>
              <Phrase>{job ? 'Sending…' : 'Send'}</Phrase>
            </Button>
          </form>
        )}
      </Card>
      <Card as="section" aria-label={tr('Ticket details')} className="panel min-w-0 p-4">
        <h2 className="text-lg">
          #{ticket.id} · {ticket.subject}
        </h2>
        <dl className="mt-3 space-y-2 text-sm">
          {(
            [
              ['Status', tr(open ? 'Open' : 'Closed')],
              ['Category', ticket.category],
              ['Opened by', ticket.openerName],
              ['Character', ticket.character ?? '—'],
              ['Assigned staff', ticket.claimedByName ?? tr('Unclaimed')],
              ['Created', easternStamp(Date.parse(ticket.createdAt))],
              ...(ticket.closedAt ? [['Closed', easternStamp(Date.parse(ticket.closedAt))]] : []),
            ] as [string, string][]
          ).map(([label, value]) => (
            <div key={label}>
              <dt className="text-sand-500">
                <Phrase>{label}</Phrase>
              </dt>
              <dd className="break-words text-sand-200">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 whitespace-pre-wrap break-words text-sm text-sand-400">{ticket.description}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {open && !ticket.claimedBy && (
            <Button type="button" variant="secondary" disabled={blocked} onClick={() => void act({ action: 'claim' })}>
              <Phrase>{'Claim'}</Phrase>
            </Button>
          )}
          {open && ticket.claimedBy === userId && (
            <Button
              type="button"
              variant="secondary"
              disabled={blocked}
              onClick={() => void act({ action: 'release' })}
            >
              <Phrase>{'Release'}</Phrase>
            </Button>
          )}
          {open && !confirmClose && (
            <Button type="button" variant="secondary" disabled={blocked} onClick={() => setConfirmClose(true)}>
              <Phrase>{'Close ticket'}</Phrase>
            </Button>
          )}
          {open && confirmClose && (
            <Button type="button" variant="primary" disabled={blocked} onClick={() => void act({ action: 'close' })}>
              <Phrase>{'Confirm close'}</Phrase>
            </Button>
          )}
          {!open && (
            <Button type="button" variant="secondary" disabled={blocked} onClick={() => void act({ action: 'reopen' })}>
              <Phrase>{'Reopen ticket'}</Phrase>
            </Button>
          )}
        </div>
        {open && confirmClose && (
          <p className="mt-2 text-xs text-sand-400">
            <Phrase>{'Closing saves the transcript and deletes the Discord channel.'}</Phrase>
          </p>
        )}
        <p className="mt-4 flex flex-col gap-2 text-sm">
          <Link href="/mod/tickets" className="text-spice underline">
            <Phrase>{'All tickets'}</Phrase>
          </Link>
          {data.channelUrl && (
            <a href={data.channelUrl} target="_blank" rel="noreferrer noopener" className="text-spice underline">
              <Phrase>{'Open in Discord'}</Phrase>
            </a>
          )}
        </p>
      </Card>
    </div>
  );
}
