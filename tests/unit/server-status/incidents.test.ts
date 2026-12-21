import { describe, expect, it } from 'vitest';
import {
  applyIncidentAction,
  INCIDENT_LIMITS,
  incidentActionSchema,
  IncidentRuleError,
  pruneIncidents,
  splitIncidents,
  type Incident,
} from '../../../src/features/server-status/incidents';

const DAY = 86_400_000;
const NOW = Date.parse('2027-03-10T12:00:00Z');
let counter = 0;
const ctx = (now = NOW) => ({ now, newId: () => `00000000-0000-4000-8000-${String(++counter).padStart(12, '0')}` });

function open(list: Incident[], title = 'Login queue stuck', now = NOW) {
  return applyIncidentAction(
    list,
    { action: 'open', revision: null, title, impact: 'major', state: 'investigating', message: 'Looking into it' },
    ctx(now),
  );
}

describe('service status incidents (#156)', () => {
  it('opens an incident with its first update and moves it through states to resolved', () => {
    let list = open([]);
    expect(list).toHaveLength(1);
    const [incident] = list;
    expect(incident).toMatchObject({ state: 'investigating', resolvedAt: null, impact: 'major' });
    expect(incident!.updates).toHaveLength(1);
    list = applyIncidentAction(
      list,
      { action: 'update', revision: null, id: incident!.id, state: 'identified', message: 'Found the cause' },
      ctx(NOW + 60_000),
    );
    list = applyIncidentAction(
      list,
      { action: 'update', revision: null, id: incident!.id, state: 'resolved', message: 'Fixed' },
      ctx(NOW + 120_000),
    );
    expect(list[0]).toMatchObject({ state: 'resolved', resolvedAt: new Date(NOW + 120_000).toISOString() });
    // Newest update first.
    expect(list[0]!.updates.map((update) => update.state)).toEqual(['resolved', 'identified', 'investigating']);
    const split = splitIncidents(list, NOW + DAY);
    expect(split.open).toHaveLength(0);
    expect(split.history).toHaveLength(1);
    expect(() =>
      applyIncidentAction(
        list,
        { action: 'update', revision: null, id: incident!.id, state: 'monitoring', message: 'Again?' },
        ctx(),
      ),
    ).toThrow(IncidentRuleError);
  });

  it('keeps resolved incidents for 90 days and open ones forever', () => {
    let list = open([], 'Old outage', NOW - 200 * DAY);
    list = applyIncidentAction(
      list,
      { action: 'update', revision: null, id: list[0]!.id, state: 'resolved', message: 'Done' },
      ctx(NOW - 91 * DAY),
    );
    list = open(list, 'Still open', NOW - 300 * DAY);
    const kept = pruneIncidents(list, NOW);
    expect(kept.map((incident) => incident.title)).toEqual(['Still open']);
    expect(splitIncidents(list, NOW - 2 * DAY).history.map((incident) => incident.title)).toEqual(['Old outage']);
  });

  it('enforces the open-incident and update limits, and reports a missing incident', () => {
    let list: Incident[] = [];
    for (let index = 0; index < INCIDENT_LIMITS.open; index += 1) list = open(list, `Incident ${index}`);
    expect(() => open(list)).toThrow(/At most/);
    let one = open([]);
    for (let index = 1; index < INCIDENT_LIMITS.updatesPerIncident; index += 1)
      one = applyIncidentAction(
        one,
        { action: 'update', revision: null, id: one[0]!.id, state: 'monitoring', message: `Update ${index}` },
        ctx(),
      );
    expect(() =>
      applyIncidentAction(
        one,
        { action: 'update', revision: null, id: one[0]!.id, state: 'monitoring', message: 'One more' },
        ctx(),
      ),
    ).toThrow(/at most/);
    expect(() =>
      applyIncidentAction(one, { action: 'remove', revision: null, id: '00000000-0000-4000-8000-999999999999' }, ctx()),
    ).toThrow(/no longer exists/);
    expect(applyIncidentAction(one, { action: 'remove', revision: null, id: one[0]!.id }, ctx())).toEqual([]);
  });

  it('validates staff input strictly and strips control characters', () => {
    const parsed = incidentActionSchema.parse({
      action: 'open',
      revision: null,
      title: '  Chat\u0007 bridge down ',
      impact: 'minor',
      state: 'investigating',
      message: 'Messages from Discord are delayed.',
    });
    expect(parsed).toMatchObject({ title: 'Chat bridge down' });
    expect(
      incidentActionSchema.safeParse({
        action: 'open',
        revision: null,
        title: 'x',
        impact: 'minor',
        state: 'investigating',
        message: 'ok ok',
      }).success,
    ).toBe(false);
    // An incident cannot be opened already resolved, and unknown fields are refused.
    expect(
      incidentActionSchema.safeParse({
        action: 'open',
        revision: null,
        title: 'Title',
        impact: 'minor',
        state: 'resolved',
        message: 'ok ok',
      }).success,
    ).toBe(false);
    expect(
      incidentActionSchema.safeParse({
        action: 'remove',
        revision: null,
        id: '00000000-0000-4000-8000-000000000001',
        extra: 1,
      }).success,
    ).toBe(false);
    expect(
      incidentActionSchema.safeParse({
        action: 'update',
        revision: null,
        id: 'x',
        state: 'resolved',
        message: 'Fixed now',
      }).success,
    ).toBe(false);
    expect(
      incidentActionSchema.safeParse({
        action: 'open',
        revision: null,
        title: 'Title',
        impact: 'minor',
        state: 'investigating',
        message: 'a'.repeat(1001),
      }).success,
    ).toBe(false);
  });
});
