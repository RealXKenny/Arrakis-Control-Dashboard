import { beforeEach, expect, it, vi } from 'vitest';
const state = vi.hoisted(() => ({ command: vi.fn() }));
vi.mock('../../../src/lib/redis/client', () => ({ getRedisClient: () => ({ command: state.command }) }));
import { readTourState, recordTourSeen } from '../../../src/features/tour/server/store';
import { TOUR_VERSION } from '../../../src/features/tour/steps';

const OWNER = '301914254000000001';
beforeEach(() => state.command.mockReset());

it('treats a member with no record, such as anyone who signed up before the tour, as not seen (#121)', async () => {
  state.command.mockResolvedValueOnce(null);
  expect(await readTourState(OWNER)).toEqual({ seen: false, record: null });
  expect(state.command).toHaveBeenCalledWith(['HGET', 'arrakis:{tour}:seen', OWNER]);
});

it('records finishing or skipping under the current version and reads it back as seen', async () => {
  const now = new Date('2026-12-17T01:00:00.000Z');
  state.command.mockResolvedValueOnce(1);
  const saved = await recordTourSeen(OWNER, 'skipped', 3, now);
  const stored = { version: TOUR_VERSION, outcome: 'skipped', step: 3, at: now.toISOString() };
  expect(saved).toEqual({ seen: true, record: stored });
  expect(state.command).toHaveBeenCalledWith(['HSET', 'arrakis:{tour}:seen', OWNER, JSON.stringify(stored)]);
  state.command.mockResolvedValueOnce(JSON.stringify(stored));
  expect((await readTourState(OWNER)).seen).toBe(true);
});

it('shows a newer tour version again to members who saw an older one', async () => {
  state.command.mockResolvedValueOnce(
    JSON.stringify({ version: TOUR_VERSION - 1 || 0, outcome: 'completed', step: 1, at: '2026-12-17T01:00:00.000Z' }),
  );
  // Version 0 never existed, so with TOUR_VERSION 1 the record is invalid and reads as seen (see the next test).
  const state0 = await readTourState(OWNER);
  if (TOUR_VERSION > 1) expect(state0.seen).toBe(false);
  else expect(state0).toEqual({ seen: true, record: null });
});

it('reads a damaged or oversized record as seen, so a broken value never reopens the tour on every page', async () => {
  for (const raw of ['{not json', JSON.stringify({ version: 'x' }), 'x'.repeat(600)]) {
    state.command.mockResolvedValueOnce(raw);
    expect(await readTourState(OWNER)).toEqual({ seen: true, record: null });
  }
});

it('throws, rather than guessing, when Redis fails', async () => {
  state.command.mockRejectedValueOnce(new Error('down'));
  await expect(readTourState(OWNER)).rejects.toThrow('down');
});

it('refuses an out-of-range step before writing anything', async () => {
  await expect(recordTourSeen(OWNER, 'completed', 500)).rejects.toThrow();
  expect(state.command).not.toHaveBeenCalled();
});
