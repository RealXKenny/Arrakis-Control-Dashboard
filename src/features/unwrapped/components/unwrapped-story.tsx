'use client';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { Button } from '../../../components/ui/button';
import { buttonClass } from '../../../components/ui/control-styles';
import { StatePanel } from '../../../components/ui/state-panel';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { useFormat } from '../../../lib/i18n/use-format';
import { useSharedReading } from '../../../lib/ui/use-shared-reading';
import type { PersonalRecap, PersonalResponse, ServerResponse } from '../model';
import { personalScenes, serverScenes } from '../scenes';
import { WrappedPlayer } from './wrapped-player';
import Link from 'next/link';

type Deck = 'server' | 'personal';
const REFRESH_MS = 10 * 60_000;

function isObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}
const parseServer = (body: unknown): ServerResponse | null =>
  isObject(body) && body.ok === true && isObject(body.recap) && typeof body.recap.year === 'number'
    ? (body as ServerResponse)
    : null;
const parsePersonal = (body: unknown): PersonalResponse | null =>
  isObject(body) && body.ok === true && isObject(body.recap) && typeof body.recap.linked === 'boolean'
    ? (body as PersonalResponse)
    : null;

/** A shared year, as its owner saw it. Silent until the visitor asks for sound. */
export function SharedStory({ recap }: { recap: PersonalRecap }) {
  const fmt = useFormat();
  const tr = usePhrase();
  return (
    <WrappedPlayer
      label={tr('Your recap')}
      year={recap.year}
      locale={fmt.locale}
      scenes={personalScenes(recap, tr, fmt.locale)}
      sound={false}
    />
  );
}

/** Off until the member asks: a link anyone can open, holding their year as it is today. */
function ShareYear() {
  const [slug, setSlug] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const call = useCallback(async (action?: 'enable' | 'disable') => {
    setBusy(true);
    setError('');
    setCopied(false);
    try {
      const response = await fetch('/api/v2/unwrapped/share', {
        method: action ? 'PUT' : 'GET',
        cache: 'no-store',
        headers: action ? { 'Content-Type': 'application/json' } : undefined,
        body: action ? JSON.stringify({ action }) : undefined,
      });
      const data = (await response.json()) as { ok: boolean; slug?: string | null; error?: string };
      if (data.ok) setSlug(data.slug ?? null);
      else setError(data.error ?? '');
    } catch {
      setError('Sharing is unavailable right now. Try again.');
    }
    setBusy(false);
  }, []);
  useEffect(() => {
    void call();
  }, [call]);
  const link = slug && typeof window !== 'undefined' ? `${window.location.origin}/wrapped/${slug}` : null;

  return (
    <section aria-label="Share" className="mx-auto mt-6 grid max-w-sm justify-items-center gap-3 text-center text-sm">
      {link ? (
        <>
          <a href={link} className="break-all text-spice-300 underline">
            {link}
          </a>
          <div className="flex flex-wrap justify-center gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() =>
                void navigator.clipboard
                  ?.writeText(link)
                  .then(() => setCopied(true))
                  .catch(() => undefined)
              }
            >
              {copied ? <Phrase>{'Copied'}</Phrase> : <Phrase>{'Copy link'}</Phrase>}
            </Button>
            <Button type="button" variant="secondary" disabled={busy} onClick={() => void call('enable')}>
              <Phrase>{'Update the shared page'}</Phrase>
            </Button>
            <Button type="button" variant="danger" disabled={busy} onClick={() => void call('disable')}>
              <Phrase>{'Stop sharing'}</Phrase>
            </Button>
          </div>
        </>
      ) : (
        <Button type="button" variant="secondary" disabled={busy} onClick={() => void call('enable')}>
          <Phrase>{'Create a share link'}</Phrase>
        </Button>
      )}
      <p className="text-xs text-sand-400">
        <Phrase>
          {
            'Anyone with the link can see your character name, Solaris, dungeon records and progress as of when you share.'
          }
        </Phrase>
      </p>
      {error && (
        <p role="alert" className="text-status-danger">
          {error}
        </p>
      )}
    </section>
  );
}

export function UnwrappedStory() {
  const fmt = useFormat();
  const tr = usePhrase();
  const [deck, setDeck] = useState<Deck>('personal');
  const [serverOpened, setServerOpened] = useState(false);
  useEffect(() => {
    if (deck === 'server') setServerOpened(true);
  }, [deck]);

  const personal = useSharedReading('/api/v2/unwrapped?view=personal', {
    initial: null,
    intervalMs: REFRESH_MS,
    parse: parsePersonal,
  });
  const server = useSharedReading(serverOpened ? '/api/v2/unwrapped?view=server' : null, {
    initial: null,
    intervalMs: REFRESH_MS,
    parse: parseServer,
  });

  let content: ReactNode;
  if (deck === 'server') {
    content = server.data ? (
      <WrappedPlayer
        key="server"
        label={tr('Server recap')}
        year={server.data.recap.year}
        locale={fmt.locale}
        scenes={serverScenes(server.data.recap, tr, fmt.locale)}
      />
    ) : server.loading || !serverOpened ? (
      <StatePanel kind="loading" title="Unwrapping the year…" />
    ) : (
      <StatePanel kind="error" title="The server recap is unavailable" onRetry={server.retry}>
        <Phrase>{'Nothing is shown rather than guessed. Try again in a moment.'}</Phrase>
      </StatePanel>
    );
  } else if (personal.data && !personal.data.recap.linked) {
    content = (
      <div className="mx-auto grid max-w-sm justify-items-center gap-4 text-center">
        <p className="text-lg">
          <Phrase>{'Link a character to unlock your year.'}</Phrase>
        </p>
        <Link href="/character" className={buttonClass({ variant: 'primary' })}>
          <Phrase>{'Go to Character'}</Phrase>
        </Link>
      </div>
    );
  } else {
    content = personal.data ? (
      <>
        <WrappedPlayer
          key="personal"
          label={tr('Your recap')}
          year={personal.data.recap.year}
          locale={fmt.locale}
          scenes={personalScenes(personal.data.recap, tr, fmt.locale)}
        />
        <ShareYear />
      </>
    ) : personal.loading ? (
      <StatePanel kind="loading" title="Looking up your year…" />
    ) : (
      <StatePanel kind="error" title="Your recap is unavailable" onRetry={personal.retry}>
        <Phrase>{'Your linked character could not be checked right now. Try again in a moment.'}</Phrase>
      </StatePanel>
    );
  }

  return (
    <div>
      <div role="group" aria-label={tr('Choose a recap')} className="mb-5 flex justify-center gap-2">
        <Button
          type="button"
          variant={deck === 'personal' ? 'primary' : 'secondary'}
          aria-pressed={deck === 'personal'}
          onClick={() => setDeck('personal')}
        >
          <Phrase>{'You'}</Phrase>
        </Button>
        <Button
          type="button"
          variant={deck === 'server' ? 'primary' : 'secondary'}
          aria-pressed={deck === 'server'}
          onClick={() => setDeck('server')}
        >
          <Phrase>{'The server'}</Phrase>
        </Button>
      </div>
      {content}
    </div>
  );
}
