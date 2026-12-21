'use client';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { Card } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';

import { useEffect, useRef, useState } from 'react';
import { z } from 'zod';
import { FormMessage } from '../../../components/ui/form-controls';
import { LocalTime } from '../../../components/ui/local-time';
import { guildRequest } from '../client-api';
import { pollViewSchema, pollsViewSchema, type PollDraft, type PollInput, type PollsView } from '../polls';
import { PollForm } from './poll-form';
import { SkeletonStatus } from '../../../components/ui/skeleton';

const changedView = z.object({ poll: pollViewSchema.nullable() });
export function GuildPolls({ guildId }: { guildId: string }) {
  const tr = usePhrase();
  const [view, setView] = useState<PollsView | null>(null);
  const [verified, setVerified] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [draft, setDraft] = useState<PollDraft | null>(null);
  const [closedOnly, setClosedOnly] = useState(false);
  const [confirmation, setConfirmation] = useState<PollInput | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const pending = useRef(false);
  const url = `/api/v2/guilds/${encodeURIComponent(guildId)}/polls`;
  useEffect(() => {
    const update = () => {
      if (document.visibilityState === 'visible') setNow(Date.now());
    };
    const timer = window.setInterval(update, 1000);
    document.addEventListener('visibilitychange', update);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', update);
    };
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    guildRequest(url, undefined, controller.signal)
      .then((value: unknown) => {
        if (controller.signal.aborted) return;
        setView(pollsViewSchema.parse(value));
        setVerified(true);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError('Guild polls could not be loaded. Refresh to try again.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [url]);
  async function refresh() {
    if (pending.current) return;
    pending.current = true;
    setLoading(true);
    setError('');
    setMessage('');
    setConfirmation(null);
    try {
      setView(pollsViewSchema.parse(await guildRequest(url)));
      setVerified(true);
      setNow(Date.now());
    } catch (reason) {
      setVerified(false);
      setError(reason instanceof Error ? reason.message : 'Unable to verify current guild membership.');
    } finally {
      pending.current = false;
      setLoading(false);
    }
  }
  async function mutate(input: PollInput) {
    if (pending.current || !verified) return;
    pending.current = true;
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const { poll } = changedView.parse(await guildRequest(url, input));
      const id = input.action === 'create' ? input.poll.id : input.id;
      setView((current) =>
        current
          ? {
              ...current,
              polls: [...current.polls.filter((value) => value.id !== id), ...(poll ? [poll] : [])].sort(
                (a, b) => a.closesAt.localeCompare(b.closesAt) || a.id.localeCompare(b.id),
              ),
            }
          : null,
      );
      if (input.action === 'create') {
        setDraft(null);
        setClosedOnly(false);
      }
      if (input.action === 'close') setClosedOnly(true);
      setConfirmation(null);
      setNow(Date.now());
      setMessage(input.action === 'delete' ? 'Guild poll removed.' : 'Guild poll updated.');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to confirm the change. Refresh before trying again.');
    } finally {
      pending.current = false;
      setSaving(false);
    }
  }
  function create() {
    setDraft({
      id: crypto.randomUUID(),
      question: '',
      details: '',
      closesAt: new Date(Date.now() + 86_400_000).toISOString(),
      options: [
        { id: crypto.randomUUID(), text: '' },
        { id: crypto.randomUUID(), text: '' },
      ],
    });
  }
  const busy = loading || saving || !verified;
  const polls = (view?.polls ?? []).filter((poll) => (poll.closed || Date.parse(poll.closesAt) <= now) === closedOnly);
  return (
    <Card
      as="section"
      aria-label={tr('Private guild polls')}
      className="panel min-w-0 p-5 sm:p-6 [&_button]:max-w-full [&_button]:whitespace-normal [&_button]:[overflow-wrap:anywhere] [&_button:disabled]:opacity-50"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-lg">
            <Phrase>{'Guild polls'}</Phrase>
          </h2>
          <p className="mt-2 max-w-prose text-sm text-sand-400">
            <Phrase>
              {'Choose times, projects and objectives together. One current vote per verified character.'}
            </Phrase>
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button type="button" disabled={loading || saving} className="btn btn-secondary" onClick={refresh}>
            <Phrase>{'Refresh polls'}</Phrase>
          </Button>
          {view?.canEdit && verified && (
            <Button type="button" disabled={busy || Boolean(draft)} className="btn btn-primary" onClick={create}>
              <Phrase>{'New guild poll'}</Phrase>
            </Button>
          )}
        </div>
      </div>
      <div className="mt-4">
        <FormMessage error={error} status={message} />
      </div>
      {loading && (
        <SkeletonStatus className="mt-4">
          <Phrase>{'Loading guild polls…'}</Phrase>
        </SkeletonStatus>
      )}
      {draft && (
        <div hidden={!verified || !view?.canEdit}>
          <PollForm
            initial={draft}
            busy={busy || !view?.canEdit}
            onCancel={() => setDraft(null)}
            onSave={(poll) => mutate({ action: 'create', poll })}
          />
        </div>
      )}
      {view && (
        <div hidden={!verified}>
          <div role="group" aria-label={tr('Poll status')} className="mt-6 flex flex-wrap gap-3">
            <Button
              type="button"
              aria-pressed={!closedOnly}
              className={`btn ${closedOnly ? 'btn-secondary' : 'btn-primary'}`}
              onClick={() => setClosedOnly(false)}
            >
              <Phrase>{'Open polls'}</Phrase>
            </Button>
            <Button
              type="button"
              aria-pressed={closedOnly}
              className={`btn ${closedOnly ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setClosedOnly(true)}
            >
              <Phrase>{'Closed polls'}</Phrase>
            </Button>
          </div>
          <p className="mt-4 text-xs text-sand-500">
            <Phrase>
              {
                "Live totals show choices, not voter identities. Your choice is stored privately on the server and is not a secret ballot. Departed members' votes stay counted. Refresh for other members' latest votes."
              }
            </Phrase>
          </p>
          {confirmation && (
            <div role="region" aria-label={tr('Confirm poll change')} className="mt-5 border-l-2 border-spice-400 p-3">
              <p className="text-sm text-sand-300">
                {confirmation.action === 'delete' ? (
                  <Phrase>{'Remove this poll and all its recorded votes?'}</Phrase>
                ) : (
                  <Phrase>{'Close voting now? This poll cannot be reopened.'}</Phrase>
                )}
              </p>
              <div className="mt-3 flex flex-wrap gap-3">
                <Button type="button" disabled={busy} className="btn btn-primary" onClick={() => mutate(confirmation)}>
                  <Phrase>{'Confirm change'}</Phrase>
                </Button>
                <Button
                  type="button"
                  disabled={saving}
                  className="btn btn-secondary"
                  onClick={() => setConfirmation(null)}
                >
                  <Phrase>{'Keep poll unchanged'}</Phrase>
                </Button>
              </div>
            </div>
          )}
          {!polls.length && (
            <p className="mt-5 text-sm text-sand-400">
              <Phrase>{'No'}</Phrase> {closedOnly ? <Phrase>{'closed'}</Phrase> : <Phrase>{'open'}</Phrase>} polls.
            </p>
          )}
          <ul aria-label={tr('Guild poll list')} className="mt-5 grid min-w-0 gap-5">
            {polls.map((poll) => (
              <li key={poll.id} className="min-w-0">
                <Card aria-label={poll.question} className="min-w-0 rounded-xl border border-sand-200/20 p-4">
                  <p className="font-mono text-xs uppercase text-spice-300">
                    {closedOnly ? <Phrase>{'Closed'}</Phrase> : <Phrase>{'Open'}</Phrase>}{' '}
                    <Phrase>{'· Single choice'}</Phrase>
                  </p>
                  <h3 className="mt-3 break-words text-base">{poll.question}</h3>
                  {poll.details && (
                    <p className="mt-3 whitespace-pre-wrap break-words text-sm text-sand-300">{poll.details}</p>
                  )}
                  <p className="mt-3 text-sm text-sand-400">
                    <Phrase>{'Scheduled close:'}</Phrase> <LocalTime value={poll.closesAt} />
                  </p>
                  <p className="mt-2 break-words text-xs text-sand-500">
                    <Phrase>{'Published by'}</Phrase> {poll.organizerName}
                  </p>
                  <p aria-live="polite" className="mt-4 text-sm text-sand-200">
                    {poll.totalVotes} {poll.totalVotes === 1 ? <Phrase>{'vote'}</Phrase> : <Phrase>{'votes'}</Phrase>}{' '}
                    <Phrase>{'cast'}</Phrase>
                  </p>
                  <ul aria-label={tr('Poll results')} className="mt-4 grid min-w-0 gap-4">
                    {poll.options.map((option) => {
                      const count = poll.results.find((result) => result.optionId === option.id)?.count ?? 0;
                      return (
                        <li key={option.id} className="min-w-0 border-l border-spice-400/40 pl-3">
                          <p className="break-words text-sm text-sand-200">{option.text}</p>
                          <p className="mt-2 text-sm text-sand-400">
                            {count} {count === 1 ? <Phrase>{'vote'}</Phrase> : <Phrase>{'votes'}</Phrase>} ·{' '}
                            {poll.totalVotes ? Math.round((count / poll.totalVotes) * 100) : 0}%
                            {poll.ownOptionId === option.id ? ' · Your vote' : ''}
                          </p>
                          {!closedOnly && (
                            <Button
                              type="button"
                              disabled={busy || poll.ownOptionId === option.id}
                              aria-pressed={poll.ownOptionId === option.id}
                              className="btn btn-secondary mt-3"
                              onClick={() =>
                                mutate({ action: 'vote', id: poll.id, revision: poll.revision, optionId: option.id })
                              }
                            >
                              <Phrase>{'Vote:'}</Phrase> {option.text}
                            </Button>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                  {!closedOnly && poll.ownOptionId && (
                    <Button
                      type="button"
                      disabled={busy}
                      className="btn btn-secondary mt-4"
                      onClick={() => mutate({ action: 'withdraw', id: poll.id, revision: poll.revision })}
                    >
                      <Phrase>{'Withdraw my vote'}</Phrase>
                    </Button>
                  )}
                  {view.canEdit && (
                    <div className="mt-5 flex flex-wrap gap-3">
                      {!closedOnly && (
                        <Button
                          type="button"
                          disabled={busy}
                          className="btn btn-secondary"
                          onClick={() => setConfirmation({ action: 'close', id: poll.id, revision: poll.revision })}
                        >
                          <Phrase>{'Close poll early'}</Phrase>
                        </Button>
                      )}
                      <Button
                        type="button"
                        disabled={busy}
                        className="btn btn-secondary"
                        onClick={() => setConfirmation({ action: 'delete', id: poll.id, revision: poll.revision })}
                      >
                        <Phrase>{'Remove poll'}</Phrase>
                      </Button>
                    </div>
                  )}
                </Card>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-xs text-sand-500">
            <Phrase>
              {
                'Up to 20 polls and 500 voters each. Results remain available for at least 90 days after their scheduled close while retained. Polls do not automatically schedule operations, spend resources or send announcements.'
              }
            </Phrase>
          </p>
        </div>
      )}
    </Card>
  );
}
