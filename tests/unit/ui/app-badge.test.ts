import { describe, expect, it, vi } from 'vitest';
import { showUnreadBadge } from '../../../src/lib/ui/app-badge';

describe('unread badge (#314)', () => {
  it('sets the number, clears at zero and ignores browsers without badges', () => {
    const target = { setAppBadge: vi.fn(async () => {}), clearAppBadge: vi.fn(async () => {}) };
    showUnreadBadge(3, target);
    showUnreadBadge(0, target);
    expect(target.setAppBadge).toHaveBeenCalledWith(3);
    expect(target.clearAppBadge).toHaveBeenCalledOnce();
    expect(() => showUnreadBadge(1, {})).not.toThrow();
  });
});
