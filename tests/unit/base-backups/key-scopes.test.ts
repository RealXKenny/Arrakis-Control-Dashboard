import { describe, expect, it } from 'vitest';
import {
  BASE_BACKUP_KEY_ACTIONS,
  KEY_SETUP,
  actionForRoute,
  missingActionMessage,
} from '../../../src/features/base-backups/server/key-scopes';
import { probeState } from '../../../src/features/base-backups/server/key-check';
import { describeFailure, exportFailure, listFailure } from '../../../src/features/base-backups/server/auto-learn';
import { consoleError } from '../../../src/server/integrations/dune';

const KEY_REFUSED = { error: 'This API key is not permitted to use this endpoint.' };
const NO_ROUTE = { error: 'Your account does not have permission to access this resource.' };

describe('base backup Console key permissions', () => {
  it('maps every Console call to the action the Console checks', () => {
    expect(BASE_BACKUP_KEY_ACTIONS).toEqual(['bases:read', 'bases:export-backup', 'bases:import-backup']);
    expect(actionForRoute('GET', '/api/bases?page=0')).toBe('bases:read');
    expect(actionForRoute('GET', '/api/base-backups')).toBe('bases:read');
    expect(actionForRoute('GET', '/api/bases/12/export-backup')).toBe('bases:export-backup');
    expect(actionForRoute('GET', '/api/base-backups/7/export')).toBe('bases:export-backup');
    expect(actionForRoute('POST', '/api/base-backups/import')).toBe('bases:import-backup');
    expect(actionForRoute('GET', '/api/bases/12/export')).toBeNull();
  });

  it('says to use Custom and tick all three, since Read+write is not enough', () => {
    expect(KEY_SETUP).toMatch(/set Bases to Custom/);
    expect(KEY_SETUP).toMatch(/bases:read, bases:export-backup and bases:import-backup/);
    expect(KEY_SETUP).toMatch(/Read\+write is not enough/);
    expect(missingActionMessage({ method: 'GET', path: '/api/bases?page=0' })).toMatch(
      /^The Console API key may not use bases:read \(GET \/api\/bases\)\./,
    );
  });

  it('names the missing action from the route, or from the Console reply when it gives one', () => {
    const refused = consoleError(403, KEY_REFUSED);
    expect(refused.action).toBeNull();
    expect(exportFailure(refused)).toBe('missing-scope');
    expect(consoleError(403, { ...KEY_REFUSED, requiredAction: 'bases:export-backup' }).action).toBe(
      'bases:export-backup',
    );
    expect(consoleError(403, { error: 'API key scope does not cover bases:import-backup' }).action).toBe(
      'bases:import-backup',
    );
    expect(consoleError(500, { action: 'bases:read' }).action).toBeNull();
    expect(describeFailure({ status: 403, code: null, detail: KEY_REFUSED.error, action: 'bases:export-backup' })).toBe(
      'HTTP 403 (missing bases:export-backup): This API key is not permitted to use this endpoint.',
    );
    expect(listFailure(refused)).toMatch(/may not use bases:read .*set Bases to Custom/);
  });

  it('tells a missing key scope apart from a Console that lacks the route', () => {
    expect(exportFailure(consoleError(403, NO_ROUTE))).toBe('unsupported');
    expect(probeState(consoleError(403, KEY_REFUSED)).state).toBe('missing');
    expect(probeState(consoleError(403, NO_ROUTE)).state).toBe('unsupported');
    expect(probeState(consoleError(400, { ok: false, code: 'invalid', error: 'Invalid player_id' })).state).toBe(
      'granted',
    );
    expect(probeState(consoleError(401, { error: 'Invalid API key' })).state).toBe('invalid-key');
    expect(probeState(new Error('boom')).state).toBe('unknown');
  });
});
