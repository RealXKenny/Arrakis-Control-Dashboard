import { expect, it, vi } from 'vitest';
vi.mock('../../../src/lib/assert-server', () => ({}));
import { describeDevice, publicDeviceId } from '../../../src/features/auth/server/session-devices';

it('keeps only a coarse browser and system label from a user agent', () => {
  expect(
    describeDevice(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36 Edg/141.0.0.0',
    ),
  ).toBe('Edge on Windows');
  expect(
    describeDevice(
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36',
    ),
  ).toBe('Chrome on macOS');
  expect(
    describeDevice(
      'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Mobile Safari/537.36',
    ),
  ).toBe('Chrome on Android');
  expect(describeDevice('Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Gecko/20100101 Firefox/140.0')).toBe(
    'Firefox on Linux',
  );
  expect(describeDevice('curl/8.0')).toBeNull();
  expect(describeDevice(undefined)).toBeNull();
});

it('derives a stable opaque list ID that does not reveal the session digest', () => {
  const digest = 'f'.repeat(64);
  expect(publicDeviceId(digest)).toMatch(/^[a-f0-9]{32}$/);
  expect(publicDeviceId(digest)).toBe(publicDeviceId(digest));
  expect(digest).not.toContain(publicDeviceId(digest));
});
