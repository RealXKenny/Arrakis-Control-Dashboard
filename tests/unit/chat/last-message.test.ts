import { describe, expect, it } from 'vitest';
import { lastMessageAt } from '../../../src/features/chat/last-message';

describe('lastMessageAt', () => {
  it('is null for an empty channel', () => {
    expect(lastMessageAt([])).toBeNull();
  });

  it('picks the newest timestamp whatever the order', () => {
    expect(
      lastMessageAt([
        { timestamp: '2026-11-08T20:01:00.000Z' },
        { timestamp: '2026-11-08T20:05:00.000Z' },
        { timestamp: '2026-11-08T19:59:00.000Z' },
      ]),
    ).toBe('2026-11-08T20:05:00.000Z');
  });

  it('skips unreadable timestamps', () => {
    expect(lastMessageAt([{ timestamp: 'not a date' }, { timestamp: '2026-11-08T20:00:00.000Z' }])).toBe(
      '2026-11-08T20:00:00.000Z',
    );
    expect(lastMessageAt([{ timestamp: 'not a date' }])).toBeNull();
  });
});
