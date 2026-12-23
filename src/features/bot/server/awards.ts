import '../../../lib/assert-server';
import { z } from 'zod';
import { AppError } from '../../../lib/errors';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import { NextResponse } from '../../../server/pages-api';
import { boardView, type CommunityBoard } from '../../community/model';
import { changeBoard, readBoard } from '../../community/server/store';
import { refuseBotRequest } from './auth';

const requestSchema = z
  .object({
    userId: z.string().regex(/^\d{15,25}$/),
    username: z.string().min(1).max(100),
    input: z.union([
      z.object({ action: z.literal('list') }).strict(),
      z
        .object({
          action: z.literal('vote'),
          id: z.string().regex(/^[a-f0-9]{8}$/),
          name: z.string().trim().min(1).max(60),
        })
        .strict(),
    ]),
  })
  .strict();

/** Awards with the member's own vote; results only once voting closed. */
const botAwards = (board: CommunityBoard, userId: string) => boardView(board, userId, false).awards;

/** Awards voting for the bot's `/award` (`POST /api/v1/bot/awards`). The bot never acts as an administrator. */
export async function POST(req) {
  const refused = await refuseBotRequest(req, { key: 'bot:v1:awards', limit: 60 });
  if (refused) return refused;
  const body = requestSchema.safeParse(req.body);
  if (!body.success) return NextResponse.json({ error: 'Invalid award request.' }, { status: 400 });
  const { userId, username, input } = body.data;
  const answer = (value: Record<string, unknown>, status = 200) =>
    NextResponse.json({ ok: status === 200, apiVersion: '1', ...value }, { status });
  const limit = await checkRateLimit(`bot:v1:awards:${userId}`, { limit: 10, windowMs: 60_000 });
  if (!limit.allowed) return answer({ status: 'limited' }, 429);
  if (input.action === 'list') return answer({ status: 'ok', awards: botAwards(await readBoard(), userId) });
  try {
    const board = await changeBoard(input, { id: userId, name: username, admin: false });
    return answer({ status: 'ok', awards: botAwards(board, userId) });
  } catch (error) {
    if (error instanceof AppError && error.code === 'BOARD_REFUSED')
      return answer({ status: 'refused', message: error.message });
    throw error;
  }
}
