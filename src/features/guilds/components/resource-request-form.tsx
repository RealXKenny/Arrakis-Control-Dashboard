'use client';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { Button } from '../../../components/ui/button';

import { useState, type FormEvent } from 'react';
import { Field, FormMessage, inputClass } from '../../../components/ui/form-controls';
import { resourceDraftSchema, type ResourceDraft } from '../resource-requests';

export function ResourceRequestForm({
  initial,
  busy,
  materialLocked,
  onSave,
  onCancel,
}: {
  initial: ResourceDraft;
  busy: boolean;
  materialLocked: boolean;
  onSave: (draft: ResourceDraft) => void;
  onCancel: () => void;
}) {
  const tr = usePhrase();
  const [draft, setDraft] = useState(initial);
  const [error, setError] = useState('');
  function submit(event: FormEvent) {
    event.preventDefault();
    const parsed = resourceDraftSchema.safeParse(draft);
    if (!parsed.success) {
      setError('Enter a material, whole quantity, unit and drop-off point within the field limits.');
      return;
    }
    setError('');
    onSave(parsed.data);
  }
  return (
    <form
      aria-label={tr('Guild resource request')}
      onSubmit={submit}
      className="mt-5 grid min-w-0 grid-cols-1 gap-4 rounded-xl border border-sand-200/20 p-4 sm:p-5"
    >
      <h3 className="text-sm">
        <Phrase>{'Request resources'}</Phrase>
      </h3>
      <FormMessage error={error} />
      <Field label={tr('Material')}>
        <input
          required
          maxLength={100}
          disabled={materialLocked}
          value={draft.material}
          onChange={(event) => setDraft({ ...draft, material: event.target.value })}
          className={inputClass}
        />
      </Field>
      <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label={tr('Requested quantity')} hint={tr('Whole units, without commas; up to 18 digits.')}>
          <input
            required
            inputMode="numeric"
            pattern="[1-9][0-9]{0,17}"
            maxLength={18}
            value={draft.quantity}
            onChange={(event) => setDraft({ ...draft, quantity: event.target.value })}
            className={inputClass}
          />
        </Field>
        <Field label={tr('Unit')}>
          <input
            required
            maxLength={30}
            disabled={materialLocked}
            value={draft.unit}
            onChange={(event) => setDraft({ ...draft, unit: event.target.value })}
            placeholder={tr('items, ingots, litres')}
            className={inputClass}
          />
        </Field>
      </div>
      <Field label={tr('Drop-off point')}>
        <input
          required
          maxLength={200}
          value={draft.dropoff}
          onChange={(event) => setDraft({ ...draft, dropoff: event.target.value })}
          placeholder={tr('Guild base and container, or contact instructions')}
          className={inputClass}
        />
      </Field>
      <Field label={tr('Request details')}>
        <textarea
          rows={4}
          maxLength={1500}
          value={draft.details}
          onChange={(event) => setDraft({ ...draft, details: event.target.value })}
          className={inputClass}
        />
      </Field>
      <Field label={tr('Priority')}>
        <select
          value={draft.priority}
          onChange={(event) => setDraft({ ...draft, priority: event.target.value as ResourceDraft['priority'] })}
          className={inputClass}
        >
          <option value="normal">{tr('Normal')}</option>
          <option value="urgent">{tr('Urgent')}</option>
        </select>
      </Field>
      <p className="text-xs text-sand-400">
        <Phrase>
          {
            'Existing pledges lock the material and unit. The requested amount cannot fall below committed pledges. Resources are delivered in game; this form records coordination only.'
          }
        </Phrase>
      </p>
      <div className="flex flex-wrap gap-3">
        <Button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? <Phrase>{'Saving…'}</Phrase> : <Phrase>{'Save resource request'}</Phrase>}
        </Button>
        <Button type="button" className="btn btn-secondary" disabled={busy} onClick={onCancel}>
          <Phrase>{'Cancel editing'}</Phrase>
        </Button>
      </div>
    </form>
  );
}
