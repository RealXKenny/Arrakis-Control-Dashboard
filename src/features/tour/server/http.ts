import '../../../lib/assert-server';
import { z } from 'zod';
import { getServerEnv } from '../../../config/env';
import { AppError } from '../../../lib/errors';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import { assertSameOrigin, json, requireApiSession } from '../../../server/http';
import { readJson } from '../../admin/server/http';
import { TOUR_OUTCOMES, TOUR_STEPS } from '../steps';
import { readTourState, recordTourSeen } from './store';

/**
 * `/api/v2/tour` (#121). Ownership comes only from the session; nobody can read or set another member's tour state.
 * The answer carries no personal data beyond "seen", how the member left the tour and when.
 */

const seenSchema = z
  .object({
    outcome: z.enum(TOUR_OUTCOMES),
    // The step the member was on when they left: 0-based, so the last step is TOUR_STEPS.length - 1.
    step: z
      .number()
      .int()
      .min(0)
      .max(TOUR_STEPS.length - 1),
  })
  .strict();

async function limit(owner: string, write: boolean) {
  const result = await checkRateLimit(`v2:tour:${write ? 'write' : 'read'}:${owner}`, {
    // A read happens once per full page load (client-side navigation keeps the layout), a write once per tour.
    limit: write ? 10 : 60,
    windowMs: 60_000,
  });
  if (!result.allowed || result.storageUnavailable)
    throw new AppError(
      'Tour requests are temporarily limited.',
      result.storageUnavailable ? 503 : 429,
      'TOUR_LIMITED',
      true,
    );
}

/**
 * `GET /api/v2/tour`: `{ seen, autoOpen }`. `autoOpen` is what the launcher acts on: true only while the member has
 * not seen this tour version and `FIRST_VISIT_TOUR` is not `off`. The menu entry works either way.
 */
export async function getTour() {
  const session = await requireApiSession();
  await limit(session.user.id, false);
  const state = await readTourState(session.user.id);
  const enabled = getServerEnv().FIRST_VISIT_TOUR !== 'off';
  return json({ seen: state.seen, autoOpen: enabled && !state.seen });
}

/** `POST /api/v2/tour` `{ outcome: 'completed' | 'skipped', step }`: the member finished or skipped. Same origin. */
export async function postTour(request: Request) {
  // Same origin first, so a cross-site form never counts against the member's limit.
  assertSameOrigin(request);
  const session = await requireApiSession();
  await limit(session.user.id, true);
  const input = await readJson(request, seenSchema, 256);
  const state = await recordTourSeen(session.user.id, input.outcome, input.step);
  return json({ seen: state.seen, autoOpen: false });
}
