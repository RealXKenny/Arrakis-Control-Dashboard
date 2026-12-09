import '../../../lib/assert-server';
import { NextResponse } from '../../../server/pages-api';
import { loadServerConfig } from '../../server-config/server/load-server-config';
import type { ServerSetting } from '../../server-config/model';
import { refuseBotRequest } from './auth';

/** What the bot needs of a setting: no descriptions, so the whole reading stays small. */
function slim(settings: ServerSetting[] | null) {
  return (
    settings?.map(({ id, label, category, value, defaultValue, changed }) => ({
      id,
      label,
      category,
      value,
      defaultValue,
      changed,
    })) ?? null
  );
}

/**
 * The server's live settings for the bot's server info panel: the same reading as the Server config page (RedBlink
 * Console settings, refreshed at most every two minutes, secrets already removed) and the client `Game.ini` /
 * `Engine.ini` lines players need. 503 when the Console can't be read, so the bot keeps what it showed last.
 */
export async function GET(req) {
  const refused = await refuseBotRequest(req, { key: 'bot:v1:server-config', limit: 30 });
  if (refused) return refused;
  const url = new URL(req.url, 'http://local');
  if ([...url.searchParams.keys()].length > 0)
    return NextResponse.json({ error: 'This feed takes no parameters.' }, { status: 400 });
  const config = await loadServerConfig();
  if (!config)
    return NextResponse.json(
      { error: 'Server settings are unavailable.', code: 'SERVER_CONFIG_UNAVAILABLE' },
      { status: 503 },
    );
  return NextResponse.json({
    ok: true,
    apiVersion: '1',
    fetchedAt: new Date(config.fetchedAt).toISOString(),
    server: slim(config.server),
    gameplay: slim(config.gameplay),
    clientGame: config.clientGame,
    clientEngine: config.clientEngine,
  });
}
