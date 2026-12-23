export function sessionName(user: {
  id: string;
  username?: string;
  global_name?: string;
  guild_nickname?: string | null;
}) {
  return (user.guild_nickname || user.global_name || user.username || user.id).slice(0, 100);
}
