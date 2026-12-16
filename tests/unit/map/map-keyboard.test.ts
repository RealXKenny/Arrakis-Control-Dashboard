import { describe, expect, it } from 'vitest';
import {
  centreInside,
  panDelta,
  readingOrder,
  tabTarget,
  PAN_FRACTION,
  PAN_FRACTION_LARGE,
} from '../../../src/features/map/utils/map-keyboard';

const box = (x: number, y: number, size = 10) => ({ left: x, top: y, right: x + size, bottom: y + size });
const frame = { left: 0, top: 0, right: 500, bottom: 400 };

describe('live map keyboard control (#108)', () => {
  it('pans a fifth of the frame per arrow press and three fifths with Shift', () => {
    const size = { clientWidth: 1000, clientHeight: 500 };
    expect(panDelta('ArrowRight', false, size)).toEqual({ left: 1000 * PAN_FRACTION, top: 0 });
    expect(panDelta('ArrowLeft', false, size)).toEqual({ left: -1000 * PAN_FRACTION, top: 0 });
    expect(panDelta('ArrowUp', true, size)).toEqual({ left: 0, top: -500 * PAN_FRACTION_LARGE });
    expect(panDelta('ArrowDown', false, size)).toEqual({ left: 0, top: 500 * PAN_FRACTION });
    expect(panDelta('Tab', false, size)).toBeNull();
    expect(panDelta('a', false, size)).toBeNull();
  });

  it('counts a marker as in view by its centre', () => {
    expect(centreInside(box(495, 10), frame)).toBe(true);
    expect(centreInside(box(496, 10), frame)).toBe(false);
    expect(centreInside(box(-6, 10), frame)).toBe(false);
  });

  it('orders the markers in view by rows, top to bottom and left to right', () => {
    const items = [box(300, 100), box(50, 110), box(200, 300), box(10, 95), box(900, 50), box(100, 300)];
    // 3 and 1 and 0 share a row (centres within 24px); 4 is out of view.
    expect(readingOrder(items, frame)).toEqual([3, 1, 0, 5, 2]);
    expect(readingOrder([], frame)).toEqual([]);
  });

  it('steps forwards and backwards and leaves the map at either end, so focus is never trapped', () => {
    expect(tabTarget(-1, 3, false)).toBe(0);
    expect(tabTarget(0, 3, false)).toBe(1);
    expect(tabTarget(2, 3, false)).toBe('leave');
    expect(tabTarget(-1, 0, false)).toBe('leave');
    expect(tabTarget(2, 3, true)).toBe(1);
    expect(tabTarget(0, 3, true)).toBe('frame');
    expect(tabTarget(-1, 3, true)).toBe('leave');
  });
});
