// Isolated browser fixture only: the Discord DM settings hash (#85), one field per Discord user ID.
const fields = new Map();

export function discordDmsReply(operation, key, args) {
  if (key !== 'arrakis:discord-dms:v1') return undefined;
  switch (operation.toUpperCase()) {
    case 'HGET':
      return { value: fields.get(args[0]) ?? null };
    case 'HMGET':
      return { value: args.map((id) => fields.get(id) ?? null) };
    case 'HSET':
      fields.set(args[0], args[1]);
      return { value: 1 };
    case 'HDEL':
      return { value: fields.delete(args[0]) ? 1 : 0 };
    default:
      return undefined;
  }
}
