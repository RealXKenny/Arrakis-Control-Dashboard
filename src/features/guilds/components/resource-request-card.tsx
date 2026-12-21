'use client';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { Card } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';

import { useState, type FormEvent } from 'react';
import { Field, FormMessage, inputClass } from '../../../components/ui/form-controls';
import { LocalTime } from '../../../components/ui/local-time';
import {
  resourceProgress,
  resourceQuantitySchema,
  type ResourceInput,
  type ResourceRequestView,
} from '../resource-requests';
import { useFormat, type Formatters } from '../../../lib/i18n/use-format';

const amount = (fmt: Formatters, value: string) => fmt.integer(value);
export function ResourceRequestCard({
  request,
  canEdit,
  busy,
  editing,
  onEdit,
  onMutate,
  onConfirm,
}: {
  request: ResourceRequestView;
  canEdit: boolean;
  busy: boolean;
  editing: boolean;
  onEdit: () => void;
  onMutate: (input: ResourceInput) => void;
  onConfirm: (input: ResourceInput, message: string) => void;
}) {
  const fmt = useFormat();
  const tr = usePhrase();
  const progress = resourceProgress(request);
  const own = request.pledges.find((pledge) => pledge.isSelf && pledge.status !== 'confirmed');
  const manager = request.isRequester || canEdit;
  const open = request.status === 'open';
  const [quantity, setQuantity] = useState(own?.quantity ?? (progress.unpledged === '0' ? '1' : progress.unpledged));
  const [error, setError] = useState('');
  const target = { id: request.id, revision: request.revision };
  function pledge(event: FormEvent) {
    event.preventDefault();
    const parsed = resourceQuantitySchema.safeParse(quantity);
    if (!parsed.success) {
      setError('Enter a positive whole quantity, without commas, of up to 18 digits.');
      return;
    }
    setError('');
    onMutate({ action: 'pledge', ...target, quantity: parsed.data });
  }
  return (
    <Card aria-label={request.material} className="min-w-0 rounded-xl border border-sand-200/20 p-4 sm:p-5">
      <p className="font-mono text-xs uppercase tracking-wider text-spice-300">
        {request.priority} · {request.status}
      </p>
      <h3 className="mt-3 break-words text-base">{request.material}</h3>
      <p className="mt-3 break-words text-sm text-sand-200">
        <Phrase>{'Requested:'}</Phrase> {amount(fmt, request.quantity)} {request.unit}
      </p>
      <dl className="mt-4 grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="min-w-0 border-l-2 border-spice-400 p-3">
          <dt className="text-xs text-sand-400">
            <Phrase>{'Confirmed delivered'}</Phrase>
          </dt>
          <dd className="mt-2 break-words text-sm font-bold text-sand-100">
            {amount(fmt, progress.delivered)} / {amount(fmt, request.quantity)} {request.unit}
          </dd>
        </div>
        <div className="min-w-0 rounded-xl border border-sand-200/10 p-3">
          <dt className="text-xs text-sand-400">
            <Phrase>{'Covered by pledges, including deliveries'}</Phrase>
          </dt>
          <dd className="mt-2 break-words text-sm text-sand-200">
            {amount(fmt, progress.committed)} / {amount(fmt, request.quantity)} {request.unit}
          </dd>
        </div>
      </dl>
      <p className="mt-4 break-words text-sm text-sand-300">
        <strong className="text-sand-100">
          <Phrase>{'Drop-off:'}</Phrase>
        </strong>{' '}
        {request.dropoff}
      </p>
      {request.details && (
        <p className="mt-3 whitespace-pre-wrap break-words text-sm text-sand-300">{request.details}</p>
      )}
      <p className="mt-3 break-words text-xs text-sand-500">
        <Phrase>{'Requested by'}</Phrase> {request.requesterName}
        {request.isRequester ? ' · You' : ''} · <LocalTime value={request.createdAt} />
      </p>
      {open && progress.unpledged === '0' && (
        <p className="mt-4 text-sm text-spice-300">
          <Phrase>{'Fully pledged — delivery pending.'}</Phrase>
        </p>
      )}
      {open && !request.isRequester && (!own || own.status === 'promised') && (own || progress.unpledged !== '0') && (
        <form
          aria-label={`Pledge ${request.material}`}
          onSubmit={pledge}
          className="mt-5 grid min-w-0 grid-cols-1 gap-3"
        >
          <FormMessage error={error} />
          <Field label={tr('Quantity to supply')}>
            <input
              required
              inputMode="numeric"
              pattern="[1-9][0-9]{0,17}"
              maxLength={18}
              value={quantity}
              onChange={(event) => setQuantity(event.target.value)}
              className={`${inputClass} max-w-xs`}
            />
          </Field>
          <Button type="submit" disabled={busy} className="btn btn-primary justify-self-start">
            {own ? <Phrase>{'Update my pledge'}</Phrase> : <Phrase>{'Volunteer to supply'}</Phrase>}
          </Button>
        </form>
      )}
      {open && own?.status === 'promised' && (
        <div className="mt-4 flex flex-wrap gap-3">
          <Button
            type="button"
            disabled={busy}
            className="btn btn-secondary"
            onClick={() =>
              onConfirm(
                { action: 'report', ...target },
                `Report delivery of your ${amount(fmt, own.quantity)} ${request.unit}? The requester or a leader must confirm receipt.`,
              )
            }
          >
            <Phrase>{'Report delivery'}</Phrase>
          </Button>
          <Button
            type="button"
            disabled={busy}
            className="btn btn-secondary"
            onClick={() => onMutate({ action: 'withdraw', ...target })}
          >
            <Phrase>{'Withdraw my pledge'}</Phrase>
          </Button>
        </div>
      )}
      {open && own?.status === 'reported' && (
        <p className="mt-4 text-sm text-sand-300">
          <Phrase>
            {'Your delivery is awaiting confirmation. Ask the requester or a different leader to review it.'}
          </Phrase>
        </p>
      )}
      <details className="mt-5 text-sm">
        <summary className="cursor-pointer text-sand-200">
          <Phrase>{'Pledges and deliveries ('}</Phrase>
          {request.pledges.length})
        </summary>
        <ul className="mt-4 grid min-w-0 grid-cols-1 gap-4">
          {request.pledges.map((entry) => (
            <li key={entry.id} className="min-w-0 rounded-xl border border-sand-200/10 p-3">
              <p className="break-words text-sand-200">
                {entry.name}
                {entry.isSelf ? ' · You' : ''} · {amount(fmt, entry.quantity)} {request.unit}
              </p>
              <p className="mt-2 text-xs text-sand-400">
                {entry.status === 'promised' ? (
                  <Phrase>{'Promised'}</Phrase>
                ) : entry.status === 'reported' ? (
                  <Phrase>{'Delivery reported — awaiting review'}</Phrase>
                ) : (
                  <Phrase>{'Delivery confirmed'}</Phrase>
                )}
              </p>
              {entry.confirmedAt && (
                <p className="mt-2 break-words text-xs text-sand-500">
                  <Phrase>{'Confirmed by'}</Phrase> {entry.confirmedByName} · <LocalTime value={entry.confirmedAt} />
                </p>
              )}
              {open && manager && entry.status !== 'confirmed' && (
                <div className="mt-3 flex flex-wrap gap-3">
                  {entry.status === 'reported' && (
                    <>
                      {!entry.isSelf && (
                        <Button
                          type="button"
                          disabled={busy}
                          className="btn btn-primary"
                          onClick={() =>
                            onConfirm(
                              { action: 'confirm', ...target, pledgeId: entry.id },
                              `Confirm actual receipt of ${amount(fmt, entry.quantity)} ${request.unit} from ${entry.name}? Confirmed deliveries stay recorded.`,
                            )
                          }
                          aria-label={`Confirm receipt from ${entry.name}`}
                        >
                          <Phrase>{'Confirm receipt'}</Phrase>
                        </Button>
                      )}
                      <Button
                        type="button"
                        disabled={busy}
                        className="btn btn-secondary"
                        onClick={() => onMutate({ action: 'return-claim', ...target, pledgeId: entry.id })}
                        aria-label={`Return delivery from ${entry.name}`}
                      >
                        <Phrase>{'Return to promised'}</Phrase>
                      </Button>
                    </>
                  )}
                  <Button
                    type="button"
                    disabled={busy}
                    className="btn btn-secondary"
                    onClick={() =>
                      onConfirm(
                        { action: 'release-pledge', ...target, pledgeId: entry.id },
                        `Release the pledge from ${entry.name}? This clears its reserved quantity without moving resources.`,
                      )
                    }
                    aria-label={`Release pledge from ${entry.name}`}
                  >
                    <Phrase>{'Release pledge'}</Phrase>
                  </Button>
                </div>
              )}
            </li>
          ))}
        </ul>
      </details>
      {manager && (
        <div className="mt-5 flex flex-wrap gap-3">
          {open && (
            <>
              <Button type="button" disabled={busy || editing} className="btn btn-secondary" onClick={onEdit}>
                <Phrase>{'Edit request'}</Phrase>
              </Button>
              <Button
                type="button"
                disabled={busy}
                className="btn btn-secondary"
                onClick={() =>
                  onConfirm({ action: 'cancel', ...target }, 'Cancel this request and close its outstanding pledges?')
                }
              >
                <Phrase>{'Cancel request'}</Phrase>
              </Button>
            </>
          )}
          <Button
            type="button"
            disabled={busy}
            className="btn btn-secondary"
            onClick={() =>
              onConfirm(
                { action: 'delete', ...target },
                'Remove this request and its coordination history? This does not move resources.',
              )
            }
          >
            <Phrase>{'Remove request'}</Phrase>
          </Button>
        </div>
      )}
    </Card>
  );
}
