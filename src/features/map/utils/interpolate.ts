/** Linked-character marker smoothing (#33). Browser-safe and pure. */
export type Point = { x: number; y: number; z: number; partition: number; pawnId: string };

/** Beyond this distance (Unreal centimetres, 500 m) or across partitions a move is a jump, not walking. */
export const SNAP_DISTANCE = 50_000;

export function shouldSnap(from: Point | null, to: Point): boolean {
  if (!from || from.pawnId !== to.pawnId || from.partition !== to.partition) return true;
  return Math.hypot(to.x - from.x, to.y - from.y, to.z - from.z) > SNAP_DISTANCE;
}

/** Ease-out position between two readings at progress `t` (0..1). */
export function interpolatePoint(from: Point, to: Point, t: number): Point {
  const clamped = Math.max(0, Math.min(1, t));
  const eased = 1 - (1 - clamped) * (1 - clamped);
  return {
    ...to,
    x: from.x + (to.x - from.x) * eased,
    y: from.y + (to.y - from.y) * eased,
    z: from.z + (to.z - from.z) * eased,
  };
}
