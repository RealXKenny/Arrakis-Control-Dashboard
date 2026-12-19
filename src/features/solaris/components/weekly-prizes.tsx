'use client';
import { Phrase, usePhrase } from '../../../lib/i18n/context';

import { useCallback, useState } from 'react';
import { Button } from '../../../components/ui/button';
import { StatusBadge } from '../../../components/ui/status-badge';
import { formatSolaris, placeLabel, type WeeklyPrize, type WinnerPayment } from '../model';
import { useFormat } from '../../../lib/i18n/use-format';

/**
 * Prize pieces shared by the Solaris and dungeon runs weekly leaderboards. Both pay their prizes in Solaris through
 * the same server path: automatically once the winner is offline, or when the winner presses Collect prize.
 */
const PRIZE_TEXT: Record<WeeklyPrize['state'], string> = {
  available: 'Paid automatically once you are offline',
  sending: 'Being paid…',
  claimed: 'Paid to your bank',
  uncertain: 'Waiting for an administrator to confirm the payment',
};

export function PrizeList({
  prizes,
  endpoint,
  onClaimed,
}: {
  prizes: WeeklyPrize[];
  /** `/api/v2/solaris` or `/api/v2/dungeons`. */
  endpoint: string;
  onClaimed: () => void;
}) {
  const fmt = useFormat();
  const trPhrase = usePhrase();
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const claim = useCallback(
    async (prize: WeeklyPrize) => {
      setBusy(prize.weekId);
      setMessage(null);
      try {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'claim', weekId: prize.weekId }),
        });
        const body: unknown = await response.json().catch(() => null);
        const result = body && typeof body === 'object' ? (body as Record<string, unknown>) : {};
        if (response.ok && result.state === 'claimed')
          setMessage(`${formatSolaris(prize.amount, fmt.locale)} Solaris were added to your bank.`);
        else if (response.ok && result.state === 'uncertain')
          setMessage('The game server did not confirm the payment. An administrator will check it; nothing is resent.');
        else
          setMessage(typeof result.error === 'string' ? result.error : 'The prize could not be collected right now.');
      } catch {
        setMessage('The prize could not be collected right now. Nothing was sent.');
      } finally {
        setBusy(null);
        onClaimed();
      }
    },
    [endpoint, onClaimed, fmt.locale],
  );
  if (!prizes.length) return null;
  return (
    <div className="mt-3 grid gap-2" aria-label={trPhrase('Your weekly prizes')}>
      {prizes.map((prize) => (
        <div
          key={prize.weekId}
          className="flex flex-wrap items-center justify-between gap-3 border-l-4 border-l-spice-500 bg-spice-500/10 px-3 py-2"
        >
          <p className="text-sm text-sand-100">
            🏆 {placeLabel(prize.place)} <Phrase>{'place, week of'}</Phrase> {prize.weekId}:{' '}
            <span className="font-mono text-spice-300">{formatSolaris(prize.amount, fmt.locale)}</span>{' '}
            <Phrase>{'Solaris ·'}</Phrase>{' '}
            <span className="text-sand-300">
              <Phrase>{PRIZE_TEXT[prize.state]}</Phrase>
            </span>
          </p>
          {prize.state === 'available' && (
            <Button type="button" disabled={busy !== null} onClick={() => void claim(prize)}>
              {busy === prize.weekId ? <Phrase>{'Collecting…'}</Phrase> : <Phrase>{'Collect prize'}</Phrase>}
            </Button>
          )}
        </div>
      ))}
      {prizes.some((prize) => prize.state === 'available') && (
        <p className="text-xs text-sand-400">
          <Phrase>
            {
              'Solaris can only be added safely while your character is offline. The prize is paid on its own within a minute or two of logging out, or log out and press Collect prize.'
            }
          </Phrase>
        </p>
      )}
      {message && (
        <p role="status" className="text-sm text-sand-100">
          {message}
        </p>
      )}
    </div>
  );
}

const PAYMENT: Record<WinnerPayment, { tone: 'success' | 'neutral' | 'warning'; text: string; hint: string }> = {
  paid: { tone: 'success', text: 'Paid', hint: 'The prize was added to the winner’s bank.' },
  waiting: {
    tone: 'neutral',
    text: 'Pays when offline',
    hint: 'The prize is paid automatically the next time the winner is logged out.',
  },
  checking: {
    tone: 'warning',
    text: 'Being checked',
    hint: 'The game server did not confirm the payment, so an administrator is checking it. Nothing is resent.',
  },
};

/** Whether a winner's prize has been paid, shown next to last week's winners. */
export function PaymentTag({ payment }: { payment: WinnerPayment | null | undefined }) {
  const trPhrase = usePhrase();
  if (!payment) return null;
  const view = PAYMENT[payment];
  return (
    <span title={trPhrase(view.hint)}>
      <StatusBadge tone={view.tone}>
        <Phrase>{view.text}</Phrase>
      </StatusBadge>
    </span>
  );
}
