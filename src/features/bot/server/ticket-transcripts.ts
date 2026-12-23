import '../../../lib/assert-server';
import { z } from 'zod';
import { getServerEnv } from '../../../config/env';
import { NextResponse } from '../../../server/pages-api';
import { MAX_TRANSCRIPT_BYTES, transcriptPath } from '../../ticket-transcripts/model';
import { saveTicketTranscript, TranscriptStorageUnavailableError } from '../../ticket-transcripts/server/store';
import { discordFileUrl, fromDashboard } from '../../ticket-desk/messages';
import { refuseBotRequest } from './auth';

const snowflake = z.string().regex(/^\d{15,25}$/);
const iso = z.iso.datetime({ offset: true });

const file = z.string().refine((value) => discordFileUrl(value) !== null);
const deskMessage = z
  .object({
    id: snowflake,
    authorId: snowflake,
    name: z.string().max(100),
    avatarUrl: file.nullable(),
    bot: z.boolean(),
    staff: z.boolean(),
    at: iso,
    content: z.string().max(4000),
    embeds: z.array(z.object({ title: z.string().max(256).nullable(), text: z.string().max(4000) }).strip()).max(10),
    attachments: z.array(z.object({ name: z.string().max(200), url: file, image: z.boolean() }).strip()).max(10),
  })
  .strip();

export const ticketTranscriptSchema = z
  .object({
    ticketId: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
    openerId: snowflake,
    category: z.string().trim().min(1).max(100),
    subject: z.string().trim().min(1).max(200),
    openedAt: iso,
    closedAt: iso,
    closedBy: snowflake.nullable(),
    claimedBy: snowflake.nullable(),
    messageCount: z.number().int().min(0).max(100_000),
    transcript: z
      .string()
      .min(1)
      .refine((text) => Buffer.byteLength(text, 'utf8') <= MAX_TRANSCRIPT_BYTES, 'Transcript is too large.'),
    messages: z.array(deskMessage).max(500).optional(),
  })
  .strip();

/**
 * A closed Discord ticket's transcript (#78, `POST /api/v1/bot/ticket-transcripts`). The bot sends it when a ticket
 * closes and links its archive post to the returned `url` instead of attaching the text. Stored in Redis for
 * `TICKET_TRANSCRIPT_RETENTION_DAYS`; only the ticket's opener and moderators can open the page. Without Redis the
 * route answers 503 and the bot attaches the file as before.
 */
export async function POST(req) {
  const refused = await refuseBotRequest(req, { key: 'bot:v1:ticket-transcripts', limit: 30 });
  if (refused) return refused;
  const input = ticketTranscriptSchema.safeParse(req.body);
  if (!input.success) return NextResponse.json({ error: 'Invalid ticket transcript.' }, { status: 400 });
  try {
    const stored = await saveTicketTranscript({
      ...input.data,
      closedBy: input.data.closedBy ?? null,
      claimedBy: input.data.claimedBy ?? null,
      messages: input.data.messages?.map(fromDashboard),
    });
    const appUrl = getServerEnv().APP_URL;
    const path = transcriptPath(stored.ticketId);
    return NextResponse.json({
      ok: true,
      apiVersion: '1',
      url: appUrl ? new URL(path, appUrl).toString() : path,
      expiresAt: stored.expiresAt,
    });
  } catch (error) {
    const message =
      error instanceof TranscriptStorageUnavailableError ? error.message : 'Ticket transcript storage is unavailable.';
    return NextResponse.json({ error: message, code: 'TRANSCRIPTS_UNAVAILABLE' }, { status: 503 });
  }
}
