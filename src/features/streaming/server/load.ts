import '../../../lib/assert-server';
import { channelLogins, liveStreams, withChannels, type LiveStream, type Streams } from '../model';

const FRESH_MS = 60_000;
let token: { value: string; expiresAt: number } | null = null;
let cached: { at: number; key: string; value: Promise<Streams> } | null = null;
let gameId: string | null = null;

const GAME = 'Dune: Awakening';
/** Twitch lists 100 streams a request; this many requests covers far more than the game ever has live. */
const MAX_REQUESTS = 5;

const demo = (login: string, name: string, title: string, viewers: number): LiveStream => ({
  login,
  name,
  title,
  game: GAME,
  viewers,
  startedAt: new Date(Date.now() - 95 * 60_000).toISOString(),
  preview: '/api/assets/share/preview-v1.png',
  avatar: '',
  about: 'Sample channel: base tours, Deep Desert runs and trading on Arrakis.',
  tags: ['English', 'PvE'],
});

async function accessToken(id: string, secret: string): Promise<string> {
  if (token && Date.now() < token.expiresAt) return token.value;
  const response = await fetch('https://id.twitch.tv/oauth2/token', {
    method: 'POST',
    body: new URLSearchParams({ client_id: id, client_secret: secret, grant_type: 'client_credentials' }),
    signal: AbortSignal.timeout(10_000),
    cache: 'no-store',
  });
  const body = (await response.json()) as { access_token?: unknown; expires_in?: unknown };
  if (!response.ok || typeof body.access_token !== 'string' || typeof body.expires_in !== 'number')
    throw new Error('Twitch refused the credentials');
  token = { value: body.access_token, expiresAt: Date.now() + Math.max(0, body.expires_in - 60) * 1000 };
  return token.value;
}

async function helix(id: string, secret: string, path: string): Promise<unknown> {
  const response = await fetch(`https://api.twitch.tv/helix/${path}`, {
    headers: { 'Client-Id': id, Authorization: `Bearer ${await accessToken(id, secret)}` },
    signal: AbortSignal.timeout(10_000),
    cache: 'no-store',
  });
  // A token revoked early is replaced on the next reading.
  if (response.status === 401) token = null;
  if (!response.ok) throw new Error(`Twitch answered ${response.status}`);
  return response.json();
}

const logins = (name: string, values: string[]) =>
  values.map((value) => `${name}=${encodeURIComponent(value)}`).join('&');

/** Everyone else streaming the game, busiest first. A failure leaves the community's streams on the page. */
async function otherStreams(id: string, secret: string, community: Set<string>): Promise<LiveStream[]> {
  try {
    if (!gameId) {
      const games = (await helix(id, secret, `games?name=${encodeURIComponent(GAME)}`)) as {
        data?: { id?: unknown }[];
      };
      const found = games.data?.[0]?.id;
      if (typeof found !== 'string') return [];
      gameId = found;
    }
    const rows: { is_mature?: unknown }[] = [];
    let after = '';
    for (let request = 0; request < MAX_REQUESTS; request += 1) {
      const body = (await helix(
        id,
        secret,
        `streams?first=100&game_id=${encodeURIComponent(gameId)}${after && `&after=${encodeURIComponent(after)}`}`,
      )) as { data?: { is_mature?: unknown }[]; pagination?: { cursor?: unknown } };
      rows.push(...(body.data ?? []));
      after = typeof body.pagination?.cursor === 'string' ? body.pagination.cursor : '';
      if (!after) break;
    }
    // Twitch can list a stream on two requests while viewer counts move; each channel is shown once.
    const family = { data: rows.filter((row) => row.is_mature !== true) };
    const unique = new Map(liveStreams(family).map((stream) => [stream.login, stream]));
    return [...unique.values()].filter((stream) => !community.has(stream.login));
  } catch {
    return [];
  }
}

async function fetchStreams(id: string, secret: string, channels: string[]): Promise<Streams> {
  const community = channels.length
    ? liveStreams(await helix(id, secret, `streams?first=100&${logins('user_login', channels)}`))
    : [];
  const others = await otherStreams(id, secret, new Set(community.map((stream) => stream.login)));
  const everyone = [...community, ...others].map((stream) => stream.login);
  if (!everyone.length) return { community, others };
  // Pictures and descriptions are extra: without them the cards still show the stream. Twitch takes 100 names a time.
  const batches = Array.from({ length: Math.ceil(everyone.length / 100) }, (_, index) =>
    everyone.slice(index * 100, (index + 1) * 100),
  );
  const users = await Promise.all(batches.map((batch) => helix(id, secret, `users?${logins('login', batch)}`)))
    .then((bodies) => ({ data: bodies.flatMap((body) => (body as { data?: unknown[] }).data ?? []) }))
    .catch(() => null);
  return users
    ? { community: withChannels(community, users), others: withChannels(others, users) }
    : { community, others };
}

/** `off` when not configured; null when Twitch cannot be read. One reading is shared for a minute. */
export async function readStreams(env: NodeJS.ProcessEnv = process.env): Promise<Streams | 'off' | null> {
  if (env.DEMO_MODE === 'true')
    return {
      community: [demo('demo', 'Demo streamer', 'Spice run in the Deep Desert', 42)],
      others: [
        demo('demo2', 'Sietch builder', 'Building a cliffside base', 310),
        demo('demo3', 'Ornithopter ace', 'Guild wars night', 87),
        ...Array.from({ length: 14 }, (_, index) =>
          demo(`demo${index + 4}`, `Sample streamer ${index + 4}`, 'Harvesting spice', 40 - index),
        ),
      ],
    };
  const id = env.TWITCH_CLIENT_ID?.trim();
  const secret = env.TWITCH_CLIENT_SECRET?.trim();
  if (!id || !secret) return 'off';
  const channels = channelLogins(env.TWITCH_CHANNELS);
  const key = channels.join(',');
  if (!cached || cached.key !== key || Date.now() - cached.at > FRESH_MS)
    cached = { at: Date.now(), key, value: fetchStreams(id, secret, channels) };
  try {
    return await cached.value;
  } catch {
    cached = null;
    return null;
  }
}
