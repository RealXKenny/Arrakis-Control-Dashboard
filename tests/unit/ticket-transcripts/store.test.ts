import { beforeEach, describe, expect, it, vi } from 'vitest';
import { canReadTranscript, transcriptPath } from '../../../src/features/ticket-transcripts/model';

const env = { TICKET_TRANSCRIPT_RETENTION_DAYS: 30 };
vi.mock('../../../src/config/env', () => ({ getServerEnv: () => env }));
const redis = { get: vi.fn(), set: vi.fn(async () => 'OK') };
let available = true;
vi.mock('../../../src/lib/redis/client', () => ({ getRedisClient: () => (available ? redis : null) }));

const { readTicketTranscript, saveTicketTranscript, TranscriptStorageUnavailableError } =
  await import('../../../src/features/ticket-transcripts/server/store');

const input = {
  ticketId: 12,
  openerId: '100000000000000002',
  category: 'Technical Support',
  subject: 'Broken link',
  openedAt: '2026-12-08T19:00:00.000Z',
  closedAt: '2026-12-08T20:00:00.000Z',
  closedBy: null,
  claimedBy: null,
  messageCount: 2,
  transcript: 'Ticket #12\n',
};

describe('ticket transcripts (#78)', () => {
  beforeEach(() => {
    available = true;
    vi.clearAllMocks();
  });

  it('lets only the opener and staff read a transcript', () => {
    expect(canReadTranscript({ openerId: 'a' }, 'a', false)).toBe(true);
    expect(canReadTranscript({ openerId: 'a' }, 'b', false)).toBe(false);
    expect(canReadTranscript({ openerId: 'a' }, 'b', true)).toBe(true);
    expect(transcriptPath(12)).toBe('/tickets/12/transcript');
  });

  it('stores a transcript with the retention setting as its expiry', async () => {
    const now = Date.parse('2026-12-08T20:00:00.000Z');
    const stored = await saveTicketTranscript(input, now);
    expect(redis.set).toHaveBeenCalledWith('arrakis:{ticket-transcripts}:v1:12', stored, { ex: 30 * 86_400 });
    expect(stored.expiresAt).toBe('2027-01-07T20:00:00.000Z');
  });

  it('refuses to store without Redis and reads nothing', async () => {
    available = false;
    await expect(saveTicketTranscript(input)).rejects.toBeInstanceOf(TranscriptStorageUnavailableError);
    expect(await readTicketTranscript(12)).toBeNull();
  });

  it('reads back only well-formed records', async () => {
    redis.get.mockResolvedValueOnce({ ...input, storedAt: 'x', expiresAt: 'y' });
    expect(await readTicketTranscript(12)).toMatchObject({ ticketId: 12 });
    redis.get.mockResolvedValueOnce({ ticketId: 12 });
    expect(await readTicketTranscript(12)).toBeNull();
    redis.get.mockResolvedValueOnce(null);
    expect(await readTicketTranscript(12)).toBeNull();
  });
});
