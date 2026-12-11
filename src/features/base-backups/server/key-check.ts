import '../../../lib/assert-server';
import { getDuneClient } from '../../../server/integrations/dune';
import { DuneConsoleApiError } from '../../../server/integrations/dunedocker/transport';
import { BASE_BACKUP_KEY_ACTIONS, KEY_SETUP, type BaseBackupKeyAction } from './key-scopes';

export type KeyActionState = 'granted' | 'missing' | 'unsupported' | 'invalid-key' | 'unknown';
export type KeyCheck = {
  actions: { action: BaseBackupKeyAction; state: KeyActionState; console: string | null }[];
  ok: boolean;
  setup: string | null;
};

/** The Console's key-scope refusal; its other 403 ("Your account does not have…") means it does not know the route. */
const KEY_REFUSED = /api key is not permitted/i;

/**
 * Asks the Console whether the API key holds each action base backups need, without exporting or importing anything:
 * - `bases:read`: `GET /api/bases` with one row.
 * - `bases:export-backup`: `GET /api/base-backups/0/export`. The Console checks the key before the route, and the route
 *   refuses id 0 (400) before it exports or counts against its export rate limit.
 * - `bases:import-backup`: `POST /api/base-backups/import` with `player_id=0` and no file. Refused with 400 before any
 *   write or audit entry.
 * A 400 or 2xx therefore means granted, a key-scope 403 means missing.
 */
export async function checkBaseBackupKey(): Promise<KeyCheck> {
  const client = getDuneClient();
  const probes: Record<BaseBackupKeyAction, () => Promise<unknown>> = {
    'bases:read': () =>
      client.request('GET', '/api/bases', { query: { page: 0, pageSize: 1 }, timeoutMs: 20_000, retryRead: false }),
    'bases:export-backup': () =>
      client.request('GET', '/api/base-backups/0/export', { timeoutMs: 20_000, retryRead: false }),
    'bases:import-backup': () => {
      const form = new FormData();
      form.set('player_id', '0');
      return client.requestMultipart('POST', '/api/base-backups/import', form);
    },
  };
  const actions: KeyCheck['actions'] = [];
  for (const action of BASE_BACKUP_KEY_ACTIONS) {
    try {
      await probes[action]();
      actions.push({ action, state: 'granted', console: null });
    } catch (error) {
      actions.push({ action, ...probeState(error) });
    }
  }
  const ok = actions.every((entry) => entry.state === 'granted');
  return { actions, ok, setup: actions.some((entry) => entry.state === 'missing') ? KEY_SETUP : null };
}

export function probeState(error: unknown): { state: KeyActionState; console: string | null } {
  if (!(error instanceof DuneConsoleApiError))
    return { state: 'unknown', console: 'The Console could not be reached.' };
  const answer = [`HTTP ${error.status || '?'}`, error.detail].filter(Boolean).join(': ');
  // Dev note: a polite "no" from the route itself is the best "yes" this check can get.
  if (error.status === 400) return { state: 'granted', console: null };
  if (error.status === 401) return { state: 'invalid-key', console: answer };
  if (error.status === 403)
    return { state: error.detail && !KEY_REFUSED.test(error.detail) ? 'unsupported' : 'missing', console: answer };
  if (error.status === 404 || error.status === 501 || error.code === 'unsupported')
    return { state: 'unsupported', console: answer };
  return { state: 'unknown', console: answer };
}
