import { describe, expect, it } from 'vitest';
import { AppError } from '../../../src/lib/errors';
import { freshEvidence, slimNodes } from '../../../src/features/seasons/server/fresh-progress';

const character = { pawn: '42', controller: '43' };
const player = { actorId: 42, controllerId: 43 };
const journey = (rows: Record<string, unknown>) =>
  new Map<string, unknown>([['journey', { player, capabilities: { journey: true }, rows }]]);
const longId = (prefix: string, i: number) => `${prefix}.${String(i).padStart(6, '0')}.${'x'.repeat(150)}`;

describe('season tracking with large and imperfect journeys', () => {
  it('tracks a veteran with thousands of finished codex entries without hitting the storage limit', () => {
    // 8,000 finished nodes with long IDs used to make the baseline larger than 512 KiB: every sync answered 502.
    const finished = Array.from({ length: 8000 }, (_, i) => ({ id: longId('codex', i), complete: true }));
    const open = Array.from({ length: 30 }, (_, i) => ({ id: `story.${i}`, complete: false }));
    const first = freshEvidence(
      [],
      character,
      journey({ codex: finished, story: open, contract: [], tutorial: [] }),
      null,
    );
    expect(first.baseline.nodes).toHaveLength(30);
    expect(first.baseline.nodes.every((n) => !n.complete)).toBe(true);
    expect(Buffer.byteLength(JSON.stringify(first.baseline))).toBeLessThan(16 * 1024);

    const later = freshEvidence(
      [],
      character,
      journey({
        codex: finished,
        story: open.map((n, i) => ({ ...n, complete: i < 3 })),
        contract: [],
        tutorial: [],
      }),
      first.baseline,
    );
    expect(later.summary.newJourneys).toBe(3);
    expect(later.baseline.nodes.filter((n) => n.earned).map((n) => n.id)).toEqual(['story.0', 'story.1', 'story.2']);
  });

  it('keeps every earned node and caps incomplete ones by count and bytes', () => {
    const nodes = [
      ...Array.from({ length: 6000 }, (_, i) => ({ id: longId('open', i), complete: false, earned: false })),
      { id: 'done.before', complete: true, earned: false },
      { id: 'earned.late', complete: false, earned: true },
    ];
    const slim = slimNodes(nodes);
    expect(slim[0].id).toBe('earned.late');
    expect(slim.some((n) => n.id === 'done.before')).toBe(false);
    expect(slim.length).toBeLessThanOrEqual(5000);
    expect(Buffer.byteLength(JSON.stringify(slim))).toBeLessThanOrEqual(448 * 1024);
  });

  it('treats a missing group as empty and skips nodes it cannot name instead of failing', () => {
    const result = freshEvidence(
      [],
      character,
      journey({
        story: [{ id: 'ok.node', complete: false }, { id: 'has a space', complete: false }, { id: 'no.state' }],
      }),
      null,
    );
    expect(result.baseline.nodes.map((n) => n.id)).toEqual(['ok.node']);
  });

  it('never counts an ID reported twice with different states', () => {
    const first = freshEvidence([], character, journey({ story: [{ id: 'twice', complete: false }] }), null);
    const later = freshEvidence(
      [],
      character,
      journey({
        story: [
          { id: 'twice', complete: true },
          { id: 'twice', complete: false },
        ],
      }),
      first.baseline,
    );
    expect(later.summary.newJourneys).toBe(0);
  });

  it('answers unusable game data with 422, never a 5xx a proxy would replace with its own page', () => {
    const forged = new Map<string, unknown>([
      ['journey', { player: { actorId: 99, controllerId: 43 }, capabilities: { journey: true }, rows: {} }],
    ]);
    let error: unknown;
    try {
      freshEvidence([], character, forged, null);
    } catch (e) {
      error = e;
    }
    expect(error).toBeInstanceOf(AppError);
    expect((error as AppError).statusCode).toBe(422);
  });
});
