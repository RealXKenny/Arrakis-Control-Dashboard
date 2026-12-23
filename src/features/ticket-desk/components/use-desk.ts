'use client';
import { useCallback, useEffect, useState } from 'react';

export async function deskRequest<T>(url: string, body?: unknown): Promise<T> {
  const response = await fetch(url, {
    method: body === undefined ? 'GET' : 'POST',
    cache: 'no-store',
    ...(body === undefined ? {} : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
  });
  const answer = (await response.json().catch(() => null)) as { ok?: boolean; data?: T; error?: unknown } | null;
  if (!response.ok || !answer?.ok) {
    const error = answer?.error as { message?: string } | string | undefined;
    throw new Error((typeof error === 'string' ? error : error?.message) ?? 'Unable to reach the ticket desk.');
  }
  return answer.data as T;
}

/** Loads `url` again every `everyMs` while the tab is visible. */
export function usePolled<T>(url: string, everyMs: number) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    try {
      setData(await deskRequest<T>(url));
      setError('');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to reach the ticket desk.');
    }
  }, [url]);
  useEffect(() => {
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    const tick = async () => {
      if (!document.hidden) await load();
      if (!stopped) timer = setTimeout(tick, everyMs);
    };
    void tick();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [load, everyMs]);
  return { data, error };
}
