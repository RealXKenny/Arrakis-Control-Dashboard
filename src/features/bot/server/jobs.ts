import '../../../lib/assert-server';
import { z } from 'zod';
import { AppError } from '../../../lib/errors';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import { recordAudit } from '../../../lib/security/audit';
import { NextResponse } from '../../../server/pages-api';
import { jobInputSchema, type Job } from '../../jobs/model';
import { changeJobs, readJobs } from '../../jobs/server/store';
import { refuseBotRequest } from './auth';

const requestSchema = z
  .object({
    userId: z.string().regex(/^\d{15,25}$/),
    username: z.string().min(1).max(100),
    input: z.union([z.object({ action: z.literal('list') }).strict(), jobInputSchema]),
  })
  .strict();

/** The newest running jobs for Discord, plus the member's own part in each. No other account IDs. */
function botJobs(jobs: readonly Job[], userId: string) {
  return jobs
    .filter((job) => job.status === 'open' || job.status === 'taken')
    .slice(0, 25)
    .map((job) => ({
      id: job.id,
      kind: job.kind,
      title: job.title,
      reward: job.reward,
      status: job.status,
      poster: job.poster.name,
      worker: job.worker?.name ?? null,
      mine: job.poster.id === userId,
    }));
}

/**
 * The jobs board for the bot's `/job` (`POST /api/v1/bot/jobs`). The bot sends only the member who acted; the board's
 * own rules decide what they may change. Staff cancel other members' jobs on the dashboard.
 */
export async function POST(req) {
  const refused = await refuseBotRequest(req, { key: 'bot:v1:jobs', limit: 60 });
  if (refused) return refused;
  const body = requestSchema.safeParse(req.body);
  if (!body.success) return NextResponse.json({ error: 'Invalid job request.' }, { status: 400 });
  const { userId, username, input } = body.data;
  const answer = (value: Record<string, unknown>, status = 200) =>
    NextResponse.json({ ok: status === 200, apiVersion: '1', ...value }, { status });
  const limit = await checkRateLimit(`bot:v1:jobs:${userId}`, { limit: 10, windowMs: 60_000 });
  if (!limit.allowed) return answer({ status: 'limited' }, 429);
  if (input.action === 'list') return answer({ status: 'ok', jobs: botJobs((await readJobs()).jobs, userId) });
  try {
    const board = await changeJobs(input, { id: userId, name: username });
    void recordAudit({
      event: 'jobs.updated',
      outcome: 'success',
      actor: userId,
      data: { action: input.action, source: 'discord' },
    });
    return answer({ status: 'ok', jobs: botJobs(board.jobs, userId) });
  } catch (error) {
    if (error instanceof AppError && error.code === 'JOB_REFUSED')
      return answer({ status: 'refused', message: error.message });
    throw error;
  }
}
