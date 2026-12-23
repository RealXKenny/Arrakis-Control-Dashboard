'use client';
import { type FormEvent } from 'react';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { Field, FormMessage, inputClass } from '../../../components/ui/form-controls';
import { SkeletonStatus } from '../../../components/ui/skeleton';
import { useClub } from './use-club';

type Loan = {
  id: string;
  lender: string;
  borrower: string;
  amount: number;
  repaid: number;
  due: string | null;
  status: 'offered' | 'active' | 'repaid' | 'declined';
  lending: boolean;
};
const STATUS = { offered: 'Offered', active: 'Active', repaid: 'Repaid', declined: 'Declined' } as const;

export function Loans() {
  const tr = usePhrase();
  const { view, error, busy, send } = useClub<{ loans: Loan[] }>('loans');
  const today = new Date().toISOString().slice(0, 10);

  async function offer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const due = String(data.get('due') ?? '');
    const sent = await send({
      action: 'offer',
      borrowerId: String(data.get('borrowerId')).trim(),
      borrowerName: String(data.get('borrowerName') ?? ''),
      amount: Number(data.get('amount')),
      ...(due ? { due } : {}),
    });
    if (sent) form.reset();
  }
  const act = (input: Record<string, unknown>, label: string) => (
    <Button type="button" className="btn btn-secondary min-h-11" disabled={busy} onClick={() => void send(input)}>
      <Phrase>{label}</Phrase>
    </Button>
  );

  return (
    <div className="flex flex-col gap-4">
      <FormMessage error={error && tr(error)} />
      <Card as="section" className="panel p-5" aria-label={tr('Offer a loan')}>
        <form className="flex flex-wrap items-end gap-3" onSubmit={(event) => void offer(event)}>
          <Field label={tr('Borrower’s Discord user ID')}>
            <input name="borrowerId" className={inputClass} required pattern="\d{15,25}" inputMode="numeric" />
          </Field>
          <Field label={tr('Borrower’s name')}>
            <input name="borrowerName" className={inputClass} maxLength={60} />
          </Field>
          <Field label={tr('Amount')}>
            <input name="amount" type="number" className={inputClass} required min={1} max={1000000000} />
          </Field>
          <Field label={tr('Due date')}>
            <input name="due" type="date" className={inputClass} />
          </Field>
          <Button type="submit" className="btn btn-primary min-h-11" disabled={busy}>
            <Phrase>{'Offer loan'}</Phrase>
          </Button>
        </form>
      </Card>
      {view === null && !error && <SkeletonStatus>{tr('Loading loans')}</SkeletonStatus>}
      {view?.loans.length === 0 && (
        <p className="text-sm text-sand-400">
          <Phrase>{'No loans yet.'}</Phrase>
        </p>
      )}
      {view?.loans.map((loan) => (
        <Card as="article" key={loan.id} className="panel flex flex-col gap-2 p-5">
          <h2 className="text-lg break-words">
            {loan.lender} → {loan.borrower}
          </h2>
          <p className="text-sm">
            {loan.repaid}/{loan.amount} Solari ·{' '}
            {tr(loan.status === 'active' && loan.due && loan.due < today ? 'Overdue' : STATUS[loan.status])}
            {loan.due ? ` · ${loan.due}` : ''}
          </p>
          <div className="flex flex-wrap items-end gap-2">
            {!loan.lending && loan.status === 'offered' && (
              <>
                {act({ action: 'accept', id: loan.id }, 'Accept')}
                {act({ action: 'decline', id: loan.id }, 'Decline')}
              </>
            )}
            {loan.lending && loan.status === 'active' && (
              <>
                <form
                  className="flex flex-wrap items-end gap-2"
                  onSubmit={(event) => {
                    event.preventDefault();
                    const amount = Number(new FormData(event.currentTarget).get('paid'));
                    void send({ action: 'repaid', id: loan.id, amount });
                  }}
                >
                  <Field label={tr('Amount repaid')}>
                    <input name="paid" type="number" className={inputClass} required min={1} />
                  </Field>
                  <Button type="submit" className="btn btn-secondary min-h-11" disabled={busy}>
                    <Phrase>{'Record repayment'}</Phrase>
                  </Button>
                </form>
                {act({ action: 'forgive', id: loan.id }, 'Forgive the rest')}
              </>
            )}
          </div>
        </Card>
      ))}
    </div>
  );
}
