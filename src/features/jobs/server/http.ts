import '../../../lib/assert-server';
import { assertSameOrigin, json, requireApiSession } from '../../../server/http';
import { readBoundedBody } from '../../../lib/http/bounded-body';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import { recordAudit } from '../../../lib/security/audit';
import { AppError } from '../../../lib/errors';
import { atLeast } from '../../staff/model';
import { staffLevel } from '../../staff/server/levels';
import type { DashboardSession } from '../../auth/server/session-store';
import { jobInputSchema, type Job } from '../model';
import { changeJobs, readJobs } from './store';

async function limit(userId: string, action: 'read' | 'write') {
  const result = await checkRateLimit(`jobs:${action}:${userId}`, {
    limit: action === 'read' ? 60 : 20,
    windowMs: 60_000,
  });
  if (!result.allowed) throw new AppError('Too many requests. Try again shortly.', 429, 'JOBS_LIMITED', true);
}

/** Members see names and what they may do; Discord account IDs stay on the server. */
export function jobViews(jobs: readonly Job[], userId: string, staff: boolean) {
  return jobs.map(({ poster, worker, ...job }) => ({
    ...job,
    posterName: poster.name,
    workerName: worker?.name ?? null,
    mine: poster.id === userId,
    working: worker?.id === userId,
    staff,
  }));
}
export type JobView = ReturnType<typeof jobViews>[number];

async function isStaff(session: DashboardSession) {
  try {
    return atLeast(await staffLevel(session), 'moderator');
  } catch {
    return false;
  }
}

export async function getJobs() {
  const session = await requireApiSession();
  await limit(session.user.id, 'read');
  const board = await readJobs();
  return json({ ok: true, data: jobViews(board.jobs, session.user.id, await isStaff(session)) });
}

export async function postJobs(request: Request) {
  assertSameOrigin(request);
  const session = await requireApiSession();
  await limit(session.user.id, 'write');
  const bytes = await readBoundedBody(request, 4_096);
  let raw: unknown;
  try {
    raw = bytes && JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    raw = null;
  }
  const input = jobInputSchema.safeParse(raw);
  if (!input.success) throw new AppError('Check the job details.', 400, 'INVALID_JOB', true);
  const staff = await isStaff(session);
  const board = await changeJobs(input.data, { id: session.user.id, name: session.user.username, staff });
  void recordAudit({
    event: 'jobs.updated',
    outcome: 'success',
    actor: session.user.id,
    data: { action: input.data.action },
  });
  return json({ ok: true, data: jobViews(board.jobs, session.user.id, staff) });
}
