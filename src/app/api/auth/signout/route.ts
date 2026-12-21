import { limitAuthRequests } from '../../../../features/auth/server/endpoint-limit';
import { endSession } from '../../../../features/auth/server/sign-in';
import { assertSameOrigin, json } from '../../../../server/http';
import { AppError } from '../../../../lib/errors';

export const dynamic = 'force-dynamic';

/** Signs this browser out: same-origin POST only, so another site cannot sign a member out. */
export const POST = limitAuthRequests(async (request) => {
  try {
    assertSameOrigin(request);
  } catch (error) {
    if (error instanceof AppError) return json({ ok: false, error: error.message }, error.statusCode);
    throw error;
  }
  await endSession();
  return json({ ok: true });
});
