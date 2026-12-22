'use client';
import { useEffect, useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { Phrase } from '../../../lib/i18n/context';
import type { GuildBankView } from '../contracts';
import type { GuildBankLimits } from '../guild/limits';
import { useFormat, type Formatters } from '../../../lib/i18n/use-format';

const format = (fmt: Formatters, value: string | number) => {
  try {
    return fmt.integer(value);
  } catch {
    return '0';
  }
};

/**
 * Daily withdrawal limits on the guild bank (#104). The Leader sets them here; managers see how much of today's limit
 * they have used; members see the limits that protect the vault. Hidden when there is nothing to show (no limits and
 * not the Leader). Every value is checked again on the server.
 */
export function GuildBankLimitsCard({
  bank,
  disabled,
  onSave,
}: {
  bank: GuildBankView;
  disabled: boolean;
  /** Saves the limits; resolves true when saved. */
  onSave: (limits: GuildBankLimits) => Promise<boolean>;
}) {
  const fmt = useFormat();
  const [solaris, setSolaris] = useState(bank.limits.solarisPerDay ?? '');
  const [items, setItems] = useState(bank.limits.itemsPerDay === null ? '' : String(bank.limits.itemsPerDay));
  useEffect(() => {
    setSolaris(bank.limits.solarisPerDay ?? '');
    setItems(bank.limits.itemsPerDay === null ? '' : String(bank.limits.itemsPerDay));
  }, [bank.limits.solarisPerDay, bank.limits.itemsPerDay]);

  const hasLimits = bank.limits.solarisPerDay !== null || bank.limits.itemsPerDay !== null;
  if (!bank.isLeader && !hasLimits) return null;

  const solarisValid = solaris === '' || /^[1-9][0-9]{0,12}$/.test(solaris);
  const itemsValid = items === '' || (/^[1-9][0-9]{0,6}$/.test(items) && Number(items) <= 1_000_000);
  const changed =
    solaris !== (bank.limits.solarisPerDay ?? '') ||
    items !== (bank.limits.itemsPerDay === null ? '' : String(bank.limits.itemsPerDay));

  return (
    <Card as="section" aria-labelledby="guild-bank-limits" className="panel p-6" data-guild-bank-limits>
      <h2 id="guild-bank-limits" className="eyebrow">
        <Phrase>{'Daily withdrawal limits'}</Phrase>
      </h2>
      <p className="mt-2 text-sm text-sand-300">
        <Phrase>
          {
            'Per member, per day (resets at 12:00 AM ET). A withdrawal past a limit waits until another manager approves it. The Leader is not limited.'
          }
        </Phrase>
      </p>

      {bank.allowance && (
        <p className="mt-3 text-sm text-sand-100" data-guild-bank-allowance>
          <Phrase>{'Used today'}</Phrase>:{' '}
          {bank.limits.solarisPerDay !== null && (
            <strong className="text-sand-50">
              {format(fmt, bank.allowance.solarisUsed)} / {format(fmt, bank.limits.solarisPerDay)}{' '}
              <Phrase>{'Solaris'}</Phrase>
            </strong>
          )}
          {bank.limits.solarisPerDay !== null && bank.limits.itemsPerDay !== null && ' · '}
          {bank.limits.itemsPerDay !== null && (
            <strong className="text-sand-50">
              {format(fmt, bank.allowance.itemsUsed)} / {format(fmt, bank.limits.itemsPerDay)}{' '}
              <Phrase>{'items'}</Phrase>
            </strong>
          )}
        </p>
      )}

      {!bank.isLeader && !bank.allowance && (
        <p className="mt-3 text-sm text-sand-100">
          {bank.limits.solarisPerDay !== null && (
            <span>
              {format(fmt, bank.limits.solarisPerDay)} <Phrase>{'Solaris'}</Phrase>
            </span>
          )}
          {bank.limits.solarisPerDay !== null && bank.limits.itemsPerDay !== null && ' · '}
          {bank.limits.itemsPerDay !== null && (
            <span>
              {format(fmt, bank.limits.itemsPerDay)} <Phrase>{'items'}</Phrase>
            </span>
          )}
        </p>
      )}

      {bank.isLeader && (
        <form
          className="mt-4 flex flex-wrap items-end gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            void onSave({ solarisPerDay: solaris || null, itemsPerDay: items ? Number(items) : null });
          }}
        >
          <label className="flex flex-col gap-2">
            <span className="font-mono text-[0.6875rem] uppercase tracking-widest text-sand-400">
              <Phrase>{'Solaris per member per day'}</Phrase>
            </span>
            <input
              inputMode="numeric"
              autoComplete="off"
              placeholder="—"
              aria-invalid={!solarisValid}
              value={solaris}
              onChange={(event) => setSolaris(event.target.value.replace(/[^0-9]/g, '').slice(0, 13))}
            />
          </label>
          <label className="flex flex-col gap-2">
            <span className="font-mono text-[0.6875rem] uppercase tracking-widest text-sand-400">
              <Phrase>{'Items per member per day'}</Phrase>
            </span>
            <input
              inputMode="numeric"
              autoComplete="off"
              placeholder="—"
              aria-invalid={!itemsValid}
              value={items}
              onChange={(event) => setItems(event.target.value.replace(/[^0-9]/g, '').slice(0, 7))}
            />
          </label>
          <Button type="submit" variant="primary" disabled={disabled || !changed || !solarisValid || !itemsValid}>
            <Phrase>{'Save limits'}</Phrase>
          </Button>
          <p className="basis-full text-xs text-sand-400">
            <Phrase>{'Leave a box empty for no limit.'}</Phrase>
          </p>
        </form>
      )}
    </Card>
  );
}
