import '../../../lib/assert-server';
import { AppError } from '../../../lib/errors';
import { recordAudit } from '../../../lib/security/audit';
import { readBoundedBody } from '../../../lib/http/bounded-body';
import { json } from '../../../server/http';
import { ANNOUNCEMENT_FILE_MAX_BYTES } from '../../bot/control';
import { saveAnnouncementFile } from '../../bot/server/announcement-files';
import { requireAdminPageApi } from './authorization';

/**
 * One file for an announcement (multipart, field `file`). Administrators only; a stored file does nothing until an
 * announcement, which needs the step-up check, names it.
 */
export async function postAnnouncementFile(request: Request) {
  const { session } = await requireAdminPageApi('admin-bot', request, 20);
  const contentType = request.headers.get('content-type') ?? '';
  if (!contentType.toLowerCase().startsWith('multipart/form-data'))
    throw new AppError('Upload the file as multipart form data.', 415, 'UNSUPPORTED_MEDIA_TYPE', true);
  const body = await readBoundedBody(request, ANNOUNCEMENT_FILE_MAX_BYTES + 16_384);
  if (!body) throw new AppError('Each file can be at most 50 MB.', 413, 'PAYLOAD_TOO_LARGE', true);
  const form = await new Response(body, { headers: { 'content-type': contentType } }).formData().catch(() => null);
  const file = form?.get('file');
  if (!(file instanceof File)) throw new AppError('Choose a file to upload.', 400, 'INVALID_FILE', true);
  const id = await saveAnnouncementFile(new Uint8Array(await file.arrayBuffer()));
  void recordAudit({ event: 'admin.bot_upload', outcome: 'success', actor: session.user.id, data: { file: id } });
  return json({ ok: true, id });
}
