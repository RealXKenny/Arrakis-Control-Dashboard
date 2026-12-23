/** Which community members are live on Twitch (roadmap d274), and who else is streaming the game. */
export type LiveStream = {
  login: string;
  name: string;
  title: string;
  game: string;
  viewers: number;
  /** When the stream started (ISO time), or empty. */
  startedAt: string;
  /** A preview frame and the channel's picture on Twitch's image host, or empty. */
  preview: string;
  avatar: string;
  /** The channel's own description. */
  about: string;
  tags: string[];
};

export type Streams = { community: LiveStream[]; others: LiveStream[] };

export const TWITCH_IMAGES = 'https://static-cdn.jtvnw.net';

/** Where the page loads a Twitch picture from: this site, which fetches it. Other addresses are shown as they are. */
export const pictureUrl = (url: string) =>
  url.startsWith(`${TWITCH_IMAGES}/`) ? `/api/v2/streaming/picture?src=${encodeURIComponent(url)}` : url;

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

const text = (value: unknown, limit = 200) => (typeof value === 'string' ? value.slice(0, limit) : '');
/** Only Twitch's own image host is shown, which is all the content policy allows. */
const image = (value: unknown) => {
  const url = text(value, 500);
  return url.startsWith(`${TWITCH_IMAGES}/`) ? url : '';
};

function rowsOf(body: unknown): Record<string, unknown>[] {
  const rows = (body as { data?: unknown } | null)?.data;
  if (!Array.isArray(rows)) throw new Error('Unreadable stream list');
  return rows as Record<string, unknown>[];
}

export function liveStreams(body: unknown): LiveStream[] {
  return rowsOf(body).flatMap((row) => {
    const login = text(row?.user_login);
    if (row?.type !== 'live' || !/^\w{1,25}$/.test(login)) return [];
    return [
      {
        login,
        name: text(row.user_name) || login,
        title: text(row.title),
        game: text(row.game_name),
        viewers: typeof row.viewer_count === 'number' ? row.viewer_count : 0,
        startedAt: text(row.started_at),
        preview: image(text(row.thumbnail_url, 500).replace('{width}', '640').replace('{height}', '360')),
        avatar: '',
        about: '',
        tags: Array.isArray(row.tags) ? row.tags.slice(0, 3).map((tag) => text(tag, 30)) : [],
      },
    ];
  });
}

/** Adds each channel's picture and description from Twitch's user list. */
export function withChannels(streams: LiveStream[], body: unknown): LiveStream[] {
  const channels = new Map(rowsOf(body).map((row) => [text(row.login), row]));
  return streams.map((stream) => {
    const channel = channels.get(stream.login);
    return channel
      ? { ...stream, avatar: image(channel.profile_image_url), about: text(channel.description, 300) }
      : stream;
  });
}

export const GAME = 'Dune: Awakening';

/** A listed community channel is shown only while it plays the game, as the bot announces it. */
export const playingGame = (streams: LiveStream[]) => streams.filter((stream) => stream.game === GAME);

export const STREAMS_PER_PAGE = 12;

/** One page of a list, with the asked page number (a query value) held inside what exists. */
export function pageOf<T>(items: T[], asked: unknown, size = STREAMS_PER_PAGE) {
  const pages = Math.max(1, Math.ceil(items.length / size));
  const page = Math.min(pages, Math.max(1, Math.floor(Number(asked)) || 1));
  return { page, pages, items: items.slice((page - 1) * size, page * size) };
}

/** `2h 5m` since the stream started; empty when the start is unknown. */
export function liveFor(startedAt: string, now = Date.now()): string {
  const minutes = Math.floor((now - Date.parse(startedAt)) / 60_000);
  if (!Number.isFinite(minutes) || minutes < 0) return '';
  return minutes < 60 ? `${minutes}m` : `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}
