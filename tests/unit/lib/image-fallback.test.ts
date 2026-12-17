import { describe, expect, it, vi } from 'vitest';
import { detectBrokenImage } from '../../../src/lib/ui/image-fallback';

/** A minimal image: its state plus the `error` listeners added to it, which `fail()` fires like a browser would. */
const image = (complete: boolean, naturalWidth: number) => {
  const listeners: Array<() => void> = [];
  const element = {
    complete,
    naturalWidth,
    addEventListener: vi.fn((type: string, listener: () => void) => {
      if (type === 'error') listeners.push(listener);
    }),
  };
  return { element: element as unknown as HTMLImageElement, fail: () => listeners.forEach((listener) => listener()) };
};

describe('detectBrokenImage', () => {
  it('reports an image that failed before hydration', () => {
    const onBroken = vi.fn();
    detectBrokenImage(onBroken)(image(true, 0).element);
    expect(onBroken).toHaveBeenCalledOnce();
  });

  it('ignores loaded and unmounted images', () => {
    const onBroken = vi.fn();
    const ref = detectBrokenImage(onBroken);
    const loaded = image(true, 96);
    ref(loaded.element);
    ref(null);
    expect(onBroken).not.toHaveBeenCalled();
    expect(loaded.element.addEventListener).not.toHaveBeenCalled();
  });

  it('reports a still-loading image that fails later, once, and stays quiet if it loads', () => {
    const onBroken = vi.fn();
    const ref = detectBrokenImage(onBroken);
    const failing = image(false, 0);
    ref(failing.element);
    expect(onBroken).not.toHaveBeenCalled();
    expect(failing.element.addEventListener).toHaveBeenCalledWith('error', expect.any(Function), { once: true });
    failing.fail();
    expect(onBroken).toHaveBeenCalledOnce();

    const loading = image(false, 0);
    ref(loading.element);
    expect(onBroken).toHaveBeenCalledOnce();
  });
});
