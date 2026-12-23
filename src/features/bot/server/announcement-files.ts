import '../../../lib/assert-server';
import { randomUUID } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { mkdir, readdir, stat, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { Readable } from 'node:stream';
import { AppError } from '../../../lib/errors';
import { ANNOUNCEMENT_FILE_ID, ANNOUNCEMENT_FILE_MAX_BYTES, SCHEDULE_MAX_LEAD_MS } from '../control';

/**
 * Files staff attach to announcements. They wait on this server's disk (`data/announcement-uploads`, which updates
 * leave alone) until the bot fetches them, and are removed once they are older than anything could be scheduled.
 */
const KEEP_MS = SCHEDULE_MAX_LEAD_MS + 2 * 86_400_000;
/** All uploads together; a full folder refuses new files until old ones expire. */
const TOTAL_BYTES = 1024 * 1024 * 1024;

const folder = () =>
  process.env.ANNOUNCEMENT_UPLOAD_DIR?.trim() || path.join(process.cwd(), 'data', 'announcement-uploads');

/** The extension for what the bytes really are, whatever the file was called; null for anything else. */
export function fileType(bytes: Uint8Array): string | null {
  const head = Buffer.from(bytes.subarray(0, 16));
  const text = head.toString('latin1');
  if (head.subarray(0, 8).toString('hex') === '89504e470d0a1a0a') return 'png';
  if (head.subarray(0, 3).toString('hex') === 'ffd8ff') return 'jpg';
  if (text.startsWith('GIF87a') || text.startsWith('GIF89a')) return 'gif';
  if (text.startsWith('RIFF') && text.slice(8, 12) === 'WEBP') return 'webp';
  if (text.slice(4, 8) === 'ftyp') return text.slice(8, 12) === 'qt  ' ? 'mov' : 'mp4';
  if (head.subarray(0, 4).toString('hex') === '1a45dfa3') return 'webm';
  return null;
}

/** Deletes expired files and returns the bytes still stored. */
async function prune(dir: string, now: number): Promise<number> {
  let kept = 0;
  for (const name of await readdir(dir)) {
    if (!ANNOUNCEMENT_FILE_ID.test(name)) continue;
    const info = await stat(path.join(dir, name)).catch(() => null);
    if (!info) continue;
    if (now - info.mtimeMs > KEEP_MS) await unlink(path.join(dir, name)).catch(() => undefined);
    else kept += info.size;
  }
  return kept;
}

export async function saveAnnouncementFile(bytes: Uint8Array, now = Date.now()): Promise<string> {
  if (!bytes.length || bytes.length > ANNOUNCEMENT_FILE_MAX_BYTES)
    throw new AppError('Each file can be at most 50 MB.', 413, 'PAYLOAD_TOO_LARGE', true);
  const type = fileType(bytes);
  if (!type)
    throw new AppError('Use a PNG, JPG, GIF, WebP, MP4, WebM or MOV file.', 415, 'UNSUPPORTED_MEDIA_TYPE', true);
  const dir = folder();
  await mkdir(dir, { recursive: true });
  if ((await prune(dir, now)) + bytes.length > TOTAL_BYTES)
    throw new AppError('The upload folder is full. Try again after older files expire.', 507, 'STORAGE_FULL', true);
  const id = `${randomUUID()}.${type}`;
  await writeFile(path.join(dir, id), bytes, { flag: 'wx' });
  return id;
}

/** The file's size, or null when it is unknown or gone. The id's fixed shape keeps the path inside the folder. */
export async function announcementFileSize(id: string): Promise<number | null> {
  if (!ANNOUNCEMENT_FILE_ID.test(id)) return null;
  const info = await stat(path.join(folder(), id)).catch(() => null);
  return info?.isFile() ? info.size : null;
}

export const openAnnouncementFile = (id: string) =>
  Readable.toWeb(createReadStream(path.join(folder(), id))) as ReadableStream<Uint8Array>;
