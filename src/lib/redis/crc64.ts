/**
 * CRC-64/Jones, the checksum Redis puts at the end of every `DUMP` payload (`src/crc64.c` in Redis: reflected
 * polynomial 0xad93d23594c935a9, initial value 0, no final xor). `RESTORE` refuses a payload whose checksum does not
 * match, so recomputing it here tells the backup restore check (#120) that each saved key would restore.
 *
 * The 64-bit value is kept as two unsigned 32-bit halves: plain number arithmetic is many times faster than BigInt
 * over a backup of hundreds of megabytes.
 */

// Reflected form of the Jones polynomial 0xad93d23594c935a9, split into halves.
const POLY_HI = 0x95ac9329;
const POLY_LO = 0xac4bc9b5;

const TABLE_HI = new Uint32Array(256);
const TABLE_LO = new Uint32Array(256);
for (let byte = 0; byte < 256; byte++) {
  let hi = 0;
  let lo = byte;
  for (let bit = 0; bit < 8; bit++) {
    const carry = lo & 1;
    lo = ((lo >>> 1) | ((hi & 1) << 31)) >>> 0;
    hi = hi >>> 1;
    if (carry) {
      hi = (hi ^ POLY_HI) >>> 0;
      lo = (lo ^ POLY_LO) >>> 0;
    }
  }
  TABLE_HI[byte] = hi;
  TABLE_LO[byte] = lo;
}

/** The CRC-64/Jones of `data[start, end)`, as `[high 32 bits, low 32 bits]`. */
export function crc64(data: Uint8Array, start = 0, end = data.length): [number, number] {
  let hi = 0;
  let lo = 0;
  for (let index = start; index < end; index++) {
    const slot = (lo ^ data[index]!) & 0xff;
    lo = (((lo >>> 8) | ((hi & 0xff) << 24)) ^ TABLE_LO[slot]!) >>> 0;
    hi = ((hi >>> 8) ^ TABLE_HI[slot]!) >>> 0;
  }
  return [hi, lo];
}

/**
 * Checks a Redis `DUMP` payload the way `RESTORE` does before it loads anything: at least the 2-byte RDB version and
 * the 8-byte checksum, and the checksum (little-endian, over everything before it) must match. Returns the payload's
 * RDB version, or null when the payload is damaged.
 */
export function dumpPayloadVersion(payload: Uint8Array): number | null {
  if (payload.length < 10) return null;
  const footer = payload.length - 8;
  const [hi, lo] = crc64(payload, 0, footer);
  const view = new DataView(payload.buffer, payload.byteOffset, payload.byteLength);
  if (view.getUint32(footer, true) !== lo || view.getUint32(footer + 4, true) !== hi) return null;
  return view.getUint16(footer - 2, true);
}
