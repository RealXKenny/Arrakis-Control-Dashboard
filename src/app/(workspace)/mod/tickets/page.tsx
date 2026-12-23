import type { Metadata } from 'next';
import { PageHeader } from '../../../../components/ui/page-header';
import { staffPageGateFor } from '../../../../features/staff/server/page-gate';
import { TicketDeskList } from '../../../../features/ticket-desk/components/desk-list';
import { DeskTicket } from '../../../../features/ticket-desk/components/desk-ticket';

export const metadata: Metadata = { title: 'Support tickets' };

/** The list, or with `?ticket=<id>` that ticket's conversation. */
export default async function TicketDeskPage({ searchParams }: { searchParams: Promise<{ ticket?: string }> }) {
  const gate = await staffPageGateFor('mod-tickets');
  if ('denied' in gate) return gate.denied;
  const { ticket } = await searchParams;
  const ticketId = typeof ticket === 'string' && /^\d{1,15}$/.test(ticket) ? Number(ticket) : null;
  return (
    <>
      <PageHeader
        eyebrow="Staff"
        title="Support tickets"
        description="Support tickets from Discord. Replies, claims and closing go through the bot."
      />
      {ticketId ? <DeskTicket key={ticketId} ticketId={ticketId} userId={gate.session.user.id} /> : <TicketDeskList />}
    </>
  );
}
