import '../../../lib/assert-server';
import { json } from '../../../server/http';
import { AppError } from '../../../lib/errors';
import { recordAudit } from '../../../lib/security/audit';
import { readJsonBody } from '../../base-backups/server/http';
import { adminLibrary, learnSchema, learnTemplates } from '../../base-backups/server/learn';
import { checkBaseBackupKey } from '../../base-backups/server/key-check';
import { requireAdminApi } from './authorization';
import { requireStepUp } from './step-up';

const isKeyCheck = (request: Request) => new URL(request.url).searchParams.get('check') === 'key';
/** The key check asks the Console three times, so it gets a small per-admin budget; the plain read keeps the default. */
const KEY_CHECK_BUDGET = 6;

/** What the base backup converter knows; `?check=key` instead asks the Console which key permissions are missing. */
export async function getAdminBaseBackups(request: Request) {
  await (isKeyCheck(request) ? requireAdminApi(request, KEY_CHECK_BUDGET) : requireAdminApi());
  const checkKey = isKeyCheck(request);
  return json(checkKey ? await checkBaseBackupKey() : await adminLibrary());
}

/** Teach the converter new piece types; step-up first, since learned templates reach every converted base. */
export async function postAdminBaseBackups(request: Request) {
  const { session, sessionId } = await requireAdminApi(request, 10);
  await requireStepUp(session, sessionId);
  const input = learnSchema.safeParse(await readJsonBody(request));
  if (!input.success) throw new AppError('Give a base ID or a backup file.', 400, 'INVALID_REQUEST', true);
  const result = await learnTemplates(input.data);
  void recordAudit({
    event: 'admin.base_backups_learn',
    outcome: 'success',
    actor: session.user.id,
    data: { newPlaceables: result.newPlaceables.length, newPieces: result.newPieces.length },
  });
  return json({ ok: true, ...result });
}
