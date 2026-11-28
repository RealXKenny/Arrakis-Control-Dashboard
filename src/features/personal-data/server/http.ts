import '../../../lib/assert-server';
import { assertSameOrigin, json, requireApiSession } from '../../../server/http';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import { readBoundedBody } from '../../../lib/http/bounded-body';
import { recordAudit } from '../../../lib/security/audit';
import { AppError } from '../../../lib/errors';
import { characterScopes, eraseInputSchema, exportInputSchema, type DataScope } from '../model';
import { summarizePersonalData, exportPersonalData, erasePersonalData } from './service';
import type { DashboardSession } from '../../auth/server/session-store';
import { resolveItemCharacter } from '../../player/server/item-finder';

/**
 * Progression records are keyed by account plus the fresh adapter-linked character, never a client-supplied ID.
 * Only resolved when a progression scope is involved; an unlinked or unreachable link leaves those scopes unavailable.
 */
async function linkedCharacter(session: DashboardSession, scopes: readonly DataScope[]): Promise<string | null> {
  if (!scopes.some((scope) => characterScopes.includes(scope))) return null;
  try {
    return (await resolveItemCharacter(session)).player;
  } catch {
    return null;
  }
}
async function access(request?: Request) {
  if (request) assertSameOrigin(request);
  const session = await requireApiSession();
  const budget = await checkRateLimit(`v2:personal-data:${session.user.id}`, { limit: 10, windowMs: 60000 });
  if (!budget.allowed || budget.storageUnavailable)
    throw new AppError(
      'Personal data requests are temporarily limited.',
      budget.storageUnavailable ? 503 : 429,
      'PERSONAL_DATA_LIMITED',
      true,
    );
  return session;
}
async function body(request: Request) {
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json')
    throw new AppError('Send changes as JSON.', 415, 'UNSUPPORTED_MEDIA_TYPE', true);
  const bytes = await readBoundedBody(request, 8192);
  if (!bytes) throw new AppError('Personal data request exceeds the limit.', 413, 'PAYLOAD_TOO_LARGE', true);
  try {
    return JSON.parse(new TextDecoder().decode(bytes)) as unknown;
  } catch {
    throw new AppError('Send a valid personal data request.', 400, 'INVALID_PERSONAL_DATA', true);
  }
}
export async function getPersonalData() {
  const session = await access();
  return json(await summarizePersonalData(session.user.id, await linkedCharacter(session, characterScopes)));
}
export async function downloadPersonalData(request: Request) {
  const session = await access(request);
  const input = exportInputSchema.safeParse(await body(request));
  if (!input.success)
    throw new AppError('Choose saved data scopes from the current summary.', 400, 'INVALID_PERSONAL_DATA', true);
  const scopes = input.data.selection.map((value) => value.scope);
  const exported = await exportPersonalData(
    session.user.id,
    input.data.selection.map((value) => ({ scope: value.scope, revision: value.revision ?? null })),
    await linkedCharacter(session, scopes),
  );
  void recordAudit({
    event: 'personal_data.export',
    outcome: 'success',
    actor: session.user.id,
    data: { scopes: input.data.selection.map((v) => v.scope) },
  });
  return json(exported, 200, {
    'Content-Disposition': 'attachment; filename="arrakis-personal-data.json"',
    'Referrer-Policy': 'no-referrer',
  });
}
export async function deletePersonalData(request: Request) {
  const session = await access(request);
  const input = eraseInputSchema.safeParse(await body(request));
  if (!input.success)
    throw new AppError('Review one scope and type DELETE MY DATA to confirm.', 400, 'INVALID_PERSONAL_DATA', true);
  const erased = await erasePersonalData(
    session.user.id,
    input.data.scope,
    input.data.revision,
    await linkedCharacter(session, [input.data.scope]),
  );
  void recordAudit({
    event: 'personal_data.erase',
    outcome: 'success',
    actor: session.user.id,
    data: { scope: erased.scope },
  });
  return json({ erased, checkedAt: new Date().toISOString() });
}
