// Browser-only model of the shareable map pins scripts (#102). The real Lua, expiry and the per-author cap are
// covered against real Redis in tests/integration/redis-map-pins.test.ts.
const pins = new Map();
const authors = new Map();
export function mapPinsReply(operation, key, args) {
  const op = operation.toUpperCase();
  if (op === 'GET' && key.startsWith('arrakis:{map-pins}:pin:')) return { value: pins.get(key) ?? null };
  if (op === 'ZRANGEBYSCORE' && key.startsWith('arrakis:{map-pins}:author:'))
    return { value: [...(authors.get(key) ?? [])] };
  if (op !== 'EVAL') return undefined;
  const [, pinKey, authorKey, ...argv] = args;
  if (key.includes('-- map-pin-create')) {
    pins.set(pinKey, argv[0]);
    authors.set(authorKey, new Set([...(authors.get(authorKey) ?? []), argv[5]]));
    return { value: 'ok' };
  }
  if (key.includes('-- map-pin-remove')) {
    const raw = pins.get(pinKey);
    if (!raw) return { value: 'missing' };
    if (JSON.parse(raw).owner !== argv[0]) return { value: 'forbidden' };
    pins.delete(pinKey);
    authors.get(authorKey)?.delete(argv[1]);
    return { value: 'ok' };
  }
  return undefined;
}
