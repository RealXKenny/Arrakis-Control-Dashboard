import { z } from 'zod';
import { atLeast, type StaffLevel } from '../staff/model';
import type { DeskMessage } from './messages';

/** The ticket desk: what the bot reports, what staff may ask for, and who may see which ticket. Browser-safe. */
const snowflake = z.string().regex(/^\d{15,25}$/);
const iso = z.iso.datetime({ offset: true });

export const deskTicketSchema = z
  .object({
    id: z.number().int().positive(),
    status: z.enum(['open', 'closed']),
    category: z.string().max(100),
    subject: z.string().max(200),
    description: z.string().max(1000),
    openerId: snowflake,
    openerName: z.string().max(100),
    claimedBy: snowflake.nullable(),
    claimedByName: z.string().max(100).nullable(),
    createdAt: iso,
    closedAt: iso.nullable(),
    channelId: snowflake.nullable(),
    character: z.string().max(100).nullable(),
    staffRoleIds: z.array(snowflake).max(20),
  })
  .strip();
export type DeskTicket = z.infer<typeof deskTicketSchema>;

export const DESK_ACTIONS = ['reply', 'claim', 'release', 'close', 'reopen'] as const;
export const DESK_REPLY_LIMIT = 1800;

export const deskRequestSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('reply'), text: z.string().trim().min(1).max(DESK_REPLY_LIMIT) }).strict(),
  z.object({ action: z.enum(['claim', 'release', 'close', 'reopen']) }).strict(),
]);

export type DeskJob = {
  id: string;
  type: (typeof DESK_ACTIONS)[number];
  ticketId: number;
  actorId: string;
  text: string | null;
};
export type DeskOutcome = { ok: boolean; message: string };

/** What the browser gets: a ticket without the role list it never needs. */
export type DeskTicketView = Omit<DeskTicket, 'staffRoleIds' | 'channelId'>;
export type DeskListView = { connected: boolean; tickets: DeskTicketView[] };
export type DeskTicketDetail = {
  connected: boolean;
  ticket: DeskTicketView;
  messages: DeskMessage[];
  /** Why the conversation could not be shown, if it could not. */
  notice: 'unavailable' | 'unconfigured' | null;
  outcome: DeskOutcome | null;
  channelUrl: string | null;
};

/**
 * Administrators see every ticket. Anyone else needs one of the roles that can see that ticket's Discord channel,
 * so the dashboard never shows more than Discord would.
 */
export function canWorkTicket(ticket: Pick<DeskTicket, 'staffRoleIds'>, level: StaffLevel, roles: readonly string[]) {
  return atLeast(level, 'admin') || ticket.staffRoleIds.some((role) => roles.includes(role));
}

export function ticketView(ticket: DeskTicket): DeskTicketView {
  const { staffRoleIds: _roles, channelId: _channel, ...view } = ticket;
  return view;
}
