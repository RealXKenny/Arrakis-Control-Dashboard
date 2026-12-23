import { parseGuildBankGoal } from '../../../../../features/bank/guild/goal';
import {
  clearPersonalGoal,
  readPersonalGoal,
  savePersonalGoal,
} from '../../../../../features/bank/server/personal-goal-store';
import { party } from '../../../../../features/bank/server/trade-service';
import { readBoundedBody } from '../../../../../lib/http/bounded-body';
import { AppError } from '../../../../../lib/errors';
import { checkRateLimit } from '../../../../../lib/security/rate-limit';
import { assertSameOrigin, json, requireApiSession, route } from '../../../../../server/http';

export const dynamic = 'force-dynamic';

/** The signed-in member's own savings goal (#294). The owner comes only from the session. */
export const GET = route(async () => {
  const session = await requireApiSession();
  return json({ ok: true, goal: await readPersonalGoal(party(session).owner) });
});

/** Saves the goal, or removes it with `{ "clear": true }`. */
export const PUT = route(async (request: Request) => {
  assertSameOrigin(request);
  const session = await requireApiSession();
  const { owner } = party(session);
  const budget = await checkRateLimit(`bank:goal:${owner}`, { limit: 10, windowMs: 60_000 });
  if (!budget.allowed || budget.storageUnavailable)
    throw new AppError('Try again in a moment.', budget.storageUnavailable ? 503 : 429, 'RATE_LIMITED', true);
  const bytes = await readBoundedBody(request, 1024);
  let body: Record<string, unknown>;
  try {
    body = JSON.parse(new TextDecoder().decode(bytes!)) as Record<string, unknown>;
  } catch {
    throw new AppError('Send a valid savings goal.', 400, 'INVALID_GOAL', true);
  }
  if (body?.clear === true) {
    await clearPersonalGoal(owner);
    return json({ ok: true, goal: null });
  }
  const goal = parseGuildBankGoal(
    { name: body?.name, amount: body?.amount, deadline: body?.deadline ?? null },
    Date.now(),
  );
  if (!goal) throw new AppError('Check the name, amount and date.', 400, 'INVALID_GOAL', true);
  await savePersonalGoal(owner, goal);
  return json({ ok: true, goal });
});
