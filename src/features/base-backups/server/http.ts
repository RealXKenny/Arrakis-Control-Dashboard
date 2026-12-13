import '../../../lib/assert-server';
import { z } from 'zod';
import { assertSameOrigin, json, requireApiSession } from '../../../server/http';
import { readBoundedBody } from '../../../lib/http/bounded-body';
import { AppError } from '../../../lib/errors';
import { checkRateLimit } from '../../../lib/security/rate-limit';
import { recordAudit } from '../../../lib/security/audit';
import { warmupDuneClient } from '../../../server/integrations/dune';
import { DuneConsoleApiError } from '../../../server/integrations/dunedocker/transport';
import { getLinkedPlayer } from '../../player/server/linked-player';
import { record } from '../../player/inventory';
import type { DashboardSession } from '../../auth/server/session-store';
import { InvalidFileError, MissingTemplatesError, convertReconstruction, detectFileKind } from '../converter/convert';
import { BackupLayoutError, reconstructionFromBackup } from '../converter/from-backup';
import type { ConvertOptions, ConvertResult, Reconstruction } from '../converter/types';
import { librarySummary, loadLibrary } from './library';
import { parseConvertOptions, parseReconstruction } from './reconstruction';
import { learnFromLiveBase, readAutoLearnState, refreshGameVersion } from './auto-learn';
import { finishImport, reserveImport, type BackupImportRecord } from './history';
import { missingActionMessage } from './key-scopes';
import { createLogger } from '../../../lib/logger';

const log = createLogger('BASE-BACKUPS');

/**
 * A big base download or a real backup of a large base with full storage can pass 8 MiB; the page strips a backup to
 * its layout before sending, so 64 MiB leaves room for anything the game builds.
 */
const MAX_UPLOAD_BYTES = 64 * 1024 * 1024;
/** The Console's base backup import reads at most 32 MiB of multipart form; keep room for the form itself. */
const MAX_IMPORT_BYTES = 31 * 1024 * 1024;

export async function readJsonBody(request: Request): Promise<unknown> {
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json')
    throw new AppError('Send the file as JSON.', 415, 'UNSUPPORTED_MEDIA_TYPE', true);
  const bytes = await readBoundedBody(request, MAX_UPLOAD_BYTES);
  if (!bytes) throw new AppError('The file is larger than 64 MiB.', 413, 'PAYLOAD_TOO_LARGE', true);
  try {
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    throw new AppError('The file could not be read as JSON.', 400, 'INVALID_JSON', true);
  }
}

async function limit(session: DashboardSession, name: string, count: number) {
  const result = await checkRateLimit(`v2:base-backups:${name}:${session.user.id}`, { limit: count, windowMs: 60_000 });
  if (!result.allowed || result.storageUnavailable)
    throw new AppError(
      'Too many conversions. Try again in a minute.',
      result.storageUnavailable ? 503 : 429,
      'RATE_LIMITED',
      true,
    );
}

/**
 * Reads an upload as a layout: a base download as it is, a real base backup through its layout only (types,
 * positions, totem facing, land claim). Nothing else from a backup survives, so stored items can never be copied:
 * storage boxes are placed again from the learned templates, empty.
 */
function prepare(file: unknown): { recon: Reconstruction; options: ConvertOptions } {
  const kind = detectFileKind(file);
  if (kind === 'backup') {
    let layout: ReturnType<typeof reconstructionFromBackup>;
    try {
      layout = reconstructionFromBackup(file);
    } catch (error) {
      if (error instanceof BackupLayoutError)
        throw new AppError('This base backup could not be read.', 400, 'INVALID_BACKUP', true);
      throw error;
    }
    return { recon: parseReconstruction(layout.recon), options: parseConvertOptions(layout.options) };
  }
  if (kind !== 'reconstruction')
    throw new AppError(
      'This file is not a base download or base backup the converter can read.',
      400,
      'INVALID_FILE',
      true,
    );
  return { recon: parseReconstruction(file), options: {} };
}

/**
 * Why pieces are still unknown after the converter went to read the member's base: it read the base and the pieces are
 * not in it (`read`), or it could not read the base right now (`unread`).
 */
const MISSING_MESSAGES = {
  read: 'The converter read your base from the server, but these pieces are not in it. Use a base download of a base you own on this server, and download it again if you changed the base since.',
  unread:
    'Some pieces in this base are not known to the converter yet, and it could not read your base from the server just now. It reads every base on the server on its own, so try again in a few minutes.',
} as const;

function missingError(error: MissingTemplatesError, why: keyof typeof MISSING_MESSAGES = 'unread') {
  return Object.assign(new AppError(MISSING_MESSAGES[why], 422, 'MISSING_TEMPLATES', true), {
    missing: { placeables: error.missingPlaceables.slice(0, 50), pieces: error.missingPieces.slice(0, 50) },
  });
}

/** The stored library as it is now, not the minute-old copy in memory; falls back to that copy if Redis hiccups. */
const freshLibrary = () => loadLibrary({ fresh: true }).catch(() => loadLibrary());

const RECENT_READ_MS = 15 * 60_000;

/** True when the converter exported this live base within the last few minutes (an earlier try, or the schedule). */
async function readRecently(baseId: string): Promise<boolean> {
  const at = (await readAutoLearnState()).learned[`live:${baseId}`];
  return at !== undefined && Date.now() - at < RECENT_READ_MS;
}

/**
 * Converts on the server every time; a converted file is never accepted back from the browser. Unknown pieces make
 * the converter learn from the member's own base (the Console export of the base the file names) and try again once,
 * always against the freshly stored library: the pieces may already have been learned by an earlier try of the same
 * base or by the schedule in another process, even when this read is skipped or teaches nothing new.
 */
async function convert(file: unknown): Promise<{ result: ConvertResult; baseId: string }> {
  const { recon, options } = prepare(file);
  const baseId = String(recon.base_id ?? '');
  try {
    try {
      return { result: convertReconstruction(recon, await loadLibrary(), options), baseId };
    } catch (error) {
      if (!(error instanceof MissingTemplatesError)) throw error;
      // Dev note: never seen a Hark wall partition? Go look at the one the member built, then try again.
      const learned = await learnFromLiveBase(baseId);
      try {
        return { result: convertReconstruction(recon, await freshLibrary(), options), baseId };
      } catch (retry) {
        if (!(retry instanceof MissingTemplatesError)) throw retry;
        const read = learned !== null || (await readRecently(baseId).catch(() => false));
        throw missingError(retry, read ? 'read' : 'unread');
      }
    }
  } catch (error) {
    if (error instanceof MissingTemplatesError) throw missingError(error);
    if (error instanceof InvalidFileError) throw new AppError(error.message, 400, 'INVALID_FILE', true);
    throw error;
  }
}

/** Errors with the list of unknown piece types, so the page can name them. */
function failure(error: unknown): Response | null {
  if (error instanceof AppError && error.code === 'MISSING_TEMPLATES') {
    const missing = (error as AppError & { missing?: unknown }).missing;
    return json({ ok: false, code: error.code, error: error.message, missing }, 422);
  }
  return null;
}

/** POST /api/v2/base-backups/convert: a base download in, a base backup file out. */
export async function postConvert(request: Request) {
  assertSameOrigin(request);
  const session = await requireApiSession();
  await limit(session, 'convert', 10);
  const body = await readJsonBody(request);
  try {
    const { result } = await convert(record(body).file);
    return json({
      ok: true,
      fileName: result.fileName,
      warnings: result.warnings,
      stats: result.stats,
      name: result.backup.source.name,
      backup: result.backup,
    });
  } catch (error) {
    const response = failure(error);
    if (response) return response;
    throw error;
  }
}

/** GET /api/v2/base-backups/templates: which piece types the converter knows. */
export async function getTemplates() {
  await requireApiSession();
  const summary = librarySummary(await loadLibrary());
  return json({ ...summary, learnedFrom: summary.learnedFrom.map(({ exportedAt }) => ({ exportedAt })) });
}

function consoleMessage(error: unknown): { status: 'failed' | 'unconfirmed'; message: string } {
  if (error instanceof DuneConsoleApiError && error.status >= 400 && error.status < 500) {
    // The Console checks the file and the game version before it writes anything, so these never half-import.
    if (error.code === 'version_mismatch')
      return {
        status: 'failed',
        message:
          'The game was updated and the converter could not learn the new version yet. Try again in a few minutes.',
      };
    if (error.code === 'invalid_target')
      return { status: 'failed', message: 'Your character cannot receive base backups right now.' };
    if (error.status === 403) {
      // Members only learn it is not allowed yet; the log names the permission for the administrator.
      log.warn(
        `Base backup import refused (HTTP 403: ${error.detail ?? 'no text'}). ${missingActionMessage({ method: 'POST', path: '/api/base-backups/import' }, error.action)}`,
      );
      return {
        status: 'failed',
        message: 'The server does not allow the dashboard to import base backups yet. Ask an administrator.',
      };
    }
    if (error.code === 'unsupported')
      return { status: 'failed', message: 'This server does not support base backup imports yet.' };
    return { status: 'failed', message: 'The server refused this base backup. Nothing was added.' };
  }
  return {
    status: 'unconfirmed',
    message:
      'The server did not confirm the import. Open your base backup tool in game before you try again, so the base is not added twice.',
  };
}

const importSchema = z.object({ requestId: z.string().uuid(), file: z.unknown() });

/**
 * POST /api/v2/base-backups/import: converts the download again and hands the backup to the member's own linked
 * character through the Console's base backup import. Three attempts per UTC day; a reused request id answers with
 * the earlier result instead of importing twice.
 */
export async function postImport(request: Request) {
  assertSameOrigin(request);
  const session = await requireApiSession();
  await limit(session, 'import', 5);
  const input = importSchema.safeParse(await readJsonBody(request));
  if (!input.success) throw new AppError('Choose a base download first.', 400, 'INVALID_REQUEST', true);
  let result: ConvertResult;
  let baseId: string;
  try {
    ({ result, baseId } = await convert(input.data.file));
  } catch (error) {
    const response = failure(error);
    if (response) return response;
    throw error;
  }
  if (JSON.stringify(result.backup).length > MAX_IMPORT_BYTES)
    throw new AppError(
      "This base is too big for the server's base backup import (32 MiB). Download the backup instead.",
      413,
      'BACKUP_TOO_LARGE',
      true,
    );

  const player = await getLinkedPlayer({
    guildId: session.guildId,
    channelId: 'dashboard',
    userId: session.user.id,
    username: session.user.username,
    roleIds: session.roleIds,
    interactionId: `base-backup-${input.data.requestId}`,
    commandName: 'portal',
  });
  const pawn = String(player?.pawnId ?? '');
  if (!player?.linked || !/^\d+$/.test(pawn) || !Number.isSafeInteger(Number(pawn)) || Number(pawn) < 1)
    throw new AppError('Your linked character could not be verified.', 403, 'PLAYER_UNAVAILABLE', true);

  const entry: BackupImportRecord = {
    id: input.data.requestId,
    name: result.backup.source.name,
    at: new Date().toISOString(),
    status: 'pending',
    message: 'Import submitted.',
  };
  const existing = await reserveImport(session.user.id, entry);
  if (existing) return json({ ok: true, record: existing });

  const client = await warmupDuneClient();
  const send = async (backup: ConvertResult) => {
    const form = new FormData();
    form.set('player_id', pawn);
    form.set('file', new Blob([JSON.stringify(backup.backup)], { type: 'application/json' }), backup.fileName);
    return record(await client.requestMultipart('POST', '/api/base-backups/import', form));
  };
  try {
    let reply: Record<string, unknown>;
    try {
      // Dev note: one shot only; a base dropped twice is how you end up with a sietch and a spare sietch.
      reply = await send(result);
    } catch (error) {
      // The Console checks the version before it writes anything, so after learning the new game version from a
      // live base the same import may go once more. Any other failure is never retried.
      if (!(error instanceof DuneConsoleApiError && error.code === 'version_mismatch')) throw error;
      const refreshed = await refreshGameVersion(baseId);
      if (!refreshed?.versionChanged) throw error;
      result = (await convert(input.data.file)).result;
      reply = await send(result);
    }
    if (reply.ok !== true) throw new Error('Import not confirmed');
    entry.status = 'imported';
    entry.message = reply.online
      ? 'Added to your base backups. Log out and back in to see it in the base backup tool.'
      : 'Added to your base backups. Use the base backup tool in game to place it.';
  } catch (error) {
    Object.assign(entry, consoleMessage(error));
  }
  await finishImport(session.user.id, entry);
  void recordAudit({
    event: 'base_backups.import',
    outcome: entry.status === 'imported' ? 'success' : 'failure',
    actor: session.user.id,
    data: { status: entry.status, pieces: result.stats.pieces, placeables: result.stats.placeables },
  });
  return json({ ok: true, record: entry });
}
