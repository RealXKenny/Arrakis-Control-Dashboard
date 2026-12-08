import '../../../lib/assert-server';
import { json } from '../../../server/http';
import { AppError } from '../../../lib/errors';
import { recordAudit } from '../../../lib/security/audit';
import { readJsonBody } from '../../base-backups/server/http';
import { adminLibrary, learnSchema, learnTemplates } from '../../base-backups/server/learn';
import { requireAdminApi } from './authorization';
import { requireStepUp } from './step-up';

/** What the base backup converter knows. */
export async function getAdminBaseBackups() {
  await requireAdminApi();
  return json(await adminLibrary());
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
