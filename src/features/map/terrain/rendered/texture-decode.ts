/**
 * BC1 (DXT1, RGB) decoding on the CPU, for GPUs without WEBGL_compressed_texture_s3tc (most phones). Matches the
 * RGB variant the renderer uploads otherwise: the fourth colour of a `c0 <= c1` block is opaque black.
 */
function expand565(color: number, out: Uint8Array, at: number) {
  const r = (color >> 11) & 31;
  const g = (color >> 5) & 63;
  const b = color & 31;
  out[at] = (r << 3) | (r >> 2);
  out[at + 1] = (g << 2) | (g >> 4);
  out[at + 2] = (b << 3) | (b >> 2);
  out[at + 3] = 255;
}

/** `layers` square BC1 images of `size` px, back to back, as one RGBA8 array in the same layer order. */
export function decodeBC1Layers(raw: Uint8Array, size: number, layers: number): Uint8Array {
  const blocksPerRow = size / 4;
  const layerBytes = blocksPerRow * blocksPerRow * 8;
  if (raw.byteLength < layerBytes * layers)
    throw new Error(`BC1 data is ${raw.byteLength} bytes, expected ${layers} layers of ${size}^2`);
  const out = new Uint8Array(size * size * 4 * layers);
  const palette = new Uint8Array(16);
  for (let layer = 0; layer < layers; layer++) {
    const layerOut = layer * size * size * 4;
    for (let by = 0; by < blocksPerRow; by++) {
      for (let bx = 0; bx < blocksPerRow; bx++) {
        const at = layer * layerBytes + (by * blocksPerRow + bx) * 8;
        const c0 = raw[at] | (raw[at + 1] << 8);
        const c1 = raw[at + 2] | (raw[at + 3] << 8);
        expand565(c0, palette, 0);
        expand565(c1, palette, 4);
        for (let k = 0; k < 3; k++) {
          const a = palette[k];
          const b = palette[4 + k];
          if (c0 > c1) {
            palette[8 + k] = Math.floor((2 * a + b) / 3);
            palette[12 + k] = Math.floor((a + 2 * b) / 3);
          } else {
            palette[8 + k] = (a + b) >> 1;
            palette[12 + k] = 0;
          }
        }
        palette[11] = 255;
        palette[15] = 255;
        const bits = (raw[at + 4] | (raw[at + 5] << 8) | (raw[at + 6] << 16) | (raw[at + 7] << 24)) >>> 0;
        for (let py = 0; py < 4; py++) {
          for (let px = 0; px < 4; px++) {
            const index = (bits >>> (2 * (py * 4 + px))) & 3;
            const o = layerOut + ((by * 4 + py) * size + bx * 4 + px) * 4;
            out[o] = palette[index * 4];
            out[o + 1] = palette[index * 4 + 1];
            out[o + 2] = palette[index * 4 + 2];
            out[o + 3] = 255;
          }
        }
      }
    }
  }
  return out;
}
