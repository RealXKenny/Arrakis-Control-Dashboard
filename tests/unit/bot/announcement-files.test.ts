import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  announcementFileSize,
  fileType,
  saveAnnouncementFile,
} from '../../../src/features/bot/server/announcement-files';

const png = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2]);

describe('announcement files', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('recognises files by their content, not their name', () => {
    expect(fileType(png)).toBe('png');
    expect(fileType(Buffer.from('GIF89a......'))).toBe('gif');
    expect(fileType(Buffer.from('\0\0\0\x18ftypisom....'))).toBe('mp4');
    expect(fileType(Buffer.from('<svg xmlns="x"></svg>'))).toBeNull();
  });

  it('stores a file under a new id and refuses anything else', async () => {
    const dir = await mkdtemp(path.join(tmpdir(), 'uploads-'));
    vi.stubEnv('ANNOUNCEMENT_UPLOAD_DIR', dir);
    const id = await saveAnnouncementFile(png);
    expect(id).toMatch(/\.png$/);
    expect(await announcementFileSize(id)).toBe(png.length);
    expect(await announcementFileSize('../secret.png')).toBeNull();
    await expect(saveAnnouncementFile(Buffer.from('plain text'))).rejects.toThrow('PNG, JPG');
    await rm(dir, { recursive: true, force: true });
  });
});
