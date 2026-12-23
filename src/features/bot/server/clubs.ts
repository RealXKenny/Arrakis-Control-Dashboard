import '../../../lib/assert-server';
import { z } from 'zod';
import { AppError } from '../../../lib/errors';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import { NextResponse } from '../../../server/pages-api';
import { isToolName, runTool } from '../../clubs/server/store';
import { Refused } from '../../clubs/tool';
import { refuseBotRequest } from './auth';

const requestSchema = z
  .object({
    userId: z.string().regex(/^\d{15,25}$/),
    username: z.string().min(1).max(100),
    /** The bot's own staff check; the API token is what is trusted. */
    staff: z.boolean(),
    tool: z.string().refine((value) => isToolName(value) && value !== 'ratings'),
    input: z.record(z.string(), z.unknown()),
  })
  .strict();

/** `/build`, `/loan`, `/tournament` and `/clip` (`POST /api/v1/bot/clubs`). Answers with lines the bot can show. */
export async function POST(req) {
  const refused = await refuseBotRequest(req, { key: 'bot:v1:clubs', limit: 60 });
  if (refused) return refused;
  const body = requestSchema.safeParse(req.body);
  if (!body.success) return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  const { userId, username, staff, tool, input } = body.data;
  const answer = (value: Record<string, unknown>, status = 200) =>
    NextResponse.json({ ok: status === 200, apiVersion: '1', ...value }, { status });
  const limit = await checkRateLimit(`bot:v1:clubs:${userId}`, { limit: 10, windowMs: 60_000 });
  if (!limit.allowed) return answer({ status: 'limited' }, 429);
  const actor = { id: userId, name: username, staff };
  try {
    const result = await runTool(tool as Parameters<typeof runTool>[0], input, actor);
    const shown = result.tool.lines(result.data, result.input, actor);
    return answer({ status: 'ok', title: shown.title.slice(0, 200), lines: shown.lines.slice(0, 80) });
  } catch (error) {
    if (error instanceof AppError && (error.code === 'CLUBS_REFUSED' || error.code === 'INVALID_CLUBS_INPUT'))
      return answer({ status: 'refused', message: error.message });
    // A show or bracket request for something that is gone.
    if (error instanceof Refused) return answer({ status: 'refused', message: error.message });
    throw error;
  }
}
