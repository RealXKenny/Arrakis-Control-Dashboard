import '../../../lib/assert-server';
import { getServerEnv } from '../../../config/env';
import { getRedisClient } from '../../../lib/redis/client';
import { ticketTranscriptKeys } from '../../../lib/redis/keys';
import type { TicketTranscript } from '../model';

/** Thrown when there is no Redis to keep transcripts in; the bot then attaches the file as before. */
export class TranscriptStorageUnavailableError extends Error {
  constructor() {
    super('Ticket transcript storage needs Redis.');
  }
}

/** Retention in seconds, from `TICKET_TRANSCRIPT_RETENTION_DAYS` (default 365 days). */
export function transcriptRetentionSeconds(): number {
  return (getServerEnv().TICKET_TRANSCRIPT_RETENTION_DAYS ?? 365) * 86_400;
}

/**
 * Stores (or replaces) a ticket's transcript with the retention as its Redis expiry. A repeat from the bot after a
 * lost answer overwrites the same key, so it is harmless; the expiry restarts from the latest save.
 */
export async function saveTicketTranscript(
  input: Omit<TicketTranscript, 'storedAt' | 'expiresAt'>,
  now = Date.now(),
): Promise<TicketTranscript> {
  const redis = getRedisClient();
  if (!redis) throw new TranscriptStorageUnavailableError();
  const ttl = transcriptRetentionSeconds();
  const record: TicketTranscript = {
    ...input,
    storedAt: new Date(now).toISOString(),
    expiresAt: new Date(now + ttl * 1000).toISOString(),
  };
  await redis.set(ticketTranscriptKeys.transcript(input.ticketId), record, { ex: ttl });
  return record;
}

/** The stored transcript, or null when it never arrived, has expired or is unreadable. */
export async function readTicketTranscript(ticketId: number): Promise<TicketTranscript | null> {
  const redis = getRedisClient();
  if (!redis) return null;
  const record = await redis.get<TicketTranscript>(ticketTranscriptKeys.transcript(ticketId));
  return record &&
    typeof record === 'object' &&
    typeof record.transcript === 'string' &&
    typeof record.openerId === 'string'
    ? record
    : null;
}
