import '../../../lib/assert-server';
import { z } from 'zod';
import { getServerEnv } from '../../../config/env';
import { assertSameOrigin, json } from '../../../server/http';
import { readBoundedBody } from '../../../lib/http/bounded-body';
import { recordAudit } from '../../../lib/security/audit';
import { AppError } from '../../../lib/errors';
import { readMemberRoles } from '../../auth/server/discord-roles';
import { requireStaffPageApi } from '../../staff/server/access';
import { canWorkTicket, deskRequestSchema, ticketView, type DeskListView, type DeskTicketDetail } from '../model';
import { ticketConversation } from './conversation';
import { markDeskWatched, queueDeskJob, readDeskOutcome, readDeskSnapshot } from './store';

type Context = { params: Promise<{ ticketId: string }> };

/** Staff only, checked again against the ticket's own roles on every request. */
async function desk(request?: Request, budget = 60) {
  const access = await requireStaffPageApi('mod-tickets', request, budget);
  const roles = (await readMemberRoles(access.session)) ?? [];
  const snapshot = await readDeskSnapshot();
  await markDeskWatched();
  const tickets = snapshot.tickets.filter((ticket) => canWorkTicket(ticket, access.level, roles));
  return { ...access, connected: snapshot.connected, tickets };
}

async function one(ctx: Context, request?: Request, budget?: number) {
  const access = await desk(request, budget);
  const id = z.coerce
    .number()
    .int()
    .positive()
    .safeParse((await ctx.params).ticketId);
  const ticket = id.success ? access.tickets.find((item) => item.id === id.data) : undefined;
  // The same answer for a ticket that does not exist and one this member may not see.
  if (!ticket) throw new AppError('Ticket not found.', 404, 'TICKET_NOT_FOUND', true);
  return { ...access, ticket };
}

export async function getTicketDesk() {
  const access = await desk(undefined, 60);
  const data: DeskListView = { connected: access.connected, tickets: access.tickets.map(ticketView) };
  return json({ ok: true, data });
}

export async function getDeskTicket(request: Request, ctx: Context) {
  const access = await one(ctx, undefined, 90);
  const job = z.uuid().safeParse(new URL(request.url).searchParams.get('job'));
  const guild = getServerEnv().DISCORD_GUILD_ID;
  const data: DeskTicketDetail = {
    connected: access.connected,
    ticket: ticketView(access.ticket),
    ...(await ticketConversation(access.ticket)),
    outcome: job.success ? await readDeskOutcome(job.data) : null,
    channelUrl:
      guild && access.ticket.channelId ? `https://discord.com/channels/${guild}/${access.ticket.channelId}` : null,
  };
  return json({ ok: true, data });
}

export async function postDeskTicket(request: Request, ctx: Context) {
  assertSameOrigin(request);
  const access = await one(ctx, request, 30);
  const bytes = await readBoundedBody(request, 16_384);
  let raw: unknown = null;
  try {
    raw = bytes ? JSON.parse(new TextDecoder().decode(bytes)) : null;
  } catch {
    raw = null;
  }
  const input = deskRequestSchema.safeParse(raw);
  if (!input.success) throw new AppError('Check the message and try again.', 400, 'INVALID_TICKET_ACTION', true);
  if (!access.connected)
    throw new AppError('The bot is not connected to the ticket desk.', 503, 'TICKETS_BOT_OFFLINE', true);
  const jobId = await queueDeskJob({
    type: input.data.action,
    ticketId: access.ticket.id,
    actorId: access.session.user.id,
    text: input.data.action === 'reply' ? input.data.text : null,
  });
  // The message itself stays out of the audit log.
  await recordAudit({
    event: 'tickets.desk_action',
    outcome: 'success',
    actor: access.session.user.id,
    data: { ticketId: access.ticket.id, action: input.data.action },
  }).catch(() => undefined);
  return json({ ok: true, data: { jobId } }, 202);
}
