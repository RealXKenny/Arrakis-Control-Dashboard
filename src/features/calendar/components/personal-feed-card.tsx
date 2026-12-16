'use client';
import { useEffect, useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Phrase, usePhrase } from '../../../lib/i18n/context';

type LinkView = { enabled: false } | { enabled: true; createdAt: string; feed: string; webcal: string; google: string };

const linkClass =
  'inline-flex min-h-11 items-center rounded-xl border border-sand-200/15 px-3 text-xs font-semibold text-sand-200 hover:border-spice-500/40 hover:text-spice-200';

/**
 * "My events" calendar link (#162): a private .ics feed with only the community events and guild operations the
 * member joined. Create, copy, reset (if it was shared by mistake) or turn it off. The link is fetched only while this
 * card is on screen and is never put in the page address.
 */
export function PersonalFeedCard() {
  const tr = usePhrase();
  const [view, setView] = useState<LinkView | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void fetch('/api/v2/calendar/personal-feed', { cache: 'no-store' })
      .then(async (response) => {
        if (!response.ok) throw new Error();
        const data = (await response.json()) as LinkView;
        if (!cancelled) setView(data);
      })
      .catch(() => !cancelled && setError(tr('Your calendar link could not be loaded. Try again shortly.')));
    return () => {
      cancelled = true;
    };
  }, [tr]);

  async function act(action: 'create' | 'reset' | 'remove') {
    setBusy(true);
    setError('');
    setCopied(false);
    setConfirmReset(false);
    try {
      const response = await fetch('/api/v2/calendar/personal-feed', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ action }),
      });
      if (!response.ok) throw new Error();
      setView((await response.json()) as LinkView);
    } catch {
      setError(tr('Your calendar link could not be changed. Try again shortly.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section
      aria-label={tr('My events calendar')}
      className="mb-6 grid gap-3 rounded-xl border border-sand-200/10 bg-obsidian-900/40 p-4 text-sm"
    >
      <div>
        <h2 className="font-semibold text-sand-100">
          <Phrase>{'My events calendar'}</Phrase>
        </h2>
        <p className="text-sand-400">
          <Phrase>
            {
              'A private link with only the events and guild operations you joined. Leave an event and it disappears from your calendar at the next refresh.'
            }
          </Phrase>
        </p>
      </div>
      {error && (
        <p role="alert" className="text-status-danger">
          {error}
        </p>
      )}
      {view && !view.enabled && (
        <div>
          <Button type="button" disabled={busy} onClick={() => void act('create')}>
            <Phrase>{'Create my calendar link'}</Phrase>
          </Button>
        </div>
      )}
      {view?.enabled && (
        <>
          <label className="grid gap-1">
            <span className="text-xs text-sand-500">
              <Phrase>{'Your private calendar link. Anyone with it can see the events you joined.'}</Phrase>
            </span>
            <input
              readOnly
              value={view.feed}
              className="min-h-11 w-full rounded-lg border border-sand-200/15 bg-obsidian-950/60 px-3 font-mono text-xs text-sand-200"
              onFocus={(event) => event.currentTarget.select()}
            />
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() =>
                void navigator.clipboard
                  ?.writeText(view.feed)
                  .then(() => setCopied(true))
                  .catch(() => setCopied(false))
              }
            >
              {copied ? <Phrase>{'Copied'}</Phrase> : <Phrase>{'Copy link'}</Phrase>}
            </Button>
            <a className={linkClass} href={view.google} rel="noopener noreferrer">
              <Phrase>{'Google Calendar'}</Phrase>
            </a>
            <a className={linkClass} href={view.webcal} rel="noreferrer">
              <Phrase>{'Apple / Outlook'}</Phrase>
            </a>
            {confirmReset ? (
              <>
                <Button type="button" variant="danger" disabled={busy} onClick={() => void act('reset')}>
                  <Phrase>{'Yes, reset the link'}</Phrase>
                </Button>
                <Button type="button" variant="ghost" onClick={() => setConfirmReset(false)}>
                  <Phrase>{'Keep it'}</Phrase>
                </Button>
              </>
            ) : (
              <Button type="button" variant="ghost" disabled={busy} onClick={() => setConfirmReset(true)}>
                <Phrase>{'Reset link'}</Phrase>
              </Button>
            )}
            <Button type="button" variant="ghost" disabled={busy} onClick={() => void act('remove')}>
              <Phrase>{'Turn off'}</Phrase>
            </Button>
          </div>
          {confirmReset && (
            <p className="text-status-warn">
              <Phrase>
                {'Resetting stops the old link at once. Add the new link to your calendar app again afterwards.'}
              </Phrase>
            </p>
          )}
        </>
      )}
    </section>
  );
}
