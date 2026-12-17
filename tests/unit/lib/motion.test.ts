import { afterEach, describe, expect, it, vi } from 'vitest';
import { MOTION_EVENT, onReducedMotionChange, prefersReducedMotion, scrollBehavior } from '../../../src/lib/ui/motion';

const root = { dataset: {} as Record<string, string | undefined> };
const events = new EventTarget();
vi.stubGlobal('document', { documentElement: root });
vi.stubGlobal('window', {
  matchMedia: undefined as unknown,
  addEventListener: events.addEventListener.bind(events),
  removeEventListener: events.removeEventListener.bind(events),
  dispatchEvent: events.dispatchEvent.bind(events),
});

function mockMedia(matches: boolean) {
  const listeners = new Set<() => void>();
  window.matchMedia = vi.fn().mockReturnValue({
    matches,
    addEventListener: (_: string, listener: () => void) => listeners.add(listener),
    removeEventListener: (_: string, listener: () => void) => listeners.delete(listener),
  }) as unknown as typeof window.matchMedia;
  return listeners;
}

afterEach(() => {
  delete root.dataset.motion;
});

describe('reduced motion (#174)', () => {
  it('follows the device setting', () => {
    mockMedia(true);
    expect(prefersReducedMotion()).toBe(true);
    mockMedia(false);
    expect(prefersReducedMotion()).toBe(false);
    expect(scrollBehavior()).toBe('smooth');
  });

  it("follows the member's own Reduce motion choice even when the device allows motion", () => {
    mockMedia(false);
    root.dataset.motion = 'reduce';
    expect(prefersReducedMotion()).toBe(true);
    expect(scrollBehavior()).toBe('auto');
  });

  it('notifies on device changes and on saved choices, and unsubscribes', () => {
    const media = mockMedia(false);
    const listener = vi.fn();
    const stop = onReducedMotionChange(listener);
    window.dispatchEvent(new Event(MOTION_EVENT));
    media.forEach((callback) => callback());
    expect(listener).toHaveBeenCalledTimes(2);
    stop();
    window.dispatchEvent(new Event(MOTION_EVENT));
    expect(listener).toHaveBeenCalledTimes(2);
    expect(media.size).toBe(0);
  });
});
