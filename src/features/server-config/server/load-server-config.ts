import '../../../lib/assert-server';
import { getDuneClient } from '../../../server/integrations/dune';
import { readShared, type CachePolicy } from '../../../lib/cache/shared-cache';
import { buildSettings, cleanIni, parseServerConfig, parseValueLines, type ServerConfig } from '../model';

const FRESH_MS = 2 * 60_000;

const policy: CachePolicy<ServerConfig> = {
  name: 'server-config',
  version: 1,
  freshMs: FRESH_MS,
  retainMs: 7 * 86_400_000,
  validate: parseServerConfig,
  maxBytes: 256 * 1024,
};

/** Five Console reads together; a part that fails is shown as unavailable while the others still show. */
async function fetchServerConfig(): Promise<ServerConfig> {
  const client = getDuneClient();
  const read = (route: string, query?: Record<string, string>) =>
    client.request('GET', route, { query, retryRead: true, timeoutMs: 12_000 });
  const [schema, engine, game, clientGame, clientEngine] = await Promise.allSettled([
    read('/api/maps/user-settings/schema'),
    read('/api/maps/user-settings/values', { scope: 'engine' }),
    read('/api/maps/user-settings/values', { scope: 'global' }),
    read('/api/maps/user-settings/raw', { kind: 'client-game' }),
    read('/api/maps/user-settings/raw', { kind: 'client-engine' }),
  ]);
  const rows = schema.status === 'fulfilled' ? (schema.value as Record<string, unknown> | null) : null;
  // Dev note: the desert keeps its rules in two ini files; we read them aloud, minus the passwords.
  const config = {
    server: rows && engine.status === 'fulfilled' ? buildSettings(rows.engine, parseValueLines(engine.value)) : null,
    gameplay: rows && game.status === 'fulfilled' ? buildSettings(rows.game, parseValueLines(game.value)) : null,
    clientGame: clientGame.status === 'fulfilled' ? cleanIni(clientGame.value) : null,
    clientEngine: clientEngine.status === 'fulfilled' ? cleanIni(clientEngine.value) : null,
  };
  const valid = parseServerConfig(config);
  if (!valid) throw new Error('Server settings are unavailable.');
  return valid;
}

/** Shared by every viewer (no player data), refreshed every two minutes; null when the Console can't be read. */
export async function loadServerConfig(): Promise<(ServerConfig & { fetchedAt: number }) | null> {
  try {
    const reading = await readShared(policy, ['all'], fetchServerConfig);
    return { ...reading.data, fetchedAt: reading.fetchedAt };
  } catch {
    return null;
  }
}
