'use client';
import { useEffect, useState } from 'react';
import { guildRequest } from '../../guilds/client-api';

/** Reads one list and sends changes to it. */
export function useClub<View>(tool: string) {
  const [view, setView] = useState<View | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function send(input?: Record<string, unknown>) {
    setBusy(true);
    setError('');
    try {
      setView((await guildRequest(`/api/v2/clubs/${tool}`, input)) as View);
      return true;
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to load this list.');
      return false;
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    void send();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tool]);
  return { view, error, busy, send };
}
