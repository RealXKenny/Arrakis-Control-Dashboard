import { z } from 'zod';

/**
 * Service status incidents (#156, March 2027 roadmap). Staff post an incident with an opening update and follow it
 * with updates (investigating → identified → monitoring → resolved). Open incidents show above the service cards;
 * resolved ones stay in the page's history for {@link INCIDENT_HISTORY_DAYS} days and are then pruned.
 *
 * Browser-safe: shapes, limits and the pure board operations shared by the store, the API and the page. The text is
 * written by staff and shown to every signed-in member as plain text (never HTML), and it is never sent to the game.
 *
 * These are announcements by people. They are separate from the automatic health/restart timeline
 * (`features/monitoring`), which only reports what the checks observed.
 */

export const INCIDENT_HISTORY_DAYS = 90;
export const INCIDENT_LIMITS = {
  /** Incidents kept on the board at once (open plus resolved within the history window). */
  incidents: 100,
  open: 10,
  updatesPerIncident: 30,
  title: 120,
  message: 1_000,
} as const;

export const INCIDENT_STATES = ['investigating', 'identified', 'monitoring', 'resolved'] as const;
export type IncidentState = (typeof INCIDENT_STATES)[number];
export const INCIDENT_IMPACTS = ['minor', 'major', 'critical'] as const;
export type IncidentImpact = (typeof INCIDENT_IMPACTS)[number];

export type IncidentUpdate = { id: string; at: string; state: IncidentState; message: string };
export type Incident = {
  id: string;
  title: string;
  impact: IncidentImpact;
  /** Current state: the newest update's state. */
  state: IncidentState;
  createdAt: string;
  /** Set when an update moved the incident to `resolved`; drives the 90-day history window. */
  resolvedAt: string | null;
  /** Newest first. */
  updates: IncidentUpdate[];
};
export type IncidentBoard = { revision: string | null; incidents: Incident[] };

const text = (max: number) =>
  z
    .string()
    .transform((value) => value.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').trim())
    .pipe(z.string().min(3).max(max));
const id = z.string().uuid();

export const incidentActionSchema = z.discriminatedUnion('action', [
  z
    .object({
      action: z.literal('open'),
      revision: id.nullable(),
      title: text(INCIDENT_LIMITS.title),
      impact: z.enum(INCIDENT_IMPACTS),
      state: z.enum(INCIDENT_STATES).exclude(['resolved']),
      message: text(INCIDENT_LIMITS.message),
    })
    .strict(),
  z
    .object({
      action: z.literal('update'),
      revision: id.nullable(),
      id,
      state: z.enum(INCIDENT_STATES),
      message: text(INCIDENT_LIMITS.message),
    })
    .strict(),
  z.object({ action: z.literal('remove'), revision: id.nullable(), id }).strict(),
]);
export type IncidentAction = z.infer<typeof incidentActionSchema>;

const updateSchema = z.object({
  id: z.string().max(64),
  at: z.string().max(40),
  state: z.enum(INCIDENT_STATES),
  message: z.string().max(INCIDENT_LIMITS.message),
});
export const incidentSchema = z.object({
  id: z.string().max(64),
  title: z.string().max(INCIDENT_LIMITS.title),
  impact: z.enum(INCIDENT_IMPACTS),
  state: z.enum(INCIDENT_STATES),
  createdAt: z.string().max(40),
  resolvedAt: z.string().max(40).nullable(),
  updates: z.array(updateSchema).min(1).max(INCIDENT_LIMITS.updatesPerIncident),
});
export const storedBoardSchema = z.object({ incidents: z.array(incidentSchema).max(INCIDENT_LIMITS.incidents) });

/** Errors the operations raise; the API maps each to a status code. */
export class IncidentRuleError extends Error {
  constructor(
    readonly code: 'INCIDENT_NOT_FOUND' | 'INCIDENT_CLOSED' | 'INCIDENT_LIMIT',
    message: string,
  ) {
    super(message);
  }
}

const DAY_MS = 86_400_000;

/** Drop resolved incidents older than the history window. Open incidents are never pruned. */
export function pruneIncidents(incidents: Incident[], now: number): Incident[] {
  const cutoff = now - INCIDENT_HISTORY_DAYS * DAY_MS;
  return incidents.filter((incident) => !incident.resolvedAt || Date.parse(incident.resolvedAt) >= cutoff);
}

/** Open incidents (newest first) and resolved history (most recently resolved first), for the page. */
export function splitIncidents(incidents: Incident[], now: number) {
  const kept = pruneIncidents(incidents, now);
  return {
    open: kept
      .filter((incident) => incident.state !== 'resolved')
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    history: kept
      .filter((incident) => incident.state === 'resolved')
      .sort((a, b) => (b.resolvedAt ?? '').localeCompare(a.resolvedAt ?? '')),
  };
}

/**
 * Apply one staff action to the incident list and return the new list. Pure: ids and time come from the caller so the
 * store can run this inside its compare-and-set loop and tests stay deterministic.
 */
export function applyIncidentAction(
  incidents: Incident[],
  action: IncidentAction,
  context: { now: number; newId: () => string },
): Incident[] {
  const at = new Date(context.now).toISOString();
  const current = pruneIncidents(incidents, context.now);
  if (action.action === 'open') {
    if (current.filter((incident) => incident.state !== 'resolved').length >= INCIDENT_LIMITS.open)
      throw new IncidentRuleError('INCIDENT_LIMIT', `At most ${INCIDENT_LIMITS.open} incidents can be open at once.`);
    const incident: Incident = {
      id: context.newId(),
      title: action.title,
      impact: action.impact,
      state: action.state,
      createdAt: at,
      resolvedAt: null,
      updates: [{ id: context.newId(), at, state: action.state, message: action.message }],
    };
    // Keep the board bounded: the oldest resolved incidents make room first.
    const next = [incident, ...current];
    while (next.length > INCIDENT_LIMITS.incidents) {
      const oldest = next
        .map((item, index) => ({ item, index }))
        .filter(({ item }) => item.state === 'resolved')
        .sort((a, b) => (a.item.resolvedAt ?? '').localeCompare(b.item.resolvedAt ?? ''))[0];
      if (!oldest)
        throw new IncidentRuleError(
          'INCIDENT_LIMIT',
          'The incident board is full. Resolve or remove an incident first.',
        );
      next.splice(oldest.index, 1);
    }
    return next;
  }
  const index = current.findIndex((incident) => incident.id === action.id);
  if (index < 0) throw new IncidentRuleError('INCIDENT_NOT_FOUND', 'This incident no longer exists.');
  if (action.action === 'remove') return current.filter((incident) => incident.id !== action.id);
  const incident = current[index]!;
  if (incident.state === 'resolved')
    throw new IncidentRuleError('INCIDENT_CLOSED', 'This incident is resolved. Open a new incident instead.');
  if (incident.updates.length >= INCIDENT_LIMITS.updatesPerIncident)
    throw new IncidentRuleError(
      'INCIDENT_LIMIT',
      `An incident can have at most ${INCIDENT_LIMITS.updatesPerIncident} updates. Resolve it and open a new one.`,
    );
  const updated: Incident = {
    ...incident,
    state: action.state,
    resolvedAt: action.state === 'resolved' ? at : null,
    updates: [{ id: context.newId(), at, state: action.state, message: action.message }, ...incident.updates],
  };
  return current.map((item, position) => (position === index ? updated : item));
}
