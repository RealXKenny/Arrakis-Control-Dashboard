'use client';
import { useEffect, useState } from 'react';
import { goalProgress, type GuildBankGoal } from '../guild/goal';
import { GuildBankGoalCard, type GuildBankGoalInput } from './guild-bank-goal';

const goalOf = (body: unknown) =>
  body && typeof body === 'object' && (body as { ok?: unknown }).ok === true
    ? (body as { goal: GuildBankGoal | null }).goal
    : undefined;

/** The member's own savings goal (#294). Hidden until it has loaded, so a failed read cannot overwrite a saved goal. */
export function PersonalGoal({ solaris }: { solaris: string }) {
  const [goal, setGoal] = useState<GuildBankGoal | null>();
  const [busy, setBusy] = useState(false);
  // Read once: the days left only need to be right for the day the page was opened.
  const [openedAt] = useState(() => Date.now());

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/v2/bank/goal', { signal: controller.signal, cache: 'no-store' })
      .then((response) => response.json())
      .then((body: unknown) => setGoal(goalOf(body)))
      .catch(() => undefined);
    return () => controller.abort();
  }, []);

  if (goal === undefined) return null;

  const save = async (input: GuildBankGoalInput) => {
    setBusy(true);
    try {
      const response = await fetch('/api/v2/bank/goal', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      const next = goalOf(await response.json());
      if (next === undefined) return false;
      setGoal(next);
      return true;
    } catch {
      return false;
    } finally {
      setBusy(false);
    }
  };

  const view = goal && {
    ...goal,
    progress: goalProgress(goal, solaris, openedAt),
    updatedAt: null,
    updatedByName: null,
  };
  return <GuildBankGoalCard personal bank={{ goal: view, canManage: true, solaris }} disabled={busy} onSave={save} />;
}
