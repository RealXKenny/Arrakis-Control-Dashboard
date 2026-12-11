import { describe, expect, it } from 'vitest';
import {
  coriolisStage,
  coriolisSteps,
  coriolisTimeline,
  formatCoriolisCountdown,
  nextCoriolisStep,
  nextScheduledCoriolisWipe,
  normalizeCoriolisCycleAt,
} from '../../../src/features/map/utils/coriolis';

describe('Coriolis countdown', () => {
  it('formats a second-accurate countdown with stable clock columns', () => {
    const now = Date.parse('2026-09-20T08:58:59Z');
    expect(formatCoriolisCountdown('2026-09-22T10:00:00Z', now)).toBe('2d 01:01:01');
  });

  it('reports missing and elapsed provider timestamps safely', () => {
    expect(formatCoriolisCountdown(null, 0)).toBe('Not reported');
    expect(formatCoriolisCountdown('invalid', 0)).toBe('Not reported');
    expect(formatCoriolisCountdown('2026-09-20T10:00:00Z', Date.parse('2026-09-20T10:00:01Z'))).toBe('Cycle updating…');
  });

  it('normalizes valid provider dates before exposing them through the map API', () => {
    expect(normalizeCoriolisCycleAt('2026-09-22T10:00:00Z')).toBe('2026-09-22T10:00:00.000Z');
    expect(normalizeCoriolisCycleAt('tomorrow-ish')).toBeNull();
  });
});

describe('Coriolis storm stages', () => {
  const H = 3_600_000;
  const wipe = Date.parse('2026-12-15T10:00:00Z');

  it('works the stages back from the Console cycle boundary', () => {
    const timeline = coriolisTimeline(new Date(wipe).toISOString(), wipe - 2 * 24 * H);
    expect(timeline.source).toBe('console');
    expect(timeline.peakAt).toBe(wipe - 61 * 60_000);
    expect(timeline.buildUpAt).toBe(timeline.peakAt - 9 * H);
    expect(timeline.warningAt).toBe(timeline.buildUpAt - 6 * H);
    expect(coriolisStage(timeline, timeline.warningAt - 1)).toBe('calm');
    expect(coriolisStage(timeline, timeline.warningAt)).toBe('warning');
    expect(coriolisStage(timeline, timeline.buildUpAt)).toBe('buildUp');
    expect(coriolisStage(timeline, timeline.peakAt)).toBe('peak');
  });

  it('falls back to Tuesday 10:00 UTC and shows the fresh Deep Desert after the wipe', () => {
    expect(new Date(nextScheduledCoriolisWipe(Date.parse('2026-12-08T09:00:00Z'))).toISOString()).toBe(
      '2026-12-08T10:00:00.000Z',
    );
    const after = coriolisTimeline(null, wipe + H);
    expect(after.source).toBe('schedule');
    expect(after.wipeAt).toBe(wipe + 7 * 24 * H);
    expect(coriolisStage(after, wipe + H)).toBe('postStorm');
    expect(coriolisStage(coriolisTimeline(null, wipe + 7 * H), wipe + 7 * H)).toBe('calm');
    expect(coriolisTimeline(new Date(wipe - H).toISOString(), wipe).source).toBe('schedule');
  });
});

describe('Coriolis storm steps', () => {
  const H = 3_600_000;
  const wipe = Date.parse('2026-12-15T10:00:00Z');
  const cycleAt = new Date(wipe).toISOString();

  it('leaves every step empty before the warning and points at the warning next', () => {
    const now = wipe - 2 * 24 * H;
    const timeline = coriolisTimeline(cycleAt, now);
    expect(coriolisSteps(timeline, now).map((step) => step.progress)).toEqual([0, 0, 0, 0]);
    expect(nextCoriolisStep(timeline, now)).toEqual({ id: 'warning', at: timeline.warningAt });
  });

  it('fills finished steps and part of the current one', () => {
    const probe = coriolisTimeline(cycleAt, wipe - 2 * 24 * H);
    const now = probe.buildUpAt + 4.5 * H;
    const timeline = coriolisTimeline(cycleAt, now);
    const steps = coriolisSteps(timeline, now);
    expect(steps.map((step) => step.id)).toEqual(['warning', 'buildUp', 'peak', 'postStorm']);
    expect(steps.map((step) => step.progress)).toEqual([1, 0.5, 0, 0]);
    expect(nextCoriolisStep(timeline, now)).toEqual({ id: 'peak', at: timeline.peakAt });
  });

  it('describes the storm that just ended during the reset and the next warning after it', () => {
    const now = wipe + 3 * H;
    const timeline = coriolisTimeline(null, now);
    const steps = coriolisSteps(timeline, now);
    expect(steps[3]).toMatchObject({ id: 'postStorm', at: wipe, progress: 0.5 });
    expect(steps.slice(0, 3).every((step) => step.progress === 1)).toBe(true);
    expect(nextCoriolisStep(timeline, now)).toEqual({ id: 'warning', at: timeline.warningAt });
    expect(timeline.warningAt).toBeGreaterThan(now);
  });
});
