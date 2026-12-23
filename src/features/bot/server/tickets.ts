import '../../../lib/assert-server';
import { z } from 'zod';
import { NextResponse } from '../../../server/pages-api';
import { deskTicketSchema } from '../../ticket-desk/model';
import { isDeskWatched, saveDeskOutcome, saveDeskSnapshot, takeDeskJobs } from '../../ticket-desk/server/store';
import { refuseBotRequest } from './auth';

export const ticketDeskReportSchema = z
  .object({
    tickets: z.array(deskTicketSchema).max(100),
    results: z.array(z.object({ id: z.uuid(), ok: z.boolean(), message: z.string().max(300) }).strict()).max(50),
  })
  .strict();

/**
 * The bot's ticket desk check (`POST /api/v1/bot/tickets`): it reports the ticket list and the jobs it finished, and
 * gets back the jobs staff asked for. Every few seconds while someone has the desk open, less often otherwise.
 */
export async function POST(req) {
  const refused = await refuseBotRequest(req, { key: 'bot:v1:tickets', limit: 90 });
  if (refused) return refused;
  const input = ticketDeskReportSchema.safeParse(req.body);
  if (!input.success) return NextResponse.json({ error: 'Invalid ticket desk report.' }, { status: 400 });
  try {
    for (const result of input.data.results)
      await saveDeskOutcome(result.id, { ok: result.ok, message: result.message });
    await saveDeskSnapshot(input.data.tickets);
    const [actions, watching] = await Promise.all([takeDeskJobs(), isDeskWatched()]);
    return NextResponse.json({ ok: true, apiVersion: '1', actions, watching });
  } catch {
    return NextResponse.json(
      { error: 'Ticket desk storage is unavailable.', code: 'TICKETS_UNAVAILABLE' },
      { status: 503 },
    );
  }
}
