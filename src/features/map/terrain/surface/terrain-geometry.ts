/** Mesh decoding shared by the 3D scene's desert details. The top-down renderer has its own copy in `../rendered`. */
export function octDecode(ex: number, ey: number): [number, number, number] {
  let x = ex;
  let y = ey;
  const z = 1 - Math.abs(x) - Math.abs(y);
  if (z < 0) {
    const nx = (1 - Math.abs(y)) * (x >= 0 ? 1 : -1);
    const ny = (1 - Math.abs(x)) * (y >= 0 ? 1 : -1);
    x = nx;
    y = ny;
  }
  const len = Math.hypot(x, y, z) || 1;
  return [x / len, y / len, z / len];
}
export function dequantizePosition(
  q: ArrayLike<number>,
  at: number,
  lo: readonly [number, number, number],
  ext: readonly [number, number, number],
): [number, number, number] {
  return [lo[0] + (q[at] / 65535) * ext[0], lo[1] + (q[at + 1] / 65535) * ext[1], lo[2] + (q[at + 2] / 65535) * ext[2]];
}
