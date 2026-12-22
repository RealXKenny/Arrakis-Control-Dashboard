import { describe, expect, it } from 'vitest';
import {
  describeRepeat,
  occurrenceId,
  repeatSchema,
  seriesInfoSchema,
  stepFrom,
  withinUntil,
} from '../../../src/features/events/series';
import { communityEventSchema, firstCommunityEvent } from '../../../src/features/events/contracts';

describe('repeating event rules (#205)', () => {
  it('keeps the first date on the series id and numbers the later ones', () => {
    expect(occurrenceId('raid-night-abc123', 1)).toBe('raid-night-abc123');
    expect(occurrenceId('raid-night-abc123', 2)).toBe('raid-night-abc123-2');
    expect(occurrenceId('raid-night-abc123', 520)).toBe('raid-night-abc123-520');
  });

  it('steps weekly dates by exactly seven days, forwards and back', () => {
    expect(stepFrom('2027-06-04T19:00:00.000Z', 'week', 1)).toBe('2027-06-11T19:00:00.000Z');
    expect(stepFrom('2027-06-04T19:00:00.000Z', 'week', 4)).toBe('2027-07-02T19:00:00.000Z');
    expect(stepFrom('2027-06-04T19:00:00.000Z', 'week', -1)).toBe('2027-05-28T19:00:00.000Z');
  });

  it('keeps the anchor day of the month and clamps it to shorter months at the same New York time', () => {
    const anchor = '2027-01-31T20:30:00.000Z';
    expect(stepFrom(anchor, 'month', 1)).toBe('2027-02-28T20:30:00.000Z');
    expect(stepFrom(anchor, 'month', 2)).toBe('2027-03-31T19:30:00.000Z');
    expect(stepFrom(anchor, 'month', 3)).toBe('2027-04-30T19:30:00.000Z');
    expect(stepFrom(anchor, 'month', 13)).toBe('2028-02-29T20:30:00.000Z');
    expect(stepFrom(anchor, 'month', 11)).toBe('2027-12-31T20:30:00.000Z');
    expect(stepFrom(anchor, 'month', 12)).toBe('2028-01-31T20:30:00.000Z');
    expect(stepFrom(anchor, 'month', -2)).toBe('2026-11-30T20:30:00.000Z');
  });

  it('counts the whole last day (until 12:00 AM Eastern) and treats no last day as open-ended', () => {
    const until = '2027-06-30T00:00:00.000Z';
    expect(withinUntil('2027-07-01T03:59:00.000Z', until)).toBe(true);
    expect(withinUntil('2027-07-01T04:00:00.000Z', until)).toBe(false);
    expect(withinUntil('2099-01-01T00:00:00.000Z', null)).toBe(true);
  });

  it('describes the rule for staff lists', () => {
    expect(describeRepeat({ every: 'week', until: null })).toBe('Every week');
    expect(describeRepeat({ every: 'month', until: '2027-06-30T00:00:00.000Z' })).toBe(
      'Every month until 30 June 2027',
    );
  });

  it('accepts only the two rules and strict series info', () => {
    expect(repeatSchema.parse({ every: 'week' })).toEqual({ every: 'week', until: null });
    expect(repeatSchema.safeParse({ every: 'day' }).success).toBe(false);
    expect(repeatSchema.safeParse({ every: 'week', until: null, extra: 1 }).success).toBe(false);
    const info = { id: 'raid-night', index: 3, every: 'week', until: null, detached: false };
    expect(seriesInfoSchema.parse(info)).toEqual(info);
    expect(seriesInfoSchema.safeParse({ ...info, index: 521 }).success).toBe(false);
  });

  it('keeps events saved before 2.1.1 (no series field) valid', () => {
    const event = firstCommunityEvent('2027-06-01T00:00:00.000Z');
    expect(communityEventSchema.parse(event)).not.toHaveProperty('series');
    expect(
      communityEventSchema.parse({
        ...event,
        series: { id: event.id, index: 1, every: 'month', until: null, detached: false },
      }).series?.every,
    ).toBe('month');
  });
});
