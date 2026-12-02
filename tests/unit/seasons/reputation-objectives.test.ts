import { describe, expect, it } from 'vitest';
import content from '../../../src/features/seasons/content/season-2-template.json';
import { assignmentSchema, definitionSchema, objectiveKindSchema } from '../../../src/features/seasons/contracts';
import { automaticProgressTemplate, generateSeason } from '../../../src/features/seasons/generation';
import { kindCategory } from '../../../src/features/seasons/catalog';
import { analyzeCapability } from '../../../src/features/seasons/engine/capability';
import { buildAssignment } from '../../../src/features/seasons/engine/assignment';
import {
  candidateKinds,
  describeKind,
  progressOf,
  satisfied,
  type Measurement,
} from '../../../src/features/seasons/engine/kinds';
import { simulateSeason } from '../../../src/features/seasons/engine/simulation';
import {
  confirmedReputation,
  freshEvidence,
  reputationGain,
} from '../../../src/features/seasons/server/fresh-progress';

const character = { pawn: '42', controller: '43' };
const factions = (rows: unknown[], patch: Record<string, unknown> = {}) => ({
  player: { actorId: 42, controllerId: 43 },
  capabilities: { factions: true },
  rows,
  ...patch,
});
const rows = (atreides: number, smuggler = 10) => [
  { faction_name: 'Atreides', reputation_amount: atreides },
  { faction_name: 'Smuggler', reputation_amount: smuggler },
];
const measurement = (reputationGained: number): Measurement => ({
  gainedXp: 0n,
  levelsGained: 0,
  earned: { any: 0, story: 0, contract: 0, codex: 0, tutorial: 0 },
  reputationGained,
});

describe('confirmed faction reputation', () => {
  it('reads reputation only when the Console names the linked character and the factions capability', () => {
    expect(confirmedReputation(factions(rows(100)), character)).toEqual({ Atreides: 100, Smuggler: 10 });
    expect(confirmedReputation(factions(rows(100), { capabilities: {} }), character)).toBeNull();
    expect(
      confirmedReputation(factions(rows(100), { player: { actorId: 1, controllerId: 43 } }), character),
    ).toBeNull();
    expect(confirmedReputation({ rows: rows(100) }, character)).toBeNull();
    expect(confirmedReputation(factions(rows(100), { supported: false }), character)).toBeNull();
  });
  it('rejects ambiguous or malformed rows instead of guessing', () => {
    expect(
      confirmedReputation(factions([...rows(1), { faction_name: 'Atreides', reputation_amount: 2 }]), character),
    ).toBeNull();
    expect(
      confirmedReputation(factions([{ faction_name: 'Atreides', reputation_amount: 'lots' }]), character),
    ).toBeNull();
    expect(confirmedReputation(factions([{ faction_name: '<script>', reputation_amount: 1 }]), character)).toBeNull();
    expect(confirmedReputation(factions([]), character)).toBeNull();
    expect(confirmedReputation(factions([{ faction_id: 7, reputation: 3 }]), character)).toEqual({ '7': 3 });
  });
  it('counts only gains on factions known at the baseline', () => {
    expect(reputationGain({ A: 10, B: 50 }, { A: 40, B: 20, C: 900 })).toBe(30);
    expect(reputationGain(null, { A: 1 })).toBe(0);
    expect(reputationGain({ A: 1 }, null)).toBe(0);
  });
});

describe('reputation objective', () => {
  it('is a valid kind filed under Faction, measured and described', () => {
    const kind = objectiveKindSchema.parse({ type: 'reputation', target: 500 });
    expect(kindCategory(kind)).toBe('faction');
    expect(describeKind(kind)).toContain('500 new faction reputation');
    expect(satisfied(kind, measurement(499))).toBe(false);
    expect(satisfied(kind, measurement(500))).toBe(true);
    expect(progressOf(kind, measurement(900))).toBe(500);
    expect(satisfied(kind, { ...measurement(0), reputationGained: undefined })).toBe(false);
  });
  it('is offered only with a verified reputation baseline', () => {
    const nodes = [{ id: 'a', complete: false, group: 'story' as const }];
    const without = analyzeCapability({ level: 60, xp: '1', nodes });
    expect(candidateKinds(without, 10, 1).some((c) => c.kind.type === 'reputation')).toBe(false);
    const withRep = analyzeCapability({ level: 60, xp: '1', nodes, reputation: { Atreides: 5 } });
    const offered = candidateKinds(withRep, 10, 1).find((c) => c.kind.type === 'reputation');
    expect(offered?.kind).toEqual({ type: 'reputation', target: 800 });
    for (let d = 1; d <= 20; d++)
      for (const late of [0, 0.5, 1]) {
        const target = candidateKinds(withRep, d, late).find((c) => c.kind.type === 'reputation')!.kind;
        expect(objectiveKindSchema.safeParse(target).success).toBe(true);
      }
  });
  it('appears in plans and the simulator when the baseline has reputation', () => {
    const definition = generateSeason(
      automaticProgressTemplate(definitionSchema.parse(content.definition)),
      { firstNumber: 1, firstStart: '2026-01-01T00:00:00.000Z', timezone: 'UTC' },
      1,
      0,
    );
    const plan = buildAssignment({
      definition,
      seasonId: 'season-one',
      owner: 'member',
      baseline: { at: '2026-01-01T00:00:00.000Z', level: 60, xp: '600000', nodes: [], reputation: { Atreides: 0 } },
    });
    expect(assignmentSchema.safeParse(plan).success).toBe(true);
    expect(Object.values(plan.objectives).some((kind) => kind.type === 'reputation')).toBe(true);
    const report = simulateSeason(definition, [
      { name: 'Faction runner', level: 60, xp: '600000', journeys: {}, reputation: { Atreides: 0 } },
      { name: 'No factions', level: 60, xp: '600000', journeys: {} },
    ]);
    expect(report.rows[0].kinds.reputation).toBeGreaterThan(0);
    expect(report.rows[1].kinds.reputation).toBeUndefined();
  });
});

describe('reputation evidence', () => {
  const challenge = { ...definitionSchema.parse(content.definition).challenges[0], personalized: true as const };
  const assignment = { objectives: { [challenge.id]: { type: 'reputation' as const, target: 100 } } } as never;
  it('starts tracking at the first confirmed reading and proves new reputation only', () => {
    const first = freshEvidence([challenge], character, new Map([['factions', factions(rows(50))]]), null, assignment);
    expect(first.baseline.reputation).toEqual({ Atreides: 50, Smuggler: 10 });
    expect(first.proofs.size).toBe(0);
    const some = freshEvidence(
      [challenge],
      character,
      new Map([['factions', factions(rows(120))]]),
      first.baseline,
      assignment,
    );
    expect(some.proofs.size).toBe(0);
    expect(some.summary.objectives[challenge.id]).toBe(70);
    expect(some.summary).toMatchObject({ newReputation: 70 });
    // The baseline never moves, so later readings are still measured from the first one.
    expect(some.baseline.reputation).toEqual({ Atreides: 50, Smuggler: 10 });
    const done = freshEvidence(
      [challenge],
      character,
      new Map([['factions', factions(rows(150))]]),
      some.baseline,
      assignment,
    );
    expect(done.proofs.get(challenge.id)).toContain('faction reputation');
  });
  it('ignores an unconfirmed reading without failing the observation', () => {
    const first = freshEvidence(
      [challenge],
      character,
      new Map([['factions', factions(rows(50), { capabilities: {} })]]),
      null,
      assignment,
    );
    expect(first.baseline.reputation).toBeUndefined();
    const later = freshEvidence(
      [challenge],
      character,
      new Map([['factions', factions(rows(50))]]),
      first.baseline,
      assignment,
    );
    expect(later.baseline.reputation).toEqual({ Atreides: 50, Smuggler: 10 });
    expect(later.proofs.size).toBe(0);
  });
});
