import { useState } from 'react';
import { Card } from '../../../components/ui/card';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { formatDateTimeIn } from '../../../lib/i18n/format';
import { useFormat } from '../../../lib/i18n/use-format';
import { bankFlow } from '../flow';
import type { PublicBankTransfer } from '../contracts';

/** Deposits and withdrawals of the last 14 days as paired bars. Hidden while nothing moved in that time. */
export function BankFlowChart({ transfers }: { transfers: PublicBankTransfer[] }) {
  // Read once: the panel reloads its data far more often than the day changes.
  const [now] = useState(() => Date.now());
  const fmt = useFormat();
  const tr = usePhrase();
  const days = bankFlow(transfers, now);
  const most = Math.max(0, ...days.flatMap((day) => [day.deposited, day.withdrawn]));
  if (most <= 0) return null;
  const amount = (value: number) => fmt.integer(value);
  const date = (day: string) =>
    formatDateTimeIn(fmt.locale, `${day}T00:00:00Z`, { month: 'short', day: 'numeric', timeZone: 'UTC' });
  const height = (value: number) => (value ? `${Math.max(3, (value / most) * 100)}%` : '0');
  return (
    <Card as="section" className="panel p-6" aria-labelledby="bank-flow" data-testid="bank-flow">
      <h2 id="bank-flow" className="eyebrow">
        <Phrase>{'Solaris moved, last 14 days'}</Phrase>
      </h2>
      <ul className="mt-4 flex h-32 items-end gap-1">
        {days.map((day) => {
          const text = `${date(day.day)}: ${tr('Deposited')} ${amount(day.deposited)}, ${tr('Withdrawn')} ${amount(day.withdrawn)}`;
          return (
            <li key={day.day} className="flex h-full min-w-0 flex-1 items-end justify-center gap-px" title={text}>
              <span className="sr-only">{text}</span>
              <span
                aria-hidden="true"
                className="w-1/2 rounded-t bg-spice-500"
                style={{ height: height(day.deposited) }}
              />
              <span
                aria-hidden="true"
                className="w-1/2 rounded-t bg-ibad-400"
                style={{ height: height(day.withdrawn) }}
              />
            </li>
          );
        })}
      </ul>
      <p className="mt-2 flex justify-between text-xs text-sand-400">
        <span>{date(days[0]!.day)}</span>
        <span>{date(days.at(-1)!.day)}</span>
      </p>
      <p className="mt-2 flex flex-wrap gap-4 text-xs text-sand-300">
        <span className="flex items-center gap-1.5">
          <span aria-hidden="true" className="size-2 rounded-full bg-spice-500" />
          <Phrase>{'Deposited'}</Phrase>
        </span>
        <span className="flex items-center gap-1.5">
          <span aria-hidden="true" className="size-2 rounded-full bg-ibad-400" />
          <Phrase>{'Withdrawn'}</Phrase>
        </span>
      </p>
    </Card>
  );
}
