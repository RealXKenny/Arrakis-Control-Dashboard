'use client';
import { useEffect, useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { CARD_SECTIONS, CARD_SECTION_LABELS, type CardSection, type CardSettings } from '../model';
import { SkeletonStatus } from '../../../components/ui/skeleton';

type Reply = { ok: true; card: CardSettings } | { ok: false; error: string };

async function call(method: 'GET' | 'PUT', body?: unknown): Promise<Reply> {
  try {
    const response = await fetch('/api/v2/player-card', {
      method,
      cache: 'no-store',
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = (await response.json().catch(() => null)) as Reply | null;
    if (data && 'ok' in data) return data;
    return { ok: false, error: 'The player card could not be loaded. Try again.' };
  } catch {
    return { ok: false, error: 'The player card could not be loaded. Try again.' };
  }
}

/**
 * Privacy page section for the public player card: off by default; turning it on publishes the chosen leaderboard
 * figures of the linked character at an unguessable link, which a new link or turning it off ends at once.
 */
export function PlayerCardSettings() {
  const tr = usePhrase();
  const [card, setCard] = useState<CardSettings | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  // Only phones and some browsers have a share sheet (#257); known after mounting, so the server render matches.
  const [canShare, setCanShare] = useState(false);
  useEffect(() => setCanShare(typeof navigator.share === 'function'), []);

  useEffect(() => {
    void call('GET').then((reply) => (reply.ok === true ? setCard(reply.card) : setError(reply.error)));
  }, []);

  async function change(body: Record<string, unknown>) {
    setBusy(true);
    setError('');
    setCopied(false);
    const reply = await call('PUT', body);
    setBusy(false);
    if (reply.ok === true) setCard(reply.card);
    else setError(reply.error);
  }

  const link = card?.slug && typeof window !== 'undefined' ? `${window.location.origin}/card/${card.slug}` : null;

  return (
    <Card as="section" aria-labelledby="player-card-heading" className="panel grid gap-4 p-5">
      <div className="grid gap-1">
        <h2 id="player-card-heading" className="text-lg">
          <Phrase>{'Public player card'}</Phrase>
        </h2>
        <p className="text-sm text-sand-300">
          {tr(
            'A page with your character’s leaderboard figures that anyone with the link can open, with a picture when you post it in Discord. It shows no Discord name, bases, positions or inventory.',
          )}
        </p>
      </div>
      {!card && !error ? (
        <SkeletonStatus>
          <Phrase>{'Loading…'}</Phrase>
        </SkeletonStatus>
      ) : null}
      {card ? (
        <>
          <fieldset className="grid gap-2 sm:grid-cols-2" disabled={busy}>
            <legend className="mb-1 text-sm text-sand-400">
              <Phrase>{'Show on the card'}</Phrase>
            </legend>
            {CARD_SECTIONS.map((section: CardSection) => (
              <label key={section} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={card.sections[section]}
                  onChange={(event) => {
                    const sections = { ...card.sections, [section]: event.target.checked };
                    if (card.enabled) void change({ action: 'sections', sections });
                    else setCard({ ...card, sections });
                  }}
                />
                <Phrase>{CARD_SECTION_LABELS[section]}</Phrase>
              </label>
            ))}
          </fieldset>
          {card.enabled && link ? (
            <div className="grid gap-2">
              <p className="text-sm">
                <Phrase>{'Your card for'}</Phrase> <strong>{card.character}</strong>:{' '}
                <a href={link} rel="noreferrer" className="break-all text-spice-300 underline">
                  {link}
                </a>
              </p>
              <div className="flex flex-wrap gap-2">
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
                  {copied ? tr('Copied') : tr('Copy link')}
                </Button>
                {canShare && (
                  <Button
                    type="button"
                    variant="secondary"
                    // Closing the share sheet rejects the promise, which needs no message.
                    onClick={() =>
                      void navigator
                        .share({ title: card.character ?? 'Arrakis Control', url: link })
                        .catch(() => undefined)
                    }
                  >
                    <Phrase>{'Share'}</Phrase>
                  </Button>
                )}
                <Button
                  type="button"
                  variant="secondary"
                  disabled={busy}
                  onClick={() => void change({ action: 'new-link' })}
                >
                  <Phrase>{'New link'}</Phrase>
                </Button>
                <Button
                  type="button"
                  variant="danger"
                  disabled={busy}
                  onClick={() => void change({ action: 'disable' })}
                >
                  <Phrase>{'Turn off'}</Phrase>
                </Button>
              </div>
              <p className="text-xs text-sand-400">
                <Phrase>{'A new link or turning the card off stops the old link at once.'}</Phrase>
              </p>
            </div>
          ) : (
            <div>
              <Button
                type="button"
                disabled={busy}
                onClick={() => void change({ action: 'enable', sections: card.sections })}
              >
                <Phrase>{'Turn on my player card'}</Phrase>
              </Button>
            </div>
          )}
        </>
      ) : null}
      {error ? (
        <p role="alert" className="text-sm text-status-danger">
          {error}
        </p>
      ) : null}
    </Card>
  );
}
