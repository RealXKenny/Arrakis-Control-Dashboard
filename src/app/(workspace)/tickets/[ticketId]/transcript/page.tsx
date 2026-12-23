import { easternStamp } from '../../../../../lib/time/eastern';
import { Phrase } from '../../../../../lib/i18n/context';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { MessageList } from '../../../../../features/ticket-desk/components/message-list';
import { parseTextTranscript } from '../../../../../features/ticket-desk/messages';
import { PageHeader, Notice } from '../../../../../components/ui/page-header';
import { requireSession } from '../../../../../features/auth/server/session';
import { isModerator } from '../../../../../features/moderation/server/authorization';
import { recordAudit } from '../../../../../lib/security/audit';
import { canReadTranscript, type TicketTranscript } from '../../../../../features/ticket-transcripts/model';
import { readTicketTranscript } from '../../../../../features/ticket-transcripts/server/store';

export const metadata: Metadata = { title: 'Ticket transcript' };

/** Ticket ids are the bot's PostgreSQL ids: positive whole numbers only. */
function parseTicketId(value: string): number | null {
  if (!/^\d{1,15}$/.test(value)) return null;
  const id = Number(value);
  return id > 0 ? id : null;
}

/**
 * A closed Discord ticket's transcript (#78). Only the member who opened the ticket and moderators (or higher) can
 * read it; anyone else, and every ticket that never arrived or has passed `TICKET_TRANSCRIPT_RETENTION_DAYS`, gets
 * the same not-found page, so the page never tells whether a ticket exists. Staff reading someone else's ticket is
 * audited.
 */
export default async function TicketTranscriptPage({ params }: { params: Promise<{ ticketId: string }> }) {
  const session = await requireSession();
  const ticketId = parseTicketId((await params).ticketId);
  if (!ticketId) notFound();
  let record: TicketTranscript | null;
  try {
    record = await readTicketTranscript(ticketId);
  } catch {
    return (
      <>
        <PageHeader eyebrow="Support" title={`Ticket #${ticketId} transcript`} />
        <Notice title="Transcripts are temporarily unavailable" tone="warn">
          <Phrase>{'The transcript could not be loaded. Try again in a moment.'}</Phrase>
        </Notice>
      </>
    );
  }
  if (!record) notFound();
  const own = record.openerId === session.user.id;
  const staff = own ? false : await isModerator(session);
  if (!canReadTranscript(record, session.user.id, staff)) notFound();
  if (!own) {
    await recordAudit({
      event: 'tickets.transcript_view',
      outcome: 'success',
      actor: session.user.id,
      data: { ticketId: record.ticketId, target: record.openerId },
    }).catch(() => undefined);
  }
  const messages =
    record.messages ??
    parseTextTranscript(record.transcript, {
      openerId: record.openerId,
      staffIds: [record.claimedBy, record.closedBy],
    });
  return (
    <>
      <PageHeader eyebrow="Support" title={`Ticket #${record.ticketId} transcript`}>
        <p className="max-w-md text-sm text-sand-400">
          {record.category} · {record.subject}
        </p>
      </PageHeader>
      <dl className="mb-4 grid gap-2 text-sm text-sand-300 sm:grid-cols-3">
        <div>
          <dt className="text-sand-500">
            <Phrase>{'Messages'}</Phrase>
          </dt>
          <dd>{record.messageCount}</dd>
        </div>
        <div>
          <dt className="text-sand-500">
            <Phrase>{'Closed'}</Phrase>
          </dt>
          <dd>{easternStamp(Date.parse(record.closedAt))}</dd>
        </div>
        <div>
          <dt className="text-sand-500">
            <Phrase>{'Removed after'}</Phrase>
          </dt>
          <dd>{record.expiresAt.slice(0, 10)}</dd>
        </div>
      </dl>
      {messages.length > 0 && (
        <div className="max-h-[70vh] overflow-auto rounded-lg border border-sand-800 bg-sand-950/60 p-2 sm:p-4">
          <MessageList messages={messages} />
        </div>
      )}
      <details className="mt-3" open={messages.length === 0}>
        <summary className="cursor-pointer text-sm text-sand-400">
          <Phrase>{'Plain text transcript'}</Phrase>
        </summary>
        <pre className="mt-2 max-h-[70vh] overflow-auto whitespace-pre-wrap break-words rounded-lg border border-sand-800 bg-sand-950/60 p-4 text-xs text-sand-200">
          {record.transcript}
        </pre>
      </details>
    </>
  );
}
