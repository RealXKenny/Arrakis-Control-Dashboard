import '../../../lib/assert-server';
import { z } from 'zod';
import { getServerEnv } from '../../../config/env';
import { NextResponse } from '../../../server/pages-api';
import { saveCommunityPoll } from '../../events/server/community-polls-store';
import { refuseBotRequest } from './auth';

/**
 * `POST /api/v1/bot/polls` (bot #104): the bot sends a snapshot of one community poll whenever its tally changes
 * (batched, at most every 30 seconds per poll) and when it closes. The dashboard keeps the newest snapshots and shows
 * them on the Community events page; votes themselves stay in the bot. Only the community server's polls are kept.
 * Answers `{ saved: true }`, or `{ saved: false }` for another server's poll or a late open snapshot of a closed poll.
 */
const time = z.string().datetime({ offset: true });
const pollSchema = z
  .object({
    id: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
    question: z.string().trim().min(1).max(300),
    options: z
      .array(
        z
          .object({
            label: z.string().trim().min(1).max(80),
            votes: z.number().int().min(0).max(10_000_000),
          })
          .strict(),
      )
      .min(2)
      .max(10),
    role: z.string().trim().min(1).max(100).nullable(),
    status: z.enum(['open', 'closed']),
    createdAt: time,
    endsAt: time,
    closedAt: time.nullable(),
    // The poll's own Discord message; nothing else is linked from the page.
    url: z.string().regex(/^https:\/\/discord\.com\/channels\/\d{15,25}\/\d{15,25}\/\d{15,25}$/),
  })
  .strict()
  .refine((poll) => (poll.status === 'closed') === (poll.closedAt !== null), 'closedAt goes with closed only');
const requestSchema = z.object({ guildId: z.string().regex(/^\d{15,25}$/), poll: pollSchema }).strict();

function answer(body: Record<string, unknown>, status = 200) {
  return NextResponse.json({ ok: status === 200, apiVersion: '1', ...body }, { status });
}

export async function POST(req) {
  const refused = await refuseBotRequest(req, { key: 'bot:v1:polls', limit: 120 });
  if (refused) return refused;
  const input = requestSchema.safeParse(req.body);
  if (!input.success) return answer({ error: 'Invalid poll.' }, 400);
  if (input.data.guildId !== getServerEnv().DISCORD_GUILD_ID) return answer({ saved: false });
  try {
    const { poll } = input.data;
    return answer({
      saved: await saveCommunityPoll({ ...poll, role: poll.role ?? null, closedAt: poll.closedAt ?? null }),
    });
  } catch {
    // The bot keeps the poll and sends it again with its next change or when it closes.
    return answer({ error: 'Poll storage is unavailable.' }, 503);
  }
}
