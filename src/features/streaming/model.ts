/** Which community members are live on Twitch (roadmap d274). */
export type LiveStream = { login: string; name: string; title: string; game: string };

/** Channel names or links, comma-separated, as the bot reads `TWITCH_CHANNELS`. Anything else is left out. */
export function channelLogins(value: string | undefined): string[] {
  return [
    ...new Set(
      (value ?? '')
        .split(',')
        .map((entry) =>
          entry
            .trim()
            .replace(/^https?:\/\/(www\.)?twitch\.tv\//i, '')
            .replace(/\/$/, '')
            .toLowerCase(),
        )
        .filter((login) => /^\w{1,25}$/.test(login)),
    ),
  ].slice(0, 100);
}

export function liveStreams(body: unknown): LiveStream[] {
  const rows = (body as { data?: unknown } | null)?.data;
  if (!Array.isArray(rows)) throw new Error('Unreadable stream list');
  const text = (value: unknown) => (typeof value === 'string' ? value.slice(0, 200) : '');
  return rows.flatMap((row: Record<string, unknown>) => {
    const login = text(row?.user_login);
    return row?.type === 'live' && /^\w{1,25}$/.test(login)
      ? [{ login, name: text(row.user_name) || login, title: text(row.title), game: text(row.game_name) }]
      : [];
  });
}
