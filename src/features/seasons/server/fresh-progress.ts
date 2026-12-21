import '../../../lib/assert-server';
import { z } from 'zod';
import { record } from '../../../lib/value';
import { journeyGroups, type Assignment, type Challenge } from '../contracts';
import { describeKind, progressOf, satisfied, type Measurement } from '../engine/kinds';
import { fail } from './store';

/**
 * Game data the dashboard cannot use is a 422, never a 5xx: Cloudflare (and Nginx with proxy_intercept_errors) swap a
 * 502 body for their own error page, so the member saw "a web page instead of season data" instead of the reason.
 */
const UNUSABLE = 422;
/** Stored journey nodes: every earned node plus incomplete nodes up to these bounds (completed nodes never earn). */
const MAX_TRACKED_NODES = 5000;
const MAX_TRACKED_BYTES = 448 * 1024;
const NODE_ID = /^[A-Za-z0-9_.:/-]{1,200}$/;
const FACTION_NAME = /^[A-Za-z0-9 _.'-]{1,80}$/;
const MAX_FACTIONS = 64;
const decimal = z.string().regex(/^(0|[1-9][0-9]{0,24})$/);
const baselineSchema = z
  .object({
    version: z.literal(1),
    pawn: z.string().regex(/^[1-9][0-9]{0,19}$/),
    controller: z.string().regex(/^[1-9][0-9]{0,19}$/),
    at: z.iso.datetime(),
    xp: decimal.nullable(),
    highXp: decimal.nullable(),
    level: z.number().int().min(1).max(1000).nullable(),
    nodes: z
      .array(
        z
          .object({
            id: z.string().regex(/^[A-Za-z0-9_.:/-]{1,200}$/),
            complete: z.boolean(),
            earned: z.boolean(),
            group: z.enum(journeyGroups).optional(),
          })
          .strict(),
      )
      .max(5000),
    /** Faction reputation when tracking of it began (#31); absent until the Console first confirmed it. */
    reputation: z
      .record(z.string().regex(FACTION_NAME), z.number().finite())
      .refine((value) => Object.keys(value).length <= MAX_FACTIONS)
      .nullable()
      .optional(),
  })
  .strict();
export type Baseline = z.infer<typeof baselineSchema>;
type Character = { pawn: string; controller: string };
const canonical = (v: unknown) =>
  typeof v === 'string' ? v : typeof v === 'number' && Number.isSafeInteger(v) ? String(v) : null;
function source(raw: unknown, character: Character, capability: string) {
  if (Buffer.byteLength(JSON.stringify(raw) ?? '') > 2 * 1024 * 1024)
    fail('Game observation exceeds the safe limit.', UNUSABLE);
  const data = record(raw),
    player = record(data.player);
  if (
    data.ok === false ||
    data.supported === false ||
    record(data.capabilities)[capability] !== true ||
    canonical(player.actorId) !== character.pawn ||
    canonical(player.controllerId) !== character.controller
  )
    fail('Game observation did not confirm the linked character and capability.', UNUSABLE);
  return data;
}
/**
 * Faction reputation from `/api/players/<pawn>/factions`, only when the answer names the linked character and reports
 * the `factions` capability, exactly like progression and journey. Anything else counts as unavailable (null) and never
 * fails the observation, so a Console that does not confirm identity for factions simply never offers the objective.
 */
export function confirmedReputation(raw: unknown, character: Character): Record<string, number> | null {
  if (Buffer.byteLength(JSON.stringify(raw) ?? '') > 256 * 1024) return null;
  const data = record(raw),
    player = record(data.player);
  if (
    data.ok === false ||
    data.supported === false ||
    record(data.capabilities).factions !== true ||
    canonical(player.actorId) !== character.pawn ||
    canonical(player.controllerId) !== character.controller ||
    !Array.isArray(data.rows) ||
    data.rows.length > MAX_FACTIONS
  )
    return null;
  const out: Record<string, number> = {};
  for (const raw of data.rows) {
    const row = record(raw);
    const name = [row.faction_name, row.name, row.faction_id].map(canonical).find((v) => v !== null && v !== '');
    const value = [row.reputation_amount, row.reputation, row.value].find((v) => v !== undefined && v !== null);
    if (typeof name !== 'string' || !FACTION_NAME.test(name) || Object.hasOwn(out, name)) return null;
    if (typeof value !== 'number' || !Number.isFinite(value)) return null;
    out[name] = value;
  }
  return Object.keys(out).length ? out : null;
}
/** Reputation gained since the baseline: per faction known at the baseline, never negative. */
export function reputationGain(
  baseline: Readonly<Record<string, number>> | null | undefined,
  now: Readonly<Record<string, number>> | null,
): number {
  if (!baseline || !now) return 0;
  let gained = 0;
  for (const [name, start] of Object.entries(baseline))
    if (Object.hasOwn(now, name)) gained += Math.max(0, now[name] - start);
  return gained;
}
/**
 * The stored baseline keeps only nodes that can still matter: earned ones (they prove objectives) and incomplete ones
 * (they may be earned later). A node that was already complete when first seen can never count, so a veteran's
 * thousands of finished codex entries no longer push the record past its storage limit. Earned nodes always stay;
 * incomplete ones are kept in order until the count or byte budget is reached.
 */
export function slimNodes(nodes: Baseline['nodes']): Baseline['nodes'] {
  const out = nodes.filter((n) => n.earned);
  let bytes = Buffer.byteLength(JSON.stringify(out));
  for (const node of nodes) {
    if (node.earned || node.complete) continue;
    const size = Buffer.byteLength(JSON.stringify(node)) + 1;
    if (out.length >= MAX_TRACKED_NODES || bytes + size > MAX_TRACKED_BYTES) break;
    out.push(node);
    bytes += size;
  }
  return out;
}
/** Only observed false→true transitions qualify; newly appearing completed nodes are historical/unknown. */
export function freshEvidence(
  challenges: Challenge[],
  character: Character,
  snapshots: ReadonlyMap<string, unknown>,
  stored: unknown,
  assignment: Assignment | null = null,
) {
  let xp: string | null = null,
    level: number | null = null;
  if (snapshots.has('progression')) {
    const data = source(snapshots.get('progression'), character, 'progression');
    if (
      typeof data.xp !== 'number' ||
      !Number.isSafeInteger(data.xp) ||
      data.xp < 0 ||
      typeof data.level !== 'number' ||
      !Number.isSafeInteger(data.level) ||
      data.level < 1 ||
      data.level > 1000
    )
      fail('Exact game XP and level observations are unavailable.', UNUSABLE);
    xp = String(data.xp);
    level = data.level;
  }
  const nodes = new Map<string, boolean>();
  const groupOf = new Map<string, (typeof journeyGroups)[number]>();
  if (snapshots.has('journey')) {
    const rows = record(source(snapshots.get('journey'), character, 'journey').rows);
    const conflicting = new Set<string>();
    for (const group of journeyGroups) {
      // A group the Console does not report is simply empty; it cannot prove or disprove anything.
      if (!Array.isArray(rows[group])) continue;
      for (const raw of rows[group]) {
        const node = record(raw);
        // Nodes the dashboard cannot name safely are not tracked; they never fail the whole observation.
        if (typeof node.id !== 'string' || !NODE_ID.test(node.id) || typeof node.complete !== 'boolean') continue;
        if (nodes.has(node.id) && (nodes.get(node.id) !== node.complete || groupOf.get(node.id) !== group))
          conflicting.add(node.id);
        nodes.set(node.id, node.complete);
        groupOf.set(node.id, group);
      }
    }
    // An ID reported twice with different states is ambiguous: never count it as newly completed.
    for (const id of conflicting) {
      nodes.delete(id);
      groupOf.delete(id);
    }
  }
  const reputation = snapshots.has('factions') ? confirmedReputation(snapshots.get('factions'), character) : null;
  const old = stored ? baselineSchema.parse(stored) : null;
  if (old && (old.pawn !== character.pawn || old.controller !== character.controller))
    fail(
      'This season tracks a different character. Restore the original link; switching characters cannot reset seasonal tracking.',
      409,
    );
  if (old?.highXp !== null && old?.highXp !== undefined && xp !== null && BigInt(xp) < BigInt(old.highXp))
    fail(
      'The game XP counter decreased. No progress is awarded until it recovers to its previous observed value.',
      409,
    );
  const baseline: Baseline = old
    ? structuredClone(old)
    : {
        version: 1,
        ...character,
        at: new Date().toISOString(),
        xp,
        highXp: xp,
        level,
        nodes: [],
        ...(reputation ? { reputation } : {}),
      };
  // Reputation tracking starts at the first confirmed reading, even for members enrolled before it was available.
  if (reputation && !baseline.reputation) baseline.reputation = reputation;
  if (xp !== null) {
    if (baseline.xp === null) {
      baseline.xp = xp;
      baseline.level = level;
    }
    baseline.highXp = xp;
  }
  const known = new Map(baseline.nodes.map((n) => [n.id, n]));
  for (const [id, complete] of nodes) {
    const previous = known.get(id);
    if (previous) {
      if (!previous.complete && complete) previous.earned = true;
      if (!previous.group) previous.group = groupOf.get(id);
    } else {
      // A node first seen complete is historical: it can never count, so it is not stored (see slimNodes).
      const node = { id, complete, earned: false, group: groupOf.get(id) };
      known.set(id, node);
      if (!complete) baseline.nodes.push(node);
    }
  }
  baseline.nodes = slimNodes(baseline.nodes);
  if (!baselineSchema.safeParse(baseline).success) fail('Season tracking exceeds its safe limits.', UNUSABLE);
  if (Buffer.byteLength(JSON.stringify(baseline)) > 512 * 1024)
    fail('Season tracking exceeds its safe storage limit.', UNUSABLE);
  const proofs = new Map<string, string>();
  const gained = xp !== null && old?.xp !== null && old?.xp !== undefined ? BigInt(xp) - BigInt(old.xp) : 0n;
  const completed = baseline.nodes.filter((n) => n.earned).length;
  const earned = { any: completed, story: 0, contract: 0, codex: 0, tutorial: 0 };
  for (const n of baseline.nodes) if (n.earned && n.group) earned[n.group]++;
  const measurement: Measurement = {
    gainedXp: gained,
    levelsGained: old && old.level !== null && level !== null ? Math.max(0, level - old.level) : 0,
    earned,
    reputationGained: reputationGain(old?.reputation, reputation),
  };
  const objectives: Record<string, number> = {};
  if (old)
    for (const c of challenges) {
      if (c.personalized) {
        const kind = assignment?.objectives[c.id];
        if (!kind) continue;
        objectives[c.id] = progressOf(kind, measurement);
        if (satisfied(kind, measurement)) proofs.set(c.id, `New verified progress: ${describeKind(kind)}`);
        continue;
      }
      if (
        c.verification === 'season-progress' &&
        (gained >= BigInt(c.minimumGameXp!) || completed >= c.minimumNewJourneys!)
      )
        proofs.set(c.id, `New seasonal game progress: ${gained} game XP; ${completed} newly completed journey nodes.`);
      if (
        c.verification === 'character-level' &&
        old.level !== null &&
        level !== null &&
        c.minimumLevel! > old.level &&
        level >= c.minimumLevel!
      )
        proofs.set(c.id, `Newly reached game level ${level}; tracking began at ${old.level}.`);
      if (c.verification === 'journey-node' && known.get(c.journeyNode!)?.earned && nodes.get(c.journeyNode!) === true)
        proofs.set(c.id, `Newly completed journey node ${c.journeyNode}.`);
    }
  return {
    baseline,
    proofs,
    established: !old,
    summary: {
      startedAt: baseline.at,
      newGameXp: gained.toString(),
      newJourneys: completed,
      objectives,
      ...(measurement.reputationGained ? { newReputation: measurement.reputationGained } : {}),
    },
  };
}
