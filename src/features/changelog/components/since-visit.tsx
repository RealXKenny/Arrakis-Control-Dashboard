'use client';
import { useEffect, useState } from 'react';
import { usePhrase } from '../../../lib/i18n/context';
import { releasedSince } from '../since-visit';

/** A line above the release notes naming what came out since this browser last opened them (#320). */
export function SinceVisit({ project, versions }: { project: 'bot' | 'dashboard'; versions: string[] }) {
  const tr = usePhrase();
  const [fresh, setFresh] = useState<string[]>([]);
  const latest = versions[0];

  useEffect(() => {
    const key = `arrakis:changelog:${project}:seen`;
    try {
      setFresh(releasedSince(versions, window.localStorage.getItem(key)));
      if (latest) window.localStorage.setItem(key, latest);
    } catch {
      /* Storage is blocked: nothing is remembered. */
    }
    // The list only changes with its newest version.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project, latest]);

  if (!fresh.length) return null;
  return (
    <p role="status" className="mb-5 text-sm text-sand-100">
      {tr('New since your last visit: {0}').replace('{0}', fresh.join(', '))}
    </p>
  );
}
