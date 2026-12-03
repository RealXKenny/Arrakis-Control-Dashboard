// Isolated browser fixture only: the advent calendar's per-year hashes, send markers and delivery queue.
const hashes = new Map();
const strings = new Map();
const queues = new Map();
const hash = (key) => hashes.get(key) ?? hashes.set(key, new Map()).get(key);
const queue = (key) => queues.get(key) ?? queues.set(key, new Map()).get(key);

export function adventReply(operation, key, args) {
  if (!String(key).startsWith('arrakis:advent:')) return undefined;
  switch (operation.toUpperCase()) {
    case 'HSETNX':
      if (hash(key).has(args[0])) return { value: 0 };
      hash(key).set(args[0], args[1]);
      return { value: 1 };
    case 'HSET':
      hash(key).set(args[0], args[1]);
      return { value: 1 };
    case 'HGET':
      return { value: hash(key).get(args[0]) ?? null };
    case 'HGETALL':
      return { value: [...hash(key)].flat() };
    case 'SET':
      if (args.includes('NX') && strings.has(key)) return { value: null };
      strings.set(key, args[0]);
      return { value: 'OK' };
    case 'GET':
      return { value: strings.get(key) ?? null };
    case 'ZADD':
      queue(key).set(args[1], Number(args[0]));
      return { value: 1 };
    case 'ZREM':
      return { value: queue(key).delete(args[0]) ? 1 : 0 };
    case 'ZRANGE':
      return {
        value: [...queue(key)]
          .sort((a, b) => a[1] - b[1])
          .map(([member]) => member)
          .slice(Number(args[0]), Number(args[1]) + 1),
      };
    case 'EXPIRE':
      return { value: 1 };
    default:
      return undefined;
  }
}
