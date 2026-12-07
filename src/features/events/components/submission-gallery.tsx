'use client';
import { Phrase, usePhrase } from '../../../lib/i18n/context';

import Image from 'next/image';
import { useState, type FormEvent } from 'react';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { LocalTime } from '../../../components/ui/local-time';
import { eventSubmissionViewSchema, type EventSubmissionView } from '../submissions';

export function SubmissionGallery({
  eventId,
  initial,
  canReview,
  submissionOpen,
}: {
  eventId: string;
  initial: EventSubmissionView[];
  canReview: boolean;
  submissionOpen: boolean;
}) {
  const tr = usePhrase();
  const [records, setRecords] = useState(initial);
  const [editing, setEditing] = useState<EventSubmissionView | null>(null);
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [formVersion, setFormVersion] = useState(0);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  function update(record: EventSubmissionView) {
    setRecords((current) => [...current.filter((item) => item.id !== record.id), record]);
  }
  async function response(response: Response) {
    const raw: unknown = await response.json();
    if (!response.ok) {
      const error = (raw as { error?: unknown })?.error;
      throw new Error(typeof error === 'string' ? error : 'The submission action failed.');
    }
    const parsed = eventSubmissionViewSchema.safeParse((raw as { submission?: unknown })?.submission);
    if (!parsed.success) throw new Error('The server returned an invalid submission. Refresh before trying again.');
    update(parsed.data);
    return parsed.data;
  }
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setMessage('');
    try {
      const form = new FormData(event.currentTarget);
      const result = await fetch(`/api/v2/events/${encodeURIComponent(eventId)}/submissions`, {
        method: 'POST',
        body: form,
      });
      await response(result);
      setEditing(null);
      setTitle('');
      setNote('');
      setFormVersion((value) => value + 1);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'The submission could not be saved.');
    } finally {
      setBusy(false);
    }
  }
  async function action(record: EventSubmissionView, body: Record<string, unknown>) {
    if (busy) return;
    setBusy(true);
    setMessage('');
    try {
      const result = await fetch(
        `/api/v2/events/${encodeURIComponent(eventId)}/submissions/${encodeURIComponent(record.id)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        },
      );
      await response(result);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'The submission action failed.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      {message && (
        <p role="alert" className="mb-5 text-sm text-status-danger">
          {message}
        </p>
      )}
      {submissionOpen && (
        <Card
          as="section"
          className="panel mb-8 p-5"
          aria-label={editing ? tr('Edit evidence submission') : tr('New evidence submission')}
        >
          <h2 className="text-lg">
            {editing ? <Phrase>{'Edit your submission'}</Phrase> : <Phrase>{'Submit evidence'}</Phrase>}
          </h2>
          <p className="mt-2 text-sm text-sand-400">
            <Phrase>
              {
                'One entry per member. PNG, JPEG or WebP up to 700 KiB; the server validates and re-encodes a static image.'
              }
            </Phrase>
          </p>
          <form key={`${editing?.id ?? 'new'}:${formVersion}`} className="mt-4 grid gap-4" onSubmit={save}>
            {editing && <input type="hidden" name="id" value={editing.id} />}
            {editing?.revision && <input type="hidden" name="revision" value={editing.revision} />}
            <label className="text-sm">
              <Phrase>{'Submission title'}</Phrase>
              <input
                required
                minLength={3}
                maxLength={120}
                name="title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                className="mt-1 min-h-11 w-full rounded-xl border border-sand-200/20 bg-obsidian-900 px-3"
              />
            </label>
            <label className="text-sm">
              <Phrase>{'Evidence notes'}</Phrase>
              <textarea
                required
                minLength={10}
                maxLength={2000}
                name="note"
                rows={4}
                value={note}
                onChange={(event) => setNote(event.target.value)}
                className="mt-1 w-full rounded-xl border border-sand-200/20 bg-obsidian-900 p-3"
              />
            </label>
            <label className="text-sm">
              {editing ? <Phrase>{'Replacement image (optional)'}</Phrase> : <Phrase>{'Evidence image'}</Phrase>}
              <input
                required={!editing}
                name="image"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="mt-1 block w-full text-sm"
              />
            </label>
            <div className="flex flex-wrap gap-2">
              <Button type="submit" className="btn btn-primary min-h-11" disabled={busy}>
                {editing ? <Phrase>{'Save and resubmit for review'}</Phrase> : <Phrase>{'Submit for review'}</Phrase>}
              </Button>
              {editing && (
                <Button type="button" className="btn btn-secondary min-h-11" onClick={() => setEditing(null)}>
                  <Phrase>{'Stop editing'}</Phrase>
                </Button>
              )}
            </div>
          </form>
        </Card>
      )}
      {!submissionOpen && (
        <p className="mb-6 text-sm text-sand-400">
          <Phrase>{'New submissions and edits are closed.'}</Phrase>
        </p>
      )}
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {records.map((record) => (
          <Card key={record.id} className="panel overflow-hidden" aria-label={record.title}>
            <Image
              src={record.imageUrl}
              alt={`Evidence for ${record.title}`}
              width={640}
              height={360}
              unoptimized
              className="aspect-video w-full object-cover"
            />
            <div className="p-4 text-sm">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg">{record.title}</h2>
                <span className="rounded-xl border border-sand-200/20 px-2 py-1 text-xs">{record.status}</span>
              </div>
              <p className="mt-2 text-sand-400">
                <Phrase>{'By'}</Phrase> {record.authorName}
              </p>
              <p className="mt-3 whitespace-pre-wrap break-words">{record.note}</p>
              <p className="mt-3 text-xs text-sand-500">
                <Phrase>{'Updated'}</Phrase> <LocalTime value={record.updatedAt} />
              </p>
              {record.result && (
                <p className="mt-3 font-semibold text-spice-300">
                  <Phrase>{'Confirmed result:'}</Phrase> {record.result}.
                </p>
              )}
              {record.reviewNote && (
                <p className="mt-3 text-sand-400">
                  <Phrase>{'Reviewer note:'}</Phrase> {record.reviewNote}
                </p>
              )}
              <div className="mt-4 flex flex-wrap gap-2">
                {submissionOpen && record.canEdit && record.revision && (
                  <Button
                    type="button"
                    className="btn btn-secondary min-h-11"
                    onClick={() => {
                      setEditing(record);
                      setTitle(record.title);
                      setNote(record.note);
                    }}
                  >
                    <Phrase>{'Edit submission'}</Phrase>
                  </Button>
                )}
                {submissionOpen && record.canWithdraw && record.revision && (
                  <Button
                    type="button"
                    className="btn btn-secondary min-h-11"
                    disabled={busy}
                    onClick={() => void action(record, { action: 'withdraw', revision: record.revision })}
                  >
                    <Phrase>{'Withdraw'}</Phrase>
                  </Button>
                )}
              </div>
              {canReview && record.revision && (
                <div className="mt-5 space-y-4 border-t border-sand-200/10 pt-4">
                  <form
                    onSubmit={(event) => {
                      event.preventDefault();
                      const data = new FormData(event.currentTarget);
                      void action(record, {
                        action: 'review',
                        revision: record.revision,
                        status: data.get('status'),
                        note: data.get('note'),
                      });
                    }}
                  >
                    <label className="block text-xs">
                      <Phrase>{'Review decision'}</Phrase>
                      <select
                        name="status"
                        defaultValue="approved"
                        className="mt-1 min-h-11 w-full bg-obsidian-900 px-2"
                      >
                        <option value="approved">{tr('Approve')}</option>
                        <option value="rejected">{tr('Reject')}</option>
                      </select>
                    </label>
                    <label className="mt-2 block text-xs">
                      <Phrase>{'Reviewer note'}</Phrase>
                      <textarea name="note" maxLength={1000} className="mt-1 w-full bg-obsidian-900 p-2" />
                    </label>
                    <Button type="submit" className="btn btn-secondary mt-2 min-h-11" disabled={busy}>
                      <Phrase>{'Confirm review'}</Phrase>
                    </Button>
                  </form>
                  {record.status === 'approved' && (
                    <form
                      onSubmit={(event) => {
                        event.preventDefault();
                        const data = new FormData(event.currentTarget);
                        void action(record, {
                          action: 'judge',
                          revision: record.revision,
                          result: data.get('result'),
                        });
                      }}
                    >
                      <label className="block text-xs">
                        <Phrase>{'Confirmed judging result'}</Phrase>
                        <select
                          name="result"
                          defaultValue="finalist"
                          className="mt-1 min-h-11 w-full bg-obsidian-900 px-2"
                        >
                          <option value="winner">{tr('Winner')}</option>
                          <option value="finalist">{tr('Finalist')}</option>
                          <option value="not-selected">{tr('Not selected')}</option>
                        </select>
                      </label>
                      <Button type="submit" className="btn btn-secondary mt-2 min-h-11" disabled={busy}>
                        <Phrase>{'Confirm judging result'}</Phrase>
                      </Button>
                    </form>
                  )}
                </div>
              )}
            </div>
          </Card>
        ))}
      </div>
      {!records.length && (
        <p className="text-sm text-sand-400">
          <Phrase>{'No submissions are visible in this gallery.'}</Phrase>
        </p>
      )}
    </>
  );
}
