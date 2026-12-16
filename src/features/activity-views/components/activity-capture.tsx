'use client';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { Button } from '../../../components/ui/button';

import { buttonClass, cardClass } from '../../../components/ui/control-styles';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { ActivityDefinition, ActivityRecord } from '../model';
import styles from './activity-views.module.css';
/**
 * Saves the current workspace settings as a new activity view. Pass `children` to place the trigger button inside
 * your own toolbar: it receives the button and returns the surrounding layout, and the capture form opens below it.
 */
export function ActivityCapture({
  definition,
  children,
  triggerClassName,
}: {
  definition: ActivityDefinition;
  children?: (trigger: ReactNode) => ReactNode;
  /** Styles the trigger to match the host toolbar's buttons. */
  triggerClassName?: string;
}) {
  const tr = usePhrase();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [record, setRecord] = useState<ActivityRecord | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);
  async function run(save: boolean) {
    if (request.current) return;
    const controller = new AbortController();
    request.current = controller;
    const timer = setTimeout(() => controller.abort('timeout'), 10000);
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const response = await fetch('/api/v2/activity-views', {
        method: save ? 'POST' : 'GET',
        cache: 'no-store',
        signal: controller.signal,
        headers: save ? { 'Content-Type': 'application/json' } : undefined,
        body: save
          ? JSON.stringify({
              action: 'save',
              revision: record!.revision,
              view: { ...definition, id: crypto.randomUUID(), name },
            })
          : undefined,
      });
      if (!response.ok)
        throw new Error('Saved view change could not be confirmed. Reload saved views before trying again.');
      const raw: unknown = await response.json();
      // Schemas load with the first request rather than with the page (#137).
      const { activityEnvelopeSchema, activityRecordSchema } = await import('../model');
      const next = save
        ? activityRecordSchema.parse((raw as { record?: unknown }).record)
        : activityEnvelopeSchema.parse(raw).record;
      if (controller.signal.aborted) return;
      setRecord(next);
      setMessage(
        save
          ? 'Current settings saved as a new activity view. Manage views to customize the other workspaces.'
          : 'Saved views loaded. Choose a unique name.',
      );
      if (save) {
        setName('');
        setOpen(false);
      }
    } catch {
      if (!controller.signal.aborted || controller.signal.reason === 'timeout') {
        setRecord(null);
        setError('Save/read could not be confirmed and may have completed. Reload saved views before trying again.');
      }
    } finally {
      clearTimeout(timer);
      if (request.current === controller) request.current = null;
      if (!controller.signal.aborted || controller.signal.reason === 'timeout') setBusy(false);
    }
  }
  const trigger = (
    <Button
      className={triggerClassName ?? buttonClass()}
      disabled={busy}
      aria-expanded={open}
      onClick={() => {
        setOpen((v) => !v);
        if (!open) void run(false);
      }}
    >
      <Phrase>{'Save current settings as activity'}</Phrase>
    </Button>
  );
  return (
    <div
      className={children ? styles.embedded : styles.root}
      role="region"
      aria-label={tr('Capture activity settings')}
    >
      {children ? children(trigger) : trigger}
      {message && <p role="status">{message}</p>}
      {error && <p role="alert">{error}</p>}
      {open && (
        <form
          className={cardClass({ className: styles.card })}
          onSubmit={(e) => {
            e.preventDefault();
            if (record && !busy) void run(true);
          }}
        >
          <p>
            <Phrase>
              {
                "Captures this workspace's filters or widgets, with the saved activity's other settings when one is open. Normal workspaces start with defaults for the other sections. Unsaved task/editor text and source readings are excluded."
              }
            </Phrase>
          </p>
          <label>
            <Phrase>{'New activity name'}</Phrase>
            <input maxLength={60} required value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <div className={styles.actions}>
            <Button className={buttonClass({ variant: 'primary' })} disabled={busy || !record || !name.trim()}>
              <Phrase>{'Create from current settings'}</Phrase>
            </Button>
            <Button type="button" className={buttonClass()} disabled={busy} onClick={() => void run(false)}>
              <Phrase>{'Reload saved views'}</Phrase>
            </Button>
            <Button type="button" className={buttonClass()} disabled={busy} onClick={() => setOpen(false)}>
              <Phrase>{'Cancel capture'}</Phrase>
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
