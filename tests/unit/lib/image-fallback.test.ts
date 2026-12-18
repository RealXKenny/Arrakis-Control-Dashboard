import { describe, expect, it, vi } from 'vitest';
import { detectBrokenImage } from '../../../src/lib/ui/image-fallback';

/** A minimal image: its state plus the `error` listeners added to it, which `fail()` fires like a browser would. */
const image = (complete: boolean, naturalWidth: number, decode?: () => Promise<void>) => {
  const listeners: Record<string, Array<() => void>> = { error: [], load: [] };
  const element = {
    complete,
    naturalWidth,
    decode,
    addEventListener: vi.fn((type: string, listener: () => void) => listeners[type]?.push(listener)),
  };
  const fire = (type: string) => listeners[type]!.forEach((listener) => listener());
  return {
    element: element as unknown as HTMLImageElement,
    /** Ends the request like a browser: sets the final state, then fires the event. */
    finish: (type: 'error' | 'load', width: number) => {
      element.complete = true;
      element.naturalWidth = width;
      fire(type);
    },
    fail: () => {
      element.complete = true;
      fire('error');
    },
  };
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

  it('reports a still-loading image that ends "loaded" with no pixels, and not one that loads', () => {
    const onBroken = vi.fn();
    const ref = detectBrokenImage(onBroken);
    const empty = image(false, 0);
    ref(empty.element);
    empty.finish('load', 0);
    expect(onBroken).toHaveBeenCalledOnce();
    const real = image(false, 0);
    ref(real.element);
    real.finish('load', 96);
    expect(onBroken).toHaveBeenCalledOnce();
  });

  it('reports a failure that reaches it only through decode(), but not a decode rejected for another reason', async () => {
    const onBroken = vi.fn();
    const ref = detectBrokenImage(onBroken);
    let reject = () => {};
    const silent = image(false, 0, () => new Promise<void>((_, no) => (reject = () => no(new Error('EncodingError')))));
    ref(silent.element);
    // WebKit case: the request fails, but no event reaches the listeners.
    (silent.element as { complete: boolean }).complete = true;
    reject();
    await vi.waitFor(() => expect(onBroken).toHaveBeenCalledOnce());

    const removed = image(false, 0, () => Promise.reject(new Error('removed')));
    ref(removed.element);
    await Promise.resolve();
    await Promise.resolve();
    expect(onBroken).toHaveBeenCalledOnce();
  });
});
