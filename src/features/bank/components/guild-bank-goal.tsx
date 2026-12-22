'use client';
import { useEffect, useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { useFormat, type Formatters } from '../../../lib/i18n/use-format';
import type { GuildBankView } from '../contracts';
import { MAX_GOAL_NAME } from '../guild/goal';

const format = (fmt: Formatters, value: string | number) => {
  try {
    return fmt.integer(value);
  } catch {
    return '0';
  }
};

export type GuildBankGoalInput = { name: string; amount: string; deadline: string | null } | { clear: true };

/**
 * Guild bank savings goal (#129): a progress bar from the guild's Solaris toward the goal the managers set, with the
 * days left to an optional deadline. Every member sees the goal; the Leader and ranks with the Guild bank permission
 * (`bank.canManage`) set, change and clear it. Hidden for members when there is no goal. The goal only informs and
 * never holds Solaris; every value is checked again on the server.
 */
export function GuildBankGoalCard({
  bank,
  disabled,
  onSave,
  personal = false,
}: {
  bank: Pick<GuildBankView, 'goal' | 'canManage' | 'solaris'>;
  /** A member's own goal (#294) instead of a guild's. */
  personal?: boolean;
  disabled: boolean;
  /** Saves or clears the goal; resolves true when it worked. */
  onSave: (goal: GuildBankGoalInput) => Promise<boolean>;
}) {
  const fmt = useFormat();
  const tr = usePhrase();
  const goal = bank.goal;
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(goal?.name ?? '');
  const [amount, setAmount] = useState(goal?.amount ?? '');
  const [deadline, setDeadline] = useState(goal?.deadline ?? '');
  useEffect(() => {
    setName(goal?.name ?? '');
    setAmount(goal?.amount ?? '');
    setDeadline(goal?.deadline ?? '');
  }, [goal?.name, goal?.amount, goal?.deadline]);

  if (!goal && !bank.canManage) return null;

  const nameValid = name.trim().length > 0 && [...name.trim()].length <= MAX_GOAL_NAME;
  const amountValid = /^[1-9][0-9]{0,12}$/.test(amount);
  const showForm = bank.canManage && (editing || !goal);
  const daysLeft = goal?.progress.daysLeft ?? null;

  return (
    <Card as="section" aria-labelledby="guild-bank-goal" className="panel p-6" data-guild-bank-goal>
      <h2 id="guild-bank-goal" className="eyebrow">
        <Phrase>{'Savings goal'}</Phrase>
      </h2>

      {goal && (
        <div className="mt-3 grid gap-2">
          <p className="text-lg font-semibold text-sand-50" data-guild-bank-goal-name>
            {goal.name}
          </p>
          <div
            role="progressbar"
            aria-label={tr('Savings goal progress')}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={goal.progress.percent}
            aria-valuetext={`${goal.progress.percent}%`}
            className="h-2 w-full overflow-hidden rounded-full bg-sand-200/10 shadow-well"
          >
            <div
              className={`h-full rounded-full ${goal.progress.reached ? 'bg-status-success' : 'bg-spice-500'}`}
              style={{ width: `${goal.progress.percent}%` }}
            />
          </div>
          <p className="text-sm text-sand-100">
            <strong className="text-sand-50">{format(fmt, bank.solaris)}</strong> / {format(fmt, goal.amount)}{' '}
            <Phrase>{'Solaris'}</Phrase> ({goal.progress.percent}%)
          </p>
          <p className="text-sm text-sand-300" data-guild-bank-goal-status>
            {goal.progress.reached ? (
              <Phrase>{'Goal reached.'}</Phrase>
            ) : (
              <>
                {format(fmt, goal.progress.remaining)} <Phrase>{'Solaris to go'}</Phrase>
              </>
            )}
            {daysLeft !== null && !goal.progress.reached && (
              <>
                {' · '}
                {daysLeft > 0 && (
                  <>
                    {format(fmt, daysLeft)} <Phrase>{'days left'}</Phrase>
                  </>
                )}
                {daysLeft === 0 && <Phrase>{'Deadline is today'}</Phrase>}
                {daysLeft < 0 && <Phrase>{'Deadline passed'}</Phrase>}
              </>
            )}
          </p>
          {bank.canManage && !editing && (
            <div className="flex flex-wrap gap-2">
              <Button type="button" disabled={disabled} onClick={() => setEditing(true)}>
                <Phrase>{'Change goal'}</Phrase>
              </Button>
              <Button
                type="button"
                variant="ghost"
                disabled={disabled}
                onClick={() => void onSave({ clear: true }).then((ok) => ok && setEditing(false))}
              >
                <Phrase>{'Remove goal'}</Phrase>
              </Button>
            </div>
          )}
        </div>
      )}

      {!goal && (
        <p className="mt-2 text-sm text-sand-300">
          <Phrase>
            {personal
              ? 'Name what you are saving for and follow the progress from your bank Solaris. A goal never holds or blocks Solaris.'
              : 'Name what the guild is saving for. Every member sees the progress from the guild Solaris. A goal never holds or blocks Solaris.'}
          </Phrase>
        </p>
      )}

      {showForm && (
        <form
          className="mt-4 flex flex-wrap items-end gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            void onSave({ name: name.trim(), amount, deadline: deadline || null }).then(
              (ok) => ok && setEditing(false),
            );
          }}
        >
          <label className="flex flex-col gap-2">
            <span className="font-mono text-[0.6875rem] uppercase tracking-widest text-sand-400">
              <Phrase>{'Goal name'}</Phrase>
            </span>
            <input
              maxLength={MAX_GOAL_NAME}
              autoComplete="off"
              aria-invalid={name !== '' && !nameValid}
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </label>
          <label className="flex flex-col gap-2">
            <span className="font-mono text-[0.6875rem] uppercase tracking-widest text-sand-400">
              <Phrase>{'Target Solaris'}</Phrase>
            </span>
            <input
              inputMode="numeric"
              autoComplete="off"
              aria-invalid={amount !== '' && !amountValid}
              value={amount}
              onChange={(event) => setAmount(event.target.value.replace(/[^0-9]/g, '').slice(0, 13))}
            />
          </label>
          <label className="flex flex-col gap-2">
            <span className="font-mono text-[0.6875rem] uppercase tracking-widest text-sand-400">
              <Phrase>{'Deadline (optional)'}</Phrase>
            </span>
            <input type="date" value={deadline} onChange={(event) => setDeadline(event.target.value)} />
          </label>
          <Button type="submit" variant="primary" disabled={disabled || !nameValid || !amountValid}>
            <Phrase>{'Save goal'}</Phrase>
          </Button>
          {goal && (
            <Button type="button" variant="ghost" disabled={disabled} onClick={() => setEditing(false)}>
              <Phrase>{'Cancel'}</Phrase>
            </Button>
          )}
        </form>
      )}
    </Card>
  );
}
