'use client';
import { Phrase, usePhrase } from '../../../lib/i18n/context';

import { useState, type FormEvent } from 'react';
import { z } from 'zod';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { LocalTime } from '../../../components/ui/local-time';
import { StatusBadge } from '../../../components/ui/status-badge';
import {
  helpCategories,
  helpRequestViewSchema,
  helpVolunteerViewSchema,
  type HelpRequestView,
  type HelpVolunteerView,
} from '../model';

const messageSchema = z
  .object({
    id: z.uuid(),
    authorName: z.string().min(1).max(100),
    body: z.string().min(1).max(1000),
    sentAt: z.iso.datetime(),
    isOwn: z.boolean(),
  })
  .strict();
type Message = z.infer<typeof messageSchema>;

/** `getting-started` reads as "Getting started" in lists, menus and badges. */
function words(value: string): string {
  const text = value.replaceAll('-', ' ');
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Request states use the shared badge colours: waiting is amber, active and done are green, cancelled is red. */
const STATUS_TONE: Record<string, 'success' | 'warning' | 'danger' | 'neutral'> = {
  open: 'warning',
  assigned: 'success',
  'in-progress': 'success',
  resolved: 'success',
  closed: 'neutral',
  cancelled: 'danger',
};

export function AssistanceBoard({
  initialRequests,
  initialVolunteer,
}: {
  initialRequests: HelpRequestView[];
  initialVolunteer: HelpVolunteerView;
}) {
  const tr = usePhrase();
  const [requests, setRequests] = useState(initialRequests);
  const [volunteer, setVolunteer] = useState(initialVolunteer);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [chatId, setChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [chatText, setChatText] = useState('');
  function update(record: HelpRequestView) {
    setRequests((current) => [record, ...current.filter((item) => item.id !== record.id)]);
  }
  async function call(url: string, body: unknown) {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const raw: unknown = await response.json();
    if (!response.ok) {
      const error = (raw as { error?: unknown })?.error;
      throw new Error(typeof error === 'string' ? error : 'The assistance action failed.');
    }
    return raw as { request?: unknown; volunteer?: unknown; message?: unknown };
  }
  async function action(record: HelpRequestView, body: Record<string, unknown>) {
    setBusy(true);
    setMessage('');
    try {
      const raw = await call(`/api/v2/assistance/${record.id}`, body);
      const next = helpRequestViewSchema.parse(raw.request);
      update(next);
      if (raw.volunteer) setVolunteer(helpVolunteerViewSchema.parse(raw.volunteer));
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'The assistance action failed.');
    } finally {
      setBusy(false);
    }
  }
  async function saveAvailability(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setMessage('');
    const data = new FormData(event.currentTarget);
    try {
      const raw = await call('/api/v2/assistance/volunteer', {
        available: data.get('available') === 'on',
        categories: helpCategories.filter((category) => data.get(`category-${category}`) === 'on'),
        note: data.get('note'),
        revision: volunteer.revision,
      });
      setVolunteer(helpVolunteerViewSchema.parse(raw.volunteer));
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Availability could not be saved.');
    } finally {
      setBusy(false);
    }
  }
  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setMessage('');
    // React clears currentTarget once the handler awaits, so keep the form to reset it after publishing.
    const form = event.currentTarget;
    const data = new FormData(form);
    try {
      const raw = await call('/api/v2/assistance', {
        title: data.get('title'),
        category: data.get('category'),
        details: data.get('details'),
      });
      update(helpRequestViewSchema.parse(raw.request));
      form.reset();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'The help request could not be created.');
    } finally {
      setBusy(false);
    }
  }
  async function loadMessages(record: HelpRequestView, markRead: boolean) {
    const response = await fetch(`/api/v2/assistance/${record.id}/messages`, { cache: 'no-store' });
    const raw: unknown = await response.json();
    if (!response.ok) throw new Error('Private assistance messages are unavailable.');
    setMessages(z.array(messageSchema).parse((raw as { messages?: unknown }).messages));
    if (markRead) await action(record, { action: 'read', revision: record.revision });
  }
  async function openChat(record: HelpRequestView) {
    if (busy) return;
    setBusy(true);
    setMessage('');
    setChatId(record.id);
    try {
      await loadMessages(record, true);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Private chat could not be opened.');
    } finally {
      setBusy(false);
    }
  }
  async function sendMessage(event: FormEvent<HTMLFormElement>, record: HelpRequestView) {
    event.preventDefault();
    if (busy || !chatText.trim()) return;
    setBusy(true);
    setMessage('');
    try {
      const raw = await call(`/api/v2/assistance/${record.id}/messages`, { body: chatText });
      setMessages((current) => [...current, messageSchema.parse(raw.message)]);
      setChatText('');
      await action(record, { action: 'read', revision: record.revision });
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'The message could not be sent.');
    } finally {
      setBusy(false);
    }
  }
  const chat = requests.find((record) => record.id === chatId) ?? null;
  return (
    <>
      {message && (
        <p role="alert" className="mb-5 text-sm text-status-danger">
          {message}
        </p>
      )}
      <div className="grid gap-6 xl:grid-cols-2">
        <Card as="section" className="panel flex flex-col p-5" aria-label={tr('Volunteer availability')}>
          <h2 className="text-lg">
            <Phrase>{'Volunteer availability'}</Phrase>
          </h2>
          <p className="mt-2 text-sm text-sand-400">
            <Phrase>{'One active assignment per volunteer. Availability never grants game access.'}</Phrase>
          </p>
          <form className="mt-4 flex flex-1 flex-col gap-3" onSubmit={saveAvailability}>
            <label className="flex items-center gap-2 text-sm">
              <input name="available" type="checkbox" defaultChecked={volunteer.available} />{' '}
              <Phrase>{'Available to help'}</Phrase>
            </label>
            <fieldset>
              <legend className="text-sm">
                <Phrase>{'Help categories'}</Phrase>
              </legend>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {helpCategories.map((category) => (
                  <label key={category} className="flex items-center gap-2 text-sm">
                    <input
                      name={`category-${category}`}
                      type="checkbox"
                      defaultChecked={volunteer.categories.includes(category)}
                    />
                    {words(category)}
                  </label>
                ))}
              </div>
            </fieldset>
            <label className="flex flex-1 flex-col text-sm">
              <Phrase>{'Availability note'}</Phrase>
              <textarea
                name="note"
                maxLength={500}
                defaultValue={volunteer.note}
                className="mt-1 min-h-24 w-full flex-1 bg-obsidian-900 p-3"
              />
            </label>
            <Button type="submit" className="btn btn-secondary min-h-11 self-start" disabled={busy}>
              <Phrase>{'Save availability'}</Phrase>
            </Button>
          </form>
        </Card>
        <Card as="section" className="panel flex flex-col p-5" aria-label={tr('New help request')}>
          <h2 className="text-lg">
            <Phrase>{'Request help'}</Phrase>
          </h2>
          <p className="mt-2 text-sm text-sand-400">
            <Phrase>{'Keep at most three active requests. Do not include credentials or private locations.'}</Phrase>
          </p>
          <form className="mt-4 flex flex-1 flex-col gap-3" onSubmit={create}>
            <label className="block text-sm">
              <Phrase>{'Title'}</Phrase>
              <input
                name="title"
                required
                minLength={3}
                maxLength={120}
                className="mt-1 min-h-11 w-full bg-obsidian-900 px-3"
              />
            </label>
            <label className="block text-sm">
              <Phrase>{'Category'}</Phrase>
              <select name="category" className="mt-1 min-h-11 w-full bg-obsidian-900 px-3">
                {helpCategories.map((category) => (
                  <option key={category} value={category}>
                    {words(category)}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-1 flex-col text-sm">
              <Phrase>{'What do you need help with?'}</Phrase>
              <textarea
                name="details"
                required
                minLength={10}
                maxLength={2000}
                rows={4}
                className="mt-1 w-full flex-1 bg-obsidian-900 p-3"
              />
            </label>
            <Button type="submit" className="btn btn-primary min-h-11 self-start" disabled={busy}>
              <Phrase>{'Publish help request'}</Phrase>
            </Button>
          </form>
        </Card>
      </div>
      <section aria-label={tr('Help requests')} className="mt-8">
        <h2 className="text-xl">
          <Phrase>{'Help requests'}</Phrase>
        </h2>
        {/* Cards share the row: one request spans the full width instead of leaving half the page empty. */}
        <div className="mt-4 grid grid-cols-[repeat(auto-fit,minmax(min(100%,26rem),1fr))] gap-5">
          {requests.map((record) => (
            <Card key={record.id} className="panel flex flex-col p-5" aria-label={record.title}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="break-words text-lg">{record.title}</h3>
                  <p className="mt-1 inline-block rounded-full bg-spice-500/10 px-2.5 py-0.5 text-xs font-semibold text-spice-300">
                    {words(record.category)}
                  </p>
                </div>
                <StatusBadge tone={STATUS_TONE[record.status] ?? 'neutral'}>{words(record.status)}</StatusBadge>
              </div>
              <p className="mt-4 flex-1 whitespace-pre-wrap break-words rounded-[9px] bg-obsidian-900/60 p-3 text-sm text-sand-100">
                {record.details}
              </p>
              <p className="mt-3 text-xs text-sand-400">
                <Phrase>{'Requested by'}</Phrase> {record.requesterName}
                <Phrase>{'; updated'}</Phrase> <LocalTime value={record.updatedAt} />.
              </p>
              {record.volunteerName && (
                <p className="mt-2 text-sm">
                  <Phrase>{'Volunteer:'}</Phrase> {record.volunteerName}
                </p>
              )}
              {record.abuseReported && (
                <p className="mt-2 text-xs text-sand-500">
                  <Phrase>{'An abuse report has been recorded.'}</Phrase>
                </p>
              )}
              <div className="mt-4 flex flex-wrap gap-2">
                {record.status === 'open' &&
                  !record.isRequester &&
                  volunteer.available &&
                  !volunteer.activeRequestId &&
                  volunteer.categories.includes(record.category) && (
                    <Button
                      type="button"
                      className="btn btn-primary min-h-11"
                      disabled={busy}
                      onClick={() => void action(record, { action: 'claim', revision: record.revision })}
                    >
                      <Phrase>{'Claim request'}</Phrase>
                    </Button>
                  )}
                {record.status === 'assigned' && (record.isRequester || record.isVolunteer) && (
                  <Button
                    type="button"
                    className="btn btn-secondary min-h-11"
                    disabled={busy}
                    onClick={() => void action(record, { action: 'start', revision: record.revision })}
                  >
                    <Phrase>{'Start helping'}</Phrase>
                  </Button>
                )}
                {['assigned', 'in-progress'].includes(record.status) && (record.isRequester || record.isVolunteer) && (
                  <Button
                    type="button"
                    className="btn btn-secondary min-h-11"
                    disabled={busy}
                    onClick={() => void action(record, { action: 'resolve', revision: record.revision })}
                  >
                    <Phrase>{'Mark resolved'}</Phrase>
                  </Button>
                )}
                {['assigned', 'in-progress'].includes(record.status) && record.isVolunteer && (
                  <Button
                    type="button"
                    className="btn btn-secondary min-h-11"
                    disabled={busy}
                    onClick={() => void action(record, { action: 'unassign', revision: record.revision })}
                  >
                    <Phrase>{'Leave assignment'}</Phrase>
                  </Button>
                )}
                {['open', 'assigned', 'in-progress'].includes(record.status) && record.isRequester && (
                  <Button
                    type="button"
                    className="btn btn-secondary min-h-11"
                    disabled={busy}
                    onClick={() => void action(record, { action: 'cancel', revision: record.revision })}
                  >
                    <Phrase>{'Cancel request'}</Phrase>
                  </Button>
                )}
                {record.status === 'resolved' && record.isRequester && (
                  <Button
                    type="button"
                    className="btn btn-secondary min-h-11"
                    disabled={busy}
                    onClick={() => void action(record, { action: 'close', revision: record.revision })}
                  >
                    <Phrase>{'Close request'}</Phrase>
                  </Button>
                )}
                {record.volunteerName && (record.isRequester || record.isVolunteer) && (
                  <Button
                    type="button"
                    className="btn btn-secondary min-h-11"
                    disabled={busy}
                    onClick={() => void openChat(record)}
                  >
                    <Phrase>{'Private chat'}</Phrase>
                  </Button>
                )}
              </div>
              {!record.abuseReported && (
                <details className="mt-4 text-sm">
                  <summary>
                    <Phrase>{'Report abuse'}</Phrase>
                  </summary>
                  <form
                    className="mt-2"
                    onSubmit={(event) => {
                      event.preventDefault();
                      const data = new FormData(event.currentTarget);
                      void action(record, { action: 'report', revision: record.revision, reason: data.get('reason') });
                    }}
                  >
                    <label>
                      <Phrase>{'Reason'}</Phrase>
                      <textarea
                        name="reason"
                        required
                        minLength={10}
                        maxLength={1000}
                        className="mt-1 w-full bg-obsidian-900 p-2"
                      />
                    </label>
                    <Button type="submit" className="btn btn-secondary mt-2 min-h-11" disabled={busy}>
                      <Phrase>{'Submit abuse report'}</Phrase>
                    </Button>
                  </form>
                </details>
              )}
            </Card>
          ))}
        </div>
        {!requests.length && (
          <p className="mt-4 text-sm text-sand-400">
            <Phrase>{'No help requests are visible.'}</Phrase>
          </p>
        )}
      </section>
      {chat && (
        <Card as="section" className="panel mt-8 p-5" aria-label={`Private chat for ${chat.title}`}>
          <h2 className="text-lg">
            <Phrase>{'Private assistance chat'}</Phrase>
          </h2>
          <p className="mt-2 text-sm text-sand-400">
            <Phrase>{'Only the requester and assigned volunteer can read these messages.'}</Phrase>
          </p>
          <ul className="mt-4 space-y-3">
            {messages.map((item) => (
              <li key={item.id} className="text-sm">
                <strong>{item.authorName}</strong> <LocalTime value={item.sentAt} />
                <p className="whitespace-pre-wrap break-words">{item.body}</p>
              </li>
            ))}
          </ul>
          {!messages.length && (
            <p className="mt-3 text-sm text-sand-400">
              <Phrase>{'No messages yet.'}</Phrase>
            </p>
          )}
          {['assigned', 'in-progress'].includes(chat.status) && (
            <form className="mt-4" onSubmit={(event) => void sendMessage(event, chat)}>
              <label className="text-sm">
                <Phrase>{'Message'}</Phrase>
                <textarea
                  value={chatText}
                  onChange={(event) => setChatText(event.target.value)}
                  maxLength={1000}
                  required
                  className="mt-1 w-full bg-obsidian-900 p-3"
                />
              </label>
              <Button type="submit" className="btn btn-primary mt-2 min-h-11" disabled={busy}>
                <Phrase>{'Send private message'}</Phrase>
              </Button>
            </form>
          )}
        </Card>
      )}
    </>
  );
}
