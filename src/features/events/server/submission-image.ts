import '../../../lib/assert-server';
import { randomUUID } from 'node:crypto';
import sharp from 'sharp';
import { AppError } from '../../../lib/errors';
import { sniffThumbnail } from '../../bases/image';
import { EVENT_SUBMISSION_IMAGE_MAX_BYTES, EVENT_SUBMISSION_STORED_IMAGE_MAX_BYTES } from '../submissions';

/** Wording and error codes for one kind of event image, so each form explains its own refusal. */
type ImageKind = {
  tooLarge: [message: string, code: string];
  wrongType: [message: string, code: string];
  unreadable: [message: string, code: string];
};
const EVIDENCE: ImageKind = {
  tooLarge: ['Evidence images must be no larger than 700 KiB.', 'SUBMISSION_IMAGE_TOO_LARGE'],
  wrongType: ['Evidence must be a PNG, JPEG or WebP image.', 'INVALID_SUBMISSION_IMAGE'],
  unreadable: [
    'The evidence image could not be validated and resized. Use a smaller static image.',
    'INVALID_SUBMISSION_IMAGE',
  ],
};
/** Results photos (#204) use the same limits and re-encoding as submission evidence. */
const RESULTS_PHOTO: ImageKind = {
  tooLarge: ['Results photos must be no larger than 700 KiB.', 'RESULTS_PHOTO_TOO_LARGE'],
  wrongType: ['A results photo must be a PNG, JPEG or WebP image.', 'INVALID_RESULTS_PHOTO'],
  unreadable: ['The photo could not be validated and resized. Use a smaller static image.', 'INVALID_RESULTS_PHOTO'],
};

/**
 * Validate an uploaded event image and re-encode it as a static WebP of at most 1280 px and 256 KiB. Only the
 * re-encoded bytes are ever stored or served, so metadata, animation and anything hidden in the original are dropped.
 *
 * @throws AppError 413 when the upload is over 700 KiB, 415 when it is not PNG, JPEG or WebP, 400 when it cannot be
 *   decoded or still does not fit after resizing.
 */
async function processEventImage(value: Uint8Array, kind: ImageKind) {
  if (!value.length || value.length > EVENT_SUBMISSION_IMAGE_MAX_BYTES)
    throw new AppError(kind.tooLarge[0], 413, kind.tooLarge[1], true);
  const type = sniffThumbnail(value);
  if (!type) throw new AppError(kind.wrongType[0], 415, kind.wrongType[1], true);
  try {
    const source = sharp(value, { limitInputPixels: 16_000_000, failOn: 'error' });
    const metadata = await source.metadata();
    if ((metadata.pages ?? 1) !== 1 || !metadata.width || !metadata.height) throw new Error('Invalid image');
    const bytes = await source
      .rotate()
      .resize({ width: 1280, height: 1280, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 80, effort: 4 })
      .toBuffer();
    if (bytes.length > EVENT_SUBMISSION_STORED_IMAGE_MAX_BYTES) throw new Error('Image output too large');
    return { bytes, version: randomUUID() };
  } catch {
    throw new AppError(kind.unreadable[0], 400, kind.unreadable[1], true);
  }
}

export function processSubmissionImage(value: Uint8Array) {
  return processEventImage(value, EVIDENCE);
}

export function processResultsPhoto(value: Uint8Array) {
  return processEventImage(value, RESULTS_PHOTO);
}
