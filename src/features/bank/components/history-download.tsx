'use client';
import { useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { Phrase } from '../../../lib/i18n/context';
import { downloadBlob } from '../../../lib/ui/download';
import { historyFileName, localDay, localDayRange } from '../history-csv';

/** Days the date range starts with: the last 30 days, today included. */
const DEFAULT_DAYS = 30;

/**
 * "Download history" card (#103) for the player bank and a guild bank. The member picks two local calendar days; the
 * browser turns them into an epoch-millisecond range and asks `endpoint` (`/api/v2/bank/history` or
 * `/api/v2/guilds/<id>/bank/history`) for the CSV, which the server builds from the same records the page lists. The
 * file is saved through `downloadBlob`, so nothing navigates away and the address bar keeps its `/` (see
 * `navigation/address-boot.ts`).
 */
export function HistoryDownload({
  endpoint,
  prefix,
  description,
}: {
  endpoint: string;
  prefix: 'bank' | 'guild-bank';
  description: string;
}) {
  const [toDay, setToDay] = useState(() => localDay(new Date()));
  const [fromDay, setFromDay] = useState(() => {
    const start = new Date();
    start.setDate(start.getDate() - (DEFAULT_DAYS - 1));
    return localDay(start);
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const range = localDayRange(fromDay, toDay);

  async function download() {
    if (!range) return;
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(`${endpoint}?from=${range.from}&to=${range.to}`, {
        credentials: 'same-origin',
        cache: 'no-store',
      });
      if (!response.ok || !response.headers.get('content-type')?.startsWith('text/csv')) {
        const data = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error ?? 'The download could not be made. Please try again.');
      }
      downloadBlob(await response.blob(), historyFileName(prefix, fromDay, toDay));
    } catch (caught) {
      setError(
        caught instanceof TypeError
          ? 'Could not reach the server. Check your connection and try again.'
          : (caught as Error).message,
      );
    } finally {
      setBusy(false);
    }
  }

  const headingId = `${prefix}-history-download`;
  return (
    <Card as="section" aria-labelledby={headingId} className="panel p-6">
      <h2 id={headingId} className="eyebrow">
        <Phrase>{'Download history'}</Phrase>
      </h2>
      <p className="mt-2 text-sm text-sand-300">
        <Phrase>{description}</Phrase>
      </p>
      <form
        className="mt-3 flex flex-wrap items-end gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          void download();
        }}
      >
        <label className="grid gap-1 text-sm">
          <span>
            <Phrase>{'From'}</Phrase>
          </span>
          <input
            type="date"
            value={fromDay}
            max={toDay}
            required
            onChange={(event) => setFromDay(event.target.value)}
          />
        </label>
        <label className="grid gap-1 text-sm">
          <span>
            <Phrase>{'To'}</Phrase>
          </span>
          <input
            type="date"
            value={toDay}
            min={fromDay}
            required
            aria-invalid={range ? undefined : true}
            onChange={(event) => setToDay(event.target.value)}
          />
        </label>
        <Button type="submit" disabled={busy || !range}>
          <Phrase>{'Download CSV'}</Phrase>
        </Button>
      </form>
      {!range && (
        <p className="mt-2 text-sm text-spice-300" role="alert">
          <Phrase>{'Pick a start day on or before the end day, at most a year apart.'}</Phrase>
        </p>
      )}
      {error && (
        <p className="mt-2 text-sm text-spice-300" role="alert">
          {error}
        </p>
      )}
    </Card>
  );
}
