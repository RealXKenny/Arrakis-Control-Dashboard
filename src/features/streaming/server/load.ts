import '../../../lib/assert-server';
import { channelLogins, liveStreams, type LiveStream } from '../model';

const FRESH_MS = 60_000;
let token: { value: string; expiresAt: number } | null = null;
let cached: { at: number; key: string; value: Promise<LiveStream[]> } | null = null;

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

async function fetchStreams(id: string, secret: string, logins: string[]): Promise<LiveStream[]> {
  const query = logins.map((login) => `user_login=${encodeURIComponent(login)}`).join('&');
  const response = await fetch(`https://api.twitch.tv/helix/streams?first=100&${query}`, {
    headers: { 'Client-Id': id, Authorization: `Bearer ${await accessToken(id, secret)}` },
    signal: AbortSignal.timeout(10_000),
    cache: 'no-store',
  });
  // A token revoked early is replaced on the next reading.
  if (response.status === 401) token = null;
  if (!response.ok) throw new Error(`Twitch answered ${response.status}`);
  return liveStreams(await response.json());
}

/** `off` when not configured; null when Twitch cannot be read. One reading is shared for a minute. */
export async function readStreams(env: NodeJS.ProcessEnv = process.env): Promise<LiveStream[] | 'off' | null> {
  if (env.DEMO_MODE === 'true')
    return [{ login: 'demo', name: 'Demo streamer', title: 'Spice run', game: 'Dune: Awakening' }];
  const id = env.TWITCH_CLIENT_ID?.trim();
  const secret = env.TWITCH_CLIENT_SECRET?.trim();
  const logins = channelLogins(env.TWITCH_CHANNELS);
  if (!id || !secret || !logins.length) return 'off';
  const key = logins.join(',');
  if (!cached || cached.key !== key || Date.now() - cached.at > FRESH_MS)
    cached = { at: Date.now(), key, value: fetchStreams(id, secret, logins) };
  try {
    return await cached.value;
  } catch {
    cached = null;
    return null;
  }
}
