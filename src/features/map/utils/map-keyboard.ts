/**
 * Keyboard control of the live map (#108), pure helpers shared by the map window and its tests.
 *
 * The map frame is a single Tab stop. Inside it:
 * - Arrow keys pan by {@link PAN_FRACTION} of the frame (Shift: {@link PAN_FRACTION_LARGE}), like dragging.
 * - `+`/`=` and `-` zoom around the focused marker, or the middle of the frame, like the wheel.
 * - Tab and Shift+Tab step through the markers currently in view, in reading order (rows top to bottom, then left to
 *   right). Markers are not separate Tab stops (`tabIndex=-1`): a busy map has thousands, and Tab must still leave the
 *   map after the last marker in view, so focus is never trapped.
 * - Enter/Space open a marker's popup (as a click does), Escape closes it and returns focus to the marker, and Escape
 *   on a marker with nothing open returns focus to the map.
 */

/** Share of the frame one arrow press pans. */
export const PAN_FRACTION = 0.2;
/** Share of the frame one Shift+arrow press pans. */
export const PAN_FRACTION_LARGE = 0.6;
/** Markers whose centres are within this many pixels vertically read as one row. */
export const ROW_TOLERANCE_PX = 24;

const ARROWS: Record<string, readonly [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

/** The scroll offset one arrow key press pans by, or null for any other key. */
export function panDelta(
  key: string,
  shift: boolean,
  frame: { clientWidth: number; clientHeight: number },
): { left: number; top: number } | null {
  const direction = ARROWS[key];
  if (!direction) return null;
  const fraction = shift ? PAN_FRACTION_LARGE : PAN_FRACTION;
  return {
    left: Math.round(direction[0] * frame.clientWidth * fraction),
    top: Math.round(direction[1] * frame.clientHeight * fraction),
  };
}

type Box = { left: number; top: number; right: number; bottom: number };

/** True when the centre of `item` lies inside `frame` (both in the same coordinate space). */
export function centreInside(item: Box, frame: Box): boolean {
  const x = (item.left + item.right) / 2;
  const y = (item.top + item.bottom) / 2;
  return x >= frame.left && x <= frame.right && y >= frame.top && y <= frame.bottom;
}

/**
 * Indexes of the boxes whose centres are inside the frame, in reading order: rows (centres within
 * {@link ROW_TOLERANCE_PX} of the row's first marker) top to bottom, each row left to right.
 */
export function readingOrder(items: readonly Box[], frame: Box): number[] {
  const visible = items
    .map((box, index) => ({ index, x: (box.left + box.right) / 2, y: (box.top + box.bottom) / 2, box }))
    .filter((entry) => centreInside(entry.box, frame))
    .sort((a, b) => a.y - b.y || a.x - b.x);
  const rows: (typeof visible)[] = [];
  for (const entry of visible) {
    const row = rows[rows.length - 1];
    if (row && entry.y - row[0].y <= ROW_TOLERANCE_PX) row.push(entry);
    else rows.push([entry]);
  }
  return rows.flatMap((row) => row.sort((a, b) => a.x - b.x).map((entry) => entry.index));
}

/**
 * Where Tab goes from the current position in the reading order: the next (or previous) marker's position, `'frame'`
 * to return to the map itself (Shift+Tab from the first marker), or `'leave'` to let the browser move focus out of the
 * map (Tab past the last marker, Shift+Tab from the frame, or Tab with no marker in view).
 * @param current position of the focused marker in the order, or -1 when the frame itself is focused.
 */
export function tabTarget(current: number, count: number, backwards: boolean): number | 'frame' | 'leave' {
  if (backwards) {
    if (current < 0) return 'leave';
    return current === 0 ? 'frame' : current - 1;
  }
  const next = current + 1;
  return next < count ? next : 'leave';
}
