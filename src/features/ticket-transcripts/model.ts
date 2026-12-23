/**
 * Closed Discord ticket transcripts kept on the dashboard (#78). Browser-safe: types and limits only.
 *
 * The bot sends one transcript per ticket when it closes (`POST /api/v1/bot/ticket-transcripts`); its archive post
 * links to `/tickets/<id>/transcript` instead of attaching the text. Only the member who opened the ticket and
 * moderators (or higher) can open it, and it expires after `TICKET_TRANSCRIPT_RETENTION_DAYS`.
 */

import type { DeskMessage } from '../ticket-desk/messages';

/** Largest transcript text accepted, in UTF-8 bytes; the bot builds at most 7,000,000. */
export const MAX_TRANSCRIPT_BYTES = 7_000_000;

export type TicketTranscript = {
  ticketId: number;
  openerId: string;
  category: string;
  subject: string;
  openedAt: string;
  closedAt: string;
  closedBy: string | null;
  claimedBy: string | null;
  messageCount: number;
  /** The plain-text transcript exactly as the bot wrote it. */
  transcript: string;
  /** The conversation message by message, sent by bot 3.0.2 and later. */
  messages?: DeskMessage[];
  /** When the dashboard received it, and when it will be removed. */
  storedAt: string;
  expiresAt: string;
};

/** The dashboard page for a ticket's transcript. */
export function transcriptPath(ticketId: number): string {
  return `/tickets/${ticketId}/transcript`;
}

/** Who may read a transcript: the member who opened the ticket, or staff (moderator and up). */
export function canReadTranscript(
  record: Pick<TicketTranscript, 'openerId'>,
  userId: string,
  isStaff: boolean,
): boolean {
  return isStaff || record.openerId === userId;
}
