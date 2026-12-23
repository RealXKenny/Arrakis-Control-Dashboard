'use client';
import { useState, type FormEvent } from 'react';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { Field, FormMessage, inputClass } from '../../../components/ui/form-controls';
import { SkeletonStatus } from '../../../components/ui/skeleton';
import { useClub } from './use-club';

type Tournament = {
  id: string;
  name: string;
  status: 'signup' | 'running' | 'done';
  joined: boolean;
  lines: string[];
  open: string[];
};
const STATUS = { signup: 'Signups open', running: 'Running', done: 'Finished' } as const;

export function Tournaments() {
  const tr = usePhrase();
  const { view, error, busy, send } = useClub<{ staff: boolean; tournaments: Tournament[] }>('tournaments');
  const [name, setName] = useState('');

  async function create(event: FormEvent) {
    event.preventDefault();
    if (await send({ action: 'create', name })) setName('');
  }
  const act = (input: Record<string, unknown>, label: string) => (
    <Button type="button" className="btn btn-secondary min-h-11" disabled={busy} onClick={() => void send(input)}>
      <Phrase>{label}</Phrase>
    </Button>
  );

  return (
    <div className="flex flex-col gap-4">
      <FormMessage error={error && tr(error)} />
      {view?.staff && (
        <Card as="section" className="panel p-5" aria-label={tr('New tournament')}>
          <form className="flex flex-wrap items-end gap-2" onSubmit={(event) => void create(event)}>
            <Field label={tr('Tournament name')}>
              <input
                className={inputClass}
                required
                maxLength={60}
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            </Field>
            <Button type="submit" className="btn btn-primary min-h-11" disabled={busy}>
              <Phrase>{'Open signups'}</Phrase>
            </Button>
          </form>
        </Card>
      )}
      {view === null && !error && <SkeletonStatus>{tr('Loading tournaments')}</SkeletonStatus>}
      {view?.tournaments.length === 0 && (
        <p className="text-sm text-sand-400">
          <Phrase>{'No tournaments yet.'}</Phrase>
        </p>
      )}
      {view?.tournaments.map((t) => (
        <Card as="section" key={t.id} className="panel flex flex-col gap-2 p-5" aria-label={t.name}>
          <h2 className="text-lg break-words">{t.name}</h2>
          <p className="text-sm text-sand-400">{tr(STATUS[t.status])}</p>
          <ul className="text-sm">
            {t.lines.map((line, index) => (
              <li key={`${index}-${line}`} className="break-words">
                {line}
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-2">
            {t.status === 'signup' &&
              act({ action: t.joined ? 'leave' : 'join', id: t.id }, t.joined ? 'Leave' : 'Join')}
            {view.staff && t.status === 'signup' && act({ action: 'start', id: t.id }, 'Start')}
            {view.staff &&
              t.status === 'running' &&
              t.open.map((player) => (
                <Button
                  key={player}
                  type="button"
                  className="btn btn-secondary min-h-11"
                  disabled={busy}
                  onClick={() => void send({ action: 'winner', id: t.id, name: player })}
                >
                  <Phrase>{'Winner:'}</Phrase> {player}
                </Button>
              ))}
            {view.staff && act({ action: 'remove', id: t.id }, 'Remove')}
          </div>
        </Card>
      ))}
    </div>
  );
}
