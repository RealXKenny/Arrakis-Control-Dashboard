'use client';
import { useEffect, useState } from 'react';
import { usePhrase } from '../../../lib/i18n/context';
import { CheckField, FormMessage } from '../../../components/ui/form-controls';

/** Opt-in for Discord DMs about due tasks and weekly goals. */
export function TaskReminders() {
  const tr = usePhrase();
  const [on, setOn] = useState<boolean | null>(null);
  const [error, setError] = useState('');

  async function call(next?: boolean) {
    setError('');
    try {
      const response = await fetch(
        '/api/v2/tasks/reminders',
        next === undefined
          ? undefined
          : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ on: next }) },
      );
      const body = (await response.json()) as { on?: unknown };
      if (!response.ok || typeof body.on !== 'boolean') throw new Error();
      setOn(body.on);
    } catch {
      setError('Task reminders are unavailable right now.');
    }
  }
  useEffect(() => {
    void call();
  }, []);

  return (
    <div className="mb-4 flex flex-col gap-2">
      {on !== null && (
        <CheckField
          label={tr('Send me Discord DMs for due tasks each morning and my goals each Monday')}
          checked={on}
          onChange={(value) => void call(value)}
        />
      )}
      <FormMessage error={error && tr(error)} />
    </div>
  );
}
