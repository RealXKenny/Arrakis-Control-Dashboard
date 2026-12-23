import '../../../lib/assert-server';
import { assertSameOrigin, json, requireApiSession } from '../../../server/http';
import { readBoundedBody } from '../../../lib/http/bounded-body';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import { AppError } from '../../../lib/errors';
import { isAdministrator } from '../../admin/server/authorization';
import { boardInputSchema, boardView } from '../model';
import { changeBoard, readBoard } from './store';

async function member(action: 'read' | 'write') {
  const session = await requireApiSession();
  const result = await checkRateLimit(`community:${action}:${session.user.id}`, {
    limit: action === 'read' ? 60 : 30,
    windowMs: 60_000,
  });
  if (!result.allowed) throw new AppError('Too many requests. Try again shortly.', 429, 'BOARD_LIMITED', true);
  const admin = await isAdministrator(session).catch(() => false);
  return { session, admin };
}

export async function getBoard() {
  const { session, admin } = await member('read');
  return json({ ok: true, data: boardView(await readBoard(), session.user.id, admin) });
}

export async function postBoard(request: Request) {
  assertSameOrigin(request);
  const { session, admin } = await member('write');
  const bytes = await readBoundedBody(request, 8_192);
  let raw: unknown;
  try {
    raw = bytes && JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    raw = null;
  }
  const input = boardInputSchema.safeParse(raw);
  if (!input.success) throw new AppError('Check the details.', 400, 'INVALID_BOARD_INPUT', true);
  const saved = await changeBoard(input.data, { id: session.user.id, name: session.user.username, admin });
  return json({ ok: true, data: boardView(saved, session.user.id, admin) });
}
