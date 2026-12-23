'use client';
import { Phrase, usePhrase } from '../../../lib/i18n/context';

import { useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { LocalTime } from '../../../components/ui/local-time';
import { isMergeableCase, MODERATION_MERGE_BATCH, moderationCaseViewSchema } from '../model';
import { templateReason, type CaseTemplate } from '../templates';

type Case = ReturnType<typeof moderationCaseViewSchema.parse>;

export function ModerationCases({ initial, templates }: { initial: Case[]; templates: readonly CaseTemplate[] }) {
  const tr = usePhrase();
  const [cases, setCases] = useState(initial);
  const [status, setStatus] = useState('all');
  const [type, setType] = useState('all');
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  // Reports picked for merging (#106), by id. Merging needs at least one picked report and a different target.
  const [picked, setPicked] = useState<string[]>([]);
  const pickedCases = cases.filter((record) => picked.includes(record.id) && isMergeableCase(record));
  const visible = cases.filter(
    (record) =>
      (status === 'all' || record.status === status) &&
      (type === 'all' || record.type === type) &&
      `${record.subjectName} ${record.summary} ${record.evidence}`.toLowerCase().includes(query.trim().toLowerCase()),
  );
  function update(record: Case, removed: readonly string[] = []) {
    setCases((current) => [record, ...current.filter((item) => item.id !== record.id && !removed.includes(item.id))]);
  }
  function togglePick(id: string) {
    setPicked((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : current.length < MODERATION_MERGE_BATCH
          ? [...current, id]
          : current,
    );
  }
  async function action(record: Case, body: Record<string, unknown>) {
    if (busy) return;
    setBusy(true);
    setMessage('');
    try {
      const response = await fetch(`/api/v2/moderation/cases/${record.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const raw: unknown = await response.json();
      if (!response.ok) {
        const error = (raw as { error?: unknown })?.error;
        throw new Error(typeof error === 'string' ? error : 'The case action failed.');
      }
      const merged = body.action === 'merge' ? (body.sources as Array<{ id: string }>).map((source) => source.id) : [];
      update(moderationCaseViewSchema.parse((raw as { case?: unknown }).case), merged);
      if (merged.length) setPicked([]);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'The case action failed.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <div className="mb-5 flex flex-wrap gap-3 text-sm" role="group" aria-label={tr('Case filters')}>
        <label>
          <Phrase>{'Status'}</Phrase>
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="ml-2 min-h-11 bg-obsidian-900 px-3"
          >
            <option value="all">{tr('All statuses')}</option>
            <option value="open">{tr('Open')}</option>
            <option value="assigned">{tr('Assigned')}</option>
            <option value="resolved">{tr('Resolved')}</option>
            <option value="closed">{tr('Closed')}</option>
          </select>
        </label>
        <label>
          <Phrase>{'Type'}</Phrase>
          <select
            value={type}
            onChange={(event) => setType(event.target.value)}
            className="ml-2 min-h-11 bg-obsidian-900 px-3"
          >
            <option value="all">{tr('All types')}</option>
            <option value="player-report">{tr('Player reports')}</option>
            <option value="assistance-abuse">{tr('Assistance abuse')}</option>
            <option value="listing-report">{tr('Base listings')}</option>
          </select>
        </label>
        <label>
          <Phrase>{'Search'}</Phrase>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            maxLength={200}
            className="ml-2 min-h-11 bg-obsidian-900 px-3"
          />
        </label>
      </div>
      {message && (
        <p role="alert" className="mb-4 text-sm text-status-danger">
          {message}
        </p>
      )}
      <div className="space-y-5">
        {visible.map((record) => (
          <Card key={record.id} className="panel p-5" aria-label={record.subjectName}>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg">{record.subjectName}</h2>
              <span className="rounded-xl border border-sand-200/20 px-2 py-1 text-xs">{record.status}</span>
              <span className="text-xs text-sand-400">{record.type}</span>
            </div>
            <p className="mt-2 text-sm">{record.summary}</p>
            <p className="mt-2 text-xs text-sand-400">
              <Phrase>{'Reported by'}</Phrase> {record.reporterName}
              <Phrase>{'; updated'}</Phrase> <LocalTime value={record.updatedAt} />.
            </p>
            {record.mergedReports?.length ? (
              <p className="mt-1 text-xs text-sand-300">
                {record.mergedReports.length} <Phrase>{'more reports merged into this case from'}</Phrase>{' '}
                {[...new Set(record.mergedReports.map((report) => report.reporterName))].join(', ')}
              </p>
            ) : null}
            {record.assigneeName && (
              <p className="mt-2 text-sm">
                <Phrase>{'Assigned to'}</Phrase> {record.assigneeName}
              </p>
            )}
            {record.decision && (
              <p className="mt-2 text-sm">
                <Phrase>{'Decision:'}</Phrase> {record.decision}
                <Phrase>{'. Reason:'}</Phrase> {record.decisionReason}
              </p>
            )}
            <details className="mt-3 text-sm">
              <summary>
                <Phrase>{'Evidence and case history'}</Phrase>
              </summary>
              <p className="mt-2 whitespace-pre-wrap break-words">{record.evidence}</p>
              {record.mergedReports?.length ? (
                <ul className="mt-3 space-y-2 border-l border-sand-200/15 pl-3" aria-label={tr('Merged reports')}>
                  {record.mergedReports.map((report) => (
                    <li key={report.id}>
                      <p className="text-xs text-sand-400">
                        <Phrase>{'Reported by'}</Phrase> {report.reporterName} <Phrase>{'at'}</Phrase>{' '}
                        <LocalTime value={report.createdAt} />
                      </p>
                      <p>{report.summary}</p>
                      <p className="whitespace-pre-wrap break-words text-sand-300">{report.evidence}</p>
                    </li>
                  ))}
                </ul>
              ) : null}
              {record.status !== 'closed' && (
                <form
                  className="mt-3 flex flex-col gap-2"
                  onSubmit={(event) => {
                    event.preventDefault();
                    const form = event.currentTarget;
                    const text = String(new FormData(form).get('evidence') ?? '');
                    void action(record, { action: 'evidence', revision: record.revision, text }).then(() =>
                      form.reset(),
                    );
                  }}
                >
                  <label className="flex flex-col gap-1">
                    <Phrase>{'Add evidence'}</Phrase>
                    <textarea
                      name="evidence"
                      required
                      minLength={10}
                      maxLength={1000}
                      rows={3}
                      className="bg-obsidian-900 p-3"
                    />
                  </label>
                  <Button type="submit" className="btn btn-secondary min-h-11 self-start" disabled={busy}>
                    <Phrase>{'Add to case'}</Phrase>
                  </Button>
                </form>
              )}
              <ul className="mt-3 space-y-2">
                {record.history.map((item, index) => (
                  <li key={`${item.at}:${index}`} className="text-xs text-sand-400">
                    {item.action} <Phrase>{'by'}</Phrase> {item.actorName} <Phrase>{'at'}</Phrase>{' '}
                    <LocalTime value={item.at} />
                    {item.note ? ` — ${item.note}` : ''}
                  </li>
                ))}
              </ul>
            </details>
            <div className="mt-4 flex flex-wrap gap-2">
              {isMergeableCase(record) && (
                <label className="flex min-h-11 items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={picked.includes(record.id)}
                    disabled={!picked.includes(record.id) && picked.length >= MODERATION_MERGE_BATCH}
                    onChange={() => togglePick(record.id)}
                  />
                  <Phrase>{'Pick to merge'}</Phrase>
                </label>
              )}
              {isMergeableCase(record) &&
                pickedCases.some((item) => item.id !== record.id) &&
                !picked.includes(record.id) && (
                  <Button
                    type="button"
                    className="btn btn-secondary min-h-11"
                    disabled={busy}
                    onClick={() =>
                      void action(record, {
                        action: 'merge',
                        revision: record.revision,
                        sources: pickedCases.map((item) => ({ id: item.id, revision: item.revision })),
                      })
                    }
                  >
                    <Phrase>{'Merge picked reports into this case'}</Phrase> ({pickedCases.length})
                  </Button>
                )}
              {record.status === 'open' && (
                <Button
                  type="button"
                  className="btn btn-secondary min-h-11"
                  disabled={busy}
                  onClick={() => void action(record, { action: 'assign', revision: record.revision })}
                >
                  <Phrase>{'Assign to me'}</Phrase>
                </Button>
              )}
              {record.status === 'assigned' && (
                <Button
                  type="button"
                  className="btn btn-secondary min-h-11"
                  disabled={busy}
                  onClick={() => void action(record, { action: 'unassign', revision: record.revision })}
                >
                  <Phrase>{'Unassign'}</Phrase>
                </Button>
              )}
              {record.status === 'resolved' && (
                <Button
                  type="button"
                  className="btn btn-secondary min-h-11"
                  disabled={busy}
                  onClick={() => void action(record, { action: 'close', revision: record.revision })}
                >
                  <Phrase>{'Close case'}</Phrase>
                </Button>
              )}
            </div>
            {record.status === 'assigned' && (
              <DecisionForm
                templates={templates}
                busy={busy}
                onDecide={(body) => void action(record, { action: 'decide', revision: record.revision, ...body })}
              />
            )}
          </Card>
        ))}
      </div>
      {!visible.length && (
        <p className="text-sm text-sand-400">
          <Phrase>{'No cases match these filters.'}</Phrase>
        </p>
      )}
    </>
  );
}

/**
 * The decision form of an assigned case. Picking a template (#172) fills in the decision and the reason (rule, usual
 * action and message to the member); every word can still be changed before the decision is confirmed, and the case
 * keeps the final text. The template id goes along for the audit trail only.
 */
function DecisionForm({
  templates,
  busy,
  onDecide,
}: {
  templates: readonly CaseTemplate[];
  busy: boolean;
  onDecide: (body: { decision: string; reason: string; template?: string }) => void;
}) {
  const tr = usePhrase();
  const [decision, setDecision] = useState('confirmed');
  const [reason, setReason] = useState('');
  const [template, setTemplate] = useState('');
  function applyTemplate(id: string) {
    setTemplate(id);
    const chosen = templates.find((item) => item.id === id);
    if (!chosen) return;
    setDecision('confirmed');
    setReason(templateReason(chosen));
  }
  return (
    <form
      className="mt-4 space-y-2 border-t border-sand-200/10 pt-4"
      onSubmit={(event) => {
        event.preventDefault();
        onDecide({ decision, reason, ...(template ? { template } : {}) });
      }}
    >
      {templates.length > 0 && (
        <label className="block text-sm">
          <Phrase>{'Start from a template'}</Phrase>
          <select
            value={template}
            onChange={(event) => applyTemplate(event.target.value)}
            className="mt-1 block min-h-11 bg-obsidian-900 px-3"
          >
            <option value="">{tr('No template')}</option>
            {templates.map((item) => (
              <option key={item.id} value={item.id}>
                {item.title}
              </option>
            ))}
          </select>
        </label>
      )}
      <label className="block text-sm">
        <Phrase>{'Decision'}</Phrase>
        <select
          name="decision"
          value={decision}
          onChange={(event) => setDecision(event.target.value)}
          className="mt-1 min-h-11 bg-obsidian-900 px-3"
        >
          <option value="confirmed">{tr('Confirmed')}</option>
          <option value="dismissed">{tr('Dismissed')}</option>
        </select>
      </label>
      <label className="block text-sm">
        <Phrase>{'Reason'}</Phrase>
        <textarea
          name="reason"
          required
          minLength={10}
          maxLength={2000}
          rows={template ? 6 : 3}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          className="mt-1 w-full bg-obsidian-900 p-3"
        />
      </label>
      {template && (
        <p className="text-xs text-sand-400">
          <Phrase>{'Filled in from the template. Change anything before you confirm.'}</Phrase>
        </p>
      )}
      <Button type="submit" className="btn btn-primary min-h-11" disabled={busy}>
        <Phrase>{'Confirm decision'}</Phrase>
      </Button>
    </form>
  );
}
