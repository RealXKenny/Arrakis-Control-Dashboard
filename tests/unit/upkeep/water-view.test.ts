import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { analyzeWater, type WaterSample } from '../../../src/features/upkeep/care';
import { WaterChart } from '../../../src/features/upkeep/components/water-chart';
import { buildWaterView, nearestIndex } from '../../../src/features/upkeep/water-view';

const at = (minutes: number) => new Date(Date.UTC(2026, 11, 10, 0, minutes)).toISOString();

describe('water chart view', () => {
  it('keeps unknown readings as their own runs and never treats them as healthy', () => {
    const samples: WaterSample[] = [
      { t: at(0), percent: 80 },
      { t: at(10), percent: null },
      { t: at(20), percent: null },
      { t: at(30), percent: 78 },
      { t: at(40), percent: null },
    ];
    const view = buildWaterView(samples, analyzeWater(samples, 10), 10);
    expect(view.status).toBe('unknown');
    expect(view.latestKnown?.percent).toBe(78);
    expect(view.unknownRuns).toEqual([
      { from: Date.parse(at(10)), to: Date.parse(at(30)), count: 2 },
      { from: Date.parse(at(40)), to: Date.parse(at(40)), count: 1 },
    ]);
    expect(view.segments.map((segment) => segment.map((point) => point.percent))).toEqual([[80], [78]]);
  });

  it('marks refills, low levels and evenly spaced ticks across the observed window', () => {
    const samples: WaterSample[] = [
      { t: at(0), percent: 12 },
      { t: at(60), percent: 9 },
      { t: at(120), percent: 60 },
      { t: at(180), percent: 8 },
    ];
    const view = buildWaterView(samples, analyzeWater(samples, 10), 10, 4);
    expect(view.status).toBe('low');
    expect(view.refills.map((point) => point.percent)).toEqual([60]);
    expect(view.ticks).toEqual([0, 60, 120, 180].map((minutes) => Date.parse(at(minutes))));
  });

  it('does not join readings across a gap of more than two hours', () => {
    const samples: WaterSample[] = [
      { t: at(0), percent: 50 },
      { t: at(10), percent: null },
      { t: at(300), percent: 40 },
    ];
    const view = buildWaterView(samples, analyzeWater(samples, 10), 10);
    expect(view.unknownRuns).toEqual([{ from: Date.parse(at(10)), to: Date.parse(at(10)), count: 1 }]);
    expect(view.refills).toEqual([]);
    expect(view.status).toBe('ok');
  });

  it('finds the nearest sample in time', () => {
    const times = [0, 10, 20, 40];
    expect(nearestIndex(times, -5)).toBe(0);
    expect(nearestIndex(times, 14)).toBe(1);
    expect(nearestIndex(times, 16)).toBe(2);
    expect(nearestIndex(times, 31)).toBe(3);
    expect(nearestIndex(times, 99)).toBe(3);
  });
});

describe('water chart', () => {
  const render = (samples: WaterSample[], threshold = 10) =>
    renderToStaticMarkup(
      createElement(WaterChart, {
        name: 'East Shield',
        samples,
        analysis: analyzeWater(samples, threshold),
        threshold,
      }),
    );

  it('labels the alert line and marks the projection as an estimate', () => {
    const samples = Array.from({ length: 13 }, (_, index) => ({ t: at(index * 10), percent: 90 - index }));
    const markup = render(samples);
    expect(markup).toContain('Alert level');
    expect(markup).toContain('Estimate, not a reading');
    expect(markup).toContain('Observed water level chart: East Shield');
    expect(markup).not.toContain('?</text>');
  });

  it('shows an honest empty state when every reading is unknown', () => {
    const samples = Array.from({ length: 5 }, (_, index) => ({ t: at(index * 10), percent: null }));
    const markup = render(samples);
    expect(markup).toContain('No usable water readings in this period.');
    expect(markup).toContain('Unknown reading');
    expect(markup).not.toContain('<svg');
  });
});
