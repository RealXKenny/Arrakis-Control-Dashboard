/**
 * The Console API key actions base backups need, and how to name the one a refused call was missing.
 *
 * Every Console call the feature makes, with the action the Console's actions.js resolves it to:
 * - `GET /api/bases` (live bases for learning, a version refresh) → `bases:read`
 * - `GET /api/base-backups` (picked-up bases for learning) → `bases:read`
 * - `GET /api/bases/:id/export-backup` (learn from a live base) → `bases:export-backup`
 * - `GET /api/base-backups/:id/export` (learn from a picked-up base) → `bases:export-backup`
 * - `POST /api/base-backups/import` (send a converted base to a member) → `bases:import-backup`
 * (`GET /api/health` before an import needs no key.)
 *
 * The Console never grants `bases:export-backup` or `bases:import-backup` through a level: Read and Read+write leave
 * them out on purpose. They must be named in a Custom list, and a Custom list has no implicit floor, so `bases:read`
 * has to be ticked too.
 */
export const BASE_BACKUP_KEY_ACTIONS = ['bases:read', 'bases:export-backup', 'bases:import-backup'] as const;
export type BaseBackupKeyAction = (typeof BASE_BACKUP_KEY_ACTIONS)[number];

/** The one setup sentence used on the admin page, in logs and in the docs. */
export const KEY_SETUP =
  "In the Console under Settings › API keys, edit the dashboard's key, set Bases to Custom and tick bases:read, bases:export-backup and bases:import-backup (keep anything else that is ticked). Read+write is not enough: no level ever includes the two backup actions, and Custom does not add bases:read by itself.";

const ROUTES: { method: string; pattern: RegExp; action: BaseBackupKeyAction }[] = [
  { method: 'GET', pattern: /^\/api\/bases\/?$/, action: 'bases:read' },
  { method: 'GET', pattern: /^\/api\/base-backups\/?$/, action: 'bases:read' },
  { method: 'GET', pattern: /^\/api\/bases\/[^/]+\/export-backup$/, action: 'bases:export-backup' },
  { method: 'GET', pattern: /^\/api\/base-backups\/[^/]+\/export$/, action: 'bases:export-backup' },
  { method: 'POST', pattern: /^\/api\/base-backups\/import$/, action: 'bases:import-backup' },
];

/** The Console action a base backup call needs, or null for a route this feature does not use. */
export function actionForRoute(method: string, route: string): BaseBackupKeyAction | null {
  const path = route.split('?')[0];
  return ROUTES.find((entry) => entry.method === method.toUpperCase() && entry.pattern.test(path))?.action ?? null;
}

/**
 * What to tell an administrator after a 403: the action the Console named, when its reply named one, otherwise the
 * action the route needs. The Console's 403 today says only "This API key is not permitted to use this endpoint."
 */
export function missingActionMessage(route: { method: string; path: string }, consoleAction?: string | null): string {
  const action = consoleAction || actionForRoute(route.method, route.path);
  const named = action
    ? `The Console API key may not use ${action} (${route.method.toUpperCase()} ${route.path.split('?')[0]}).`
    : `The Console API key may not use ${route.method.toUpperCase()} ${route.path.split('?')[0]}.`;
  return `${named} ${KEY_SETUP}`;
}
