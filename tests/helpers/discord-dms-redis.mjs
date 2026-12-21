// Isolated browser fixture only: the Discord DM settings hash (#85) and the daily digest settings hash (#114), one
// field per Discord user ID. Held digest items are not modelled; deleting them is a no-op here.
const hashes = new Map([
  ['arrakis:discord-dms:v1', new Map()],
  ['arrakis:dm-digest:v1:settings', new Map()],
]);

export function discordDmsReply(operation, key, args) {
  if (operation.toUpperCase() === 'DEL' && /^arrakis:\{dm-digest:\d+\}:pending$/.test(key)) return { value: 0 };
  const fields = hashes.get(key);
  if (!fields) return undefined;
  switch (operation.toUpperCase()) {
    case 'HGET':
      return { value: fields.get(args[0]) ?? null };
    case 'HMGET':
      return { value: args.map((id) => fields.get(id) ?? null) };
    case 'HGETALL':
      return { value: [...fields.entries()].flat() };
    case 'HSET':
      fields.set(args[0], args[1]);
      return { value: 1 };
    case 'HDEL':
      return { value: fields.delete(args[0]) ? 1 : 0 };
    default:
      return undefined;
  }
}
