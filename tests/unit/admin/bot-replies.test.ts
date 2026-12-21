import { describe, expect, it } from 'vitest';
import { REPLY_GOAL_SHARE, replyShareUnderOneSecond } from '../../../src/features/bot/control';

describe('bot reply time goal (#146)', () => {
  it('is 95% within one second and has no share without commands', () => {
    expect(REPLY_GOAL_SHARE).toBe(0.95);
    expect(replyShareUnderOneSecond({ count: 40, underOneSecond: 38, p50Ms: 100, p95Ms: 900 })).toBe(0.95);
    expect(replyShareUnderOneSecond({ count: 0, underOneSecond: 0, p50Ms: null, p95Ms: null })).toBeNull();
  });
});
