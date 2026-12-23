'use client';
import { useEffect, useState, type FormEvent } from 'react';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { Field, FormMessage, inputClass } from '../../../components/ui/form-controls';
import { SkeletonStatus } from '../../../components/ui/skeleton';
import { LocalTime } from '../../../components/ui/local-time';
import { guildRequest } from '../../guilds/client-api';
import type { BoardInput, BoardView } from '../model';

function useBoard() {
  const [view, setView] = useState<BoardView | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function send(input?: BoardInput) {
    setBusy(true);
    setError('');
    try {
      setView((await guildRequest('/api/v2/community', input)) as BoardView);
      return true;
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to load the community board.');
      return false;
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    void send();
  }, []);
  return { view, error, busy, send };
}

export function Announcements() {
  const tr = usePhrase();
  const { view, error, busy, send } = useBoard();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');

  async function post(event: FormEvent) {
    event.preventDefault();
    if (await send({ action: 'announce', title, body })) {
      setTitle('');
      setBody('');
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <FormMessage error={error && tr(error)} />
      {view?.admin && (
        <Card as="section" className="panel p-5" aria-label={tr('New announcement')}>
          <form className="flex flex-col gap-3" onSubmit={(event) => void post(event)}>
            <Field label={tr('Title')}>
              <input
                className={inputClass}
                required
                maxLength={100}
                value={title}
                onChange={(event) => setTitle(event.target.value)}
              />
            </Field>
            <Field label={tr('Message')}>
              <textarea
                className={inputClass}
                required
                rows={4}
                maxLength={1500}
                value={body}
                onChange={(event) => setBody(event.target.value)}
              />
            </Field>
            <Button type="submit" className="btn btn-primary min-h-11 self-start" disabled={busy}>
              <Phrase>{'Post announcement'}</Phrase>
            </Button>
          </form>
        </Card>
      )}
      {view === null ? (
        !error && <SkeletonStatus>{tr('Loading announcements')}</SkeletonStatus>
      ) : view.announcements.length === 0 ? (
        <p className="text-sm text-sand-400">
          <Phrase>{'No announcements yet.'}</Phrase>
        </p>
      ) : (
        view.announcements.map((entry) => (
          <Card as="article" key={entry.id} className="panel flex flex-col gap-2 p-5">
            <h2 className="text-lg break-words">{entry.title}</h2>
            <p className="whitespace-pre-wrap break-words text-sm">{entry.body}</p>
            <p className="text-xs text-sand-400">
              {entry.author} · <LocalTime value={new Date(entry.at).toISOString()} />
            </p>
            {view.admin && (
              <Button
                type="button"
                className="btn btn-secondary min-h-11 self-start"
                disabled={busy}
                aria-label={`${tr('Remove')}: ${entry.title}`}
                onClick={() => void send({ action: 'remove-announcement', id: entry.id })}
              >
                <Phrase>{'Remove'}</Phrase>
              </Button>
            )}
          </Card>
        ))
      )}
    </div>
  );
}

export function Highlights() {
  const tr = usePhrase();
  const { view, error, busy, send } = useBoard();
  const [name, setName] = useState('');
  const [reason, setReason] = useState('');
  const [a, setA] = useState('');
  const [b, setB] = useState('');

  async function highlight(event: FormEvent) {
    event.preventDefault();
    if (await send({ action: 'spotlight', name, reason })) {
      setName('');
      setReason('');
    }
  }
  async function rival(event: FormEvent) {
    event.preventDefault();
    if (await send({ action: 'add-rivalry', a, b })) {
      setA('');
      setB('');
    }
  }
  const input = (label: string, value: string, set: (next: string) => void, max = 60) => (
    <Field label={label}>
      <input className={inputClass} required maxLength={max} value={value} onChange={(e) => set(e.target.value)} />
    </Field>
  );

  return (
    <div className="flex flex-col gap-4">
      <FormMessage error={error && tr(error)} />
      {view?.admin && (
        <Card as="section" className="panel flex flex-col gap-4 p-5" aria-label={tr('Add a highlight')}>
          <form className="flex flex-col gap-3" onSubmit={(event) => void highlight(event)}>
            {input(tr('Member to spotlight'), name, setName)}
            {input(tr('What they did'), reason, setReason, 500)}
            <Button type="submit" className="btn btn-primary min-h-11 self-start" disabled={busy}>
              <Phrase>{'Add spotlight'}</Phrase>
            </Button>
          </form>
          <form className="flex flex-wrap items-end gap-2" onSubmit={(event) => void rival(event)}>
            {input(tr('First rival'), a, setA)}
            {input(tr('Second rival'), b, setB)}
            <Button type="submit" className="btn btn-secondary min-h-11" disabled={busy}>
              <Phrase>{'Start rivalry'}</Phrase>
            </Button>
          </form>
        </Card>
      )}
      {view === null && !error && <SkeletonStatus>{tr('Loading highlights')}</SkeletonStatus>}
      {view && view.spotlights.length === 0 && view.rivalries.length === 0 && (
        <p className="text-sm text-sand-400">
          <Phrase>{'No highlights yet.'}</Phrase>
        </p>
      )}
      {view?.spotlights.map((entry) => (
        <Card as="article" key={entry.id} className="panel flex flex-col gap-2 p-5">
          <h2 className="text-lg break-words">🌟 {entry.name}</h2>
          <p className="whitespace-pre-wrap break-words text-sm">{entry.reason}</p>
          <p className="text-xs text-sand-400">
            {entry.author} · <LocalTime value={new Date(entry.at).toISOString()} />
          </p>
          {view.admin && (
            <Button
              type="button"
              className="btn btn-secondary min-h-11 self-start"
              disabled={busy}
              aria-label={`${tr('Remove')}: ${entry.name}`}
              onClick={() => void send({ action: 'remove-spotlight', id: entry.id })}
            >
              <Phrase>{'Remove'}</Phrase>
            </Button>
          )}
        </Card>
      ))}
      {view?.rivalries.map((entry) => (
        <Card
          as="section"
          key={entry.id}
          className="panel flex flex-col gap-3 p-5"
          aria-label={`${entry.a} – ${entry.b}`}
        >
          <h2 className="text-lg break-words">
            ⚔️ {entry.a} {entry.scoreA} – {entry.scoreB} {entry.b}
          </h2>
          {view.admin && (
            <div className="flex flex-wrap gap-2">
              {(['a', 'b'] as const).map((side) => (
                <Button
                  key={side}
                  type="button"
                  className="btn btn-secondary min-h-11"
                  disabled={busy}
                  onClick={() => void send({ action: 'point', id: entry.id, side, by: 1 })}
                >
                  +1 {entry[side]}
                </Button>
              ))}
              {(['a', 'b'] as const).map((side) => (
                <Button
                  key={`minus-${side}`}
                  type="button"
                  className="btn btn-secondary min-h-11"
                  disabled={busy}
                  onClick={() => void send({ action: 'point', id: entry.id, side, by: -1 })}
                >
                  −1 {entry[side]}
                </Button>
              ))}
              <Button
                type="button"
                className="btn btn-secondary min-h-11"
                disabled={busy}
                onClick={() => void send({ action: 'remove-rivalry', id: entry.id })}
              >
                <Phrase>{'Remove'}</Phrase>
              </Button>
            </div>
          )}
        </Card>
      ))}
    </div>
  );
}

export function Awards() {
  const tr = usePhrase();
  const { view, error, busy, send } = useBoard();
  const [title, setTitle] = useState('');
  const [names, setNames] = useState<Record<string, string>>({});

  async function add(event: FormEvent) {
    event.preventDefault();
    if (await send({ action: 'add-award', title })) setTitle('');
  }

  return (
    <div className="flex flex-col gap-4">
      <FormMessage error={error && tr(error)} />
      {view?.admin && (
        <Card as="section" className="panel p-5" aria-label={tr('New award')}>
          <form className="flex flex-col gap-3" onSubmit={(event) => void add(event)}>
            <Field label={tr('Award name')}>
              <input
                className={inputClass}
                required
                maxLength={80}
                value={title}
                onChange={(event) => setTitle(event.target.value)}
              />
            </Field>
            <Button type="submit" className="btn btn-primary min-h-11 self-start" disabled={busy}>
              <Phrase>{'Open voting'}</Phrase>
            </Button>
          </form>
        </Card>
      )}
      {view === null ? (
        !error && <SkeletonStatus>{tr('Loading awards')}</SkeletonStatus>
      ) : view.awards.length === 0 ? (
        <p className="text-sm text-sand-400">
          <Phrase>{'No awards to vote on yet.'}</Phrase>
        </p>
      ) : (
        view.awards.map((award) => (
          <Card as="section" key={award.id} className="panel flex flex-col gap-3 p-5" aria-label={award.title}>
            <h2 className="text-lg break-words">{award.title}</h2>
            <p className="text-sm text-sand-400">
              <Phrase>{award.open ? 'Voting is open.' : 'Voting has closed.'}</Phrase> <Phrase>{'Votes:'}</Phrase>{' '}
              {award.voters}
            </p>
            {award.open && (
              <form
                className="flex flex-wrap items-end gap-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  void send({ action: 'vote', id: award.id, name: names[award.id] ?? '' });
                }}
              >
                <Field label={tr('Who should win?')}>
                  <input
                    className={inputClass}
                    required
                    maxLength={60}
                    value={names[award.id] ?? award.mine ?? ''}
                    onChange={(event) => setNames({ ...names, [award.id]: event.target.value })}
                  />
                </Field>
                <Button type="submit" className="btn btn-primary min-h-11" disabled={busy}>
                  <Phrase>{'Vote'}</Phrase>
                </Button>
              </form>
            )}
            {award.mine && (
              <p className="text-sm break-words">
                <Phrase>{'Your vote:'}</Phrase> {award.mine}
              </p>
            )}
            {award.results && (
              <ol className="text-sm">
                {award.results.map((result) => (
                  <li key={result.name} className="break-words">
                    {result.name}: {result.votes}
                  </li>
                ))}
              </ol>
            )}
            {view.admin && (
              <div className="flex flex-wrap gap-2">
                {award.open && (
                  <Button
                    type="button"
                    className="btn btn-secondary min-h-11"
                    disabled={busy}
                    onClick={() => void send({ action: 'close-award', id: award.id })}
                  >
                    <Phrase>{'Close voting'}</Phrase>
                  </Button>
                )}
                <Button
                  type="button"
                  className="btn btn-secondary min-h-11"
                  disabled={busy}
                  onClick={() => void send({ action: 'remove-award', id: award.id })}
                >
                  <Phrase>{'Remove'}</Phrase>
                </Button>
              </div>
            )}
          </Card>
        ))
      )}
    </div>
  );
}
