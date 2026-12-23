'use client';
import { useState, type FormEvent } from 'react';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { Field, FormMessage, inputClass } from '../../../components/ui/form-controls';
import { SkeletonStatus } from '../../../components/ui/skeleton';
import { useClub } from './use-club';

type Clip = {
  id: string;
  title: string;
  url: string;
  poster: string;
  votes: number;
  voted: boolean;
  removable: boolean;
};

export function Clips() {
  const tr = usePhrase();
  const { view, error, busy, send } = useClub<{ clips: Clip[] }>('clips');
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (await send({ action: 'submit', title, url })) {
      setTitle('');
      setUrl('');
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <FormMessage error={error && tr(error)} />
      <Card as="section" className="panel p-5" aria-label={tr('Share a clip')}>
        <form className="flex flex-wrap items-end gap-3" onSubmit={(event) => void submit(event)}>
          <Field label={tr('Title')}>
            <input
              className={inputClass}
              required
              maxLength={80}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </Field>
          <Field label={tr('Video link')}>
            <input
              type="url"
              className={inputClass}
              required
              maxLength={300}
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
          </Field>
          <Button type="submit" className="btn btn-primary min-h-11" disabled={busy}>
            <Phrase>{'Share'}</Phrase>
          </Button>
        </form>
      </Card>
      {view === null && !error && <SkeletonStatus>{tr('Loading clips')}</SkeletonStatus>}
      {view?.clips.length === 0 && (
        <p className="text-sm text-sand-400">
          <Phrase>{'No clips yet.'}</Phrase>
        </p>
      )}
      {view?.clips.map((clip) => (
        <Card as="article" key={clip.id} className="panel flex flex-col gap-2 p-5">
          <h2 className="text-lg break-words">
            <a href={clip.url} target="_blank" rel="noopener noreferrer" className="underline">
              {clip.title}
            </a>
          </h2>
          <p className="text-xs text-sand-400">{clip.poster}</p>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              className="btn btn-secondary min-h-11"
              aria-pressed={clip.voted}
              disabled={busy}
              onClick={() => void send({ action: 'vote', id: clip.id })}
            >
              <Phrase>{'Vote'}</Phrase> ({clip.votes})
            </Button>
            {clip.removable && (
              <Button
                type="button"
                className="btn btn-secondary min-h-11"
                disabled={busy}
                onClick={() => void send({ action: 'delete', id: clip.id })}
              >
                <Phrase>{'Remove'}</Phrase>
              </Button>
            )}
          </div>
        </Card>
      ))}
    </div>
  );
}
