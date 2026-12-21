import { describe, expect, it, vi } from 'vitest';

vi.mock('../../../src/lib/assert-server', () => ({}));
vi.mock('../../../src/config/env', () => ({ getServerEnv: () => ({ NODE_ENV: 'test', LOG_LEVEL: 'FATAL' }) }));

import type { InboxAlert } from '../../../src/features/inbox/model';
import { defaultNotifications } from '../../../src/features/inbox/preferences';
import { alertMark, planPush } from '../../../src/features/inbox/server/push';

const alert = (id: string, category: InboxAlert['category'] = 'assets'): InboxAlert => ({
  id: id.repeat(64),
  fingerprint: 'f'.repeat(64),
  category,
  title: `Alert ${id}`,
  detail: '',
  action: 'Open',
  href: '/holdings',
  priority: 'attention',
});
function quiet(urgent: InboxAlert['category'][] = []) {
  const config = defaultNotifications().config;
  config.quiet = { ...config.quiet, enabled: true, start: '22:00', end: '07:00', timeZone: 'America/New_York', urgent };
  return config;
}
// 23:00 and 08:00 in New York.
const NIGHT = Date.parse('2026-12-17T04:00:00Z');
const MORNING = Date.parse('2026-12-17T13:00:00Z');

describe('device notifications during quiet hours (#131)', () => {
  it('only records on the first pass', () => {
    expect(planPush([alert('a')], null, quiet(), MORNING)).toEqual({ send: [], seen: [alertMark(alert('a'))] });
  });

  it('holds new alerts during quiet hours in the member time zone and pushes them together afterwards', () => {
    const before = [alertMark(alert('a'))];
    const night = planPush([alert('a'), alert('b'), alert('c')], before, quiet(), NIGHT);
    expect(night.send).toEqual([]);
    expect(night.seen).toEqual(before);
    const morning = planPush([alert('a'), alert('b'), alert('c')], night.seen, quiet(), MORNING);
    expect(morning.send.map((item) => item.title)).toEqual(['Alert b', 'Alert c']);
    expect(morning.seen).toHaveLength(3);
  });

  it('pushes urgent categories at once during quiet hours and does not push them again', () => {
    const night = planPush([alert('a'), alert('b', 'events')], [], quiet(['events']), NIGHT);
    expect(night.send.map((item) => item.title)).toEqual(['Alert b']);
    const morning = planPush([alert('a'), alert('b', 'events')], night.seen, quiet(['events']), MORNING);
    expect(morning.send.map((item) => item.title)).toEqual(['Alert a']);
  });

  it('forgets seen alerts that are gone, so they can be pushed if they come back', () => {
    const night = planPush([alert('b')], [alertMark(alert('a'))], quiet(), NIGHT);
    expect(night.seen).toEqual([]);
  });
});
