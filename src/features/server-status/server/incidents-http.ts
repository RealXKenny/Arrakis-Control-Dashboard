import '../../../lib/assert-server';
import { AppError } from '../../../lib/errors';
import { recordAudit } from '../../../lib/security/audit';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import { json, requireApiSession } from '../../../server/http';
import { readJson } from '../../admin/server/http';
import { requireStaffApi } from '../../staff/server/access';
import { incidentActionSchema, splitIncidents, type IncidentBoard } from '../incidents';
import { changeIncidents, readIncidentBoard } from './incidents-store';

/** What members see: open incidents and the 90-day history, plus the revision staff need to post. */
function view(board: IncidentBoard, now = Date.now()) {
  return { revision: board.revision, ...splitIncidents(board.incidents, now) };
}

/** `GET /api/v2/status/incidents`: every signed-in member. */
export async function getIncidents() {
  const session = await requireApiSession();
  const limit = await checkRateLimit(`v2:status-incidents:${session.user.id}`, { limit: 30, windowMs: 60_000 });
  if (!limit.allowed || limit.storageUnavailable)
    throw new AppError(
      'Service status is temporarily limited.',
      limit.storageUnavailable ? 503 : 429,
      'STATUS_LIMITED',
      true,
    );
  try {
    return json(view(await readIncidentBoard()));
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError('Incidents are unavailable right now.', 503, 'INCIDENTS_UNAVAILABLE', true);
  }
}

/**
 * `POST /api/v2/status/incidents`: post, update or resolve (moderators and above, fresh tier check, same origin,
 * 8 KiB body). Removing an incident outright is for administrators, for posts made by mistake. Every change is
 * audited as `staff.status_incident` with the action, incident id and state, never the text.
 */
export async function postIncidents(request: Request) {
  const access = await requireStaffApi('moderator', request, 20);
  const input = await readJson(request, incidentActionSchema, 8_192);
  if (input.action === 'remove') await requireStaffApi('admin', request, 20);
  const board = await changeIncidents(input);
  const target = input.action === 'open' ? board.incidents[0]?.id : input.id;
  void recordAudit({
    event: 'staff.status_incident',
    outcome: 'success',
    actor: access.session.user.id,
    data: {
      tier: access.level,
      action: input.action,
      ...(target ? { incident: target } : {}),
      ...('state' in input ? { state: input.state } : {}),
    },
  });
  return json(view(board));
}
