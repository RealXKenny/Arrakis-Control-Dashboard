import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppError } from '../../../src/lib/errors';
import { firstCommunityEvent } from '../../../src/features/events/contracts';

const mocks = vi.hoisted(() => ({
  gate: vi.fn(),
  stepUp: vi.fn(),
  list: vi.fn(),
  save: vi.fn(),
  remove: vi.fn(),
  sync: vi.fn(),
  schedule: vi.fn(),
  readAttendance: vi.fn(),
  mark: vi.fn(),
  pay: vi.fn(),
  view: vi.fn(),
  results: {
    view: vi.fn(),
    save: vi.fn(),
    pay: vi.fn(),
    addPhoto: vi.fn(),
    removePhoto: vi.fn(),
    hasPayments: vi.fn(),
    remove: vi.fn(),
  },
  processPhoto: vi.fn(),
  series: { start: vi.fn(), extend: vi.fn(), saveDate: vi.fn(), deleteFollowing: vi.fn() },
}));
vi.mock('../../../src/features/admin/server/authorization', () => ({
  requireAdminApi: mocks.gate,
  requireAdminPageApi: (_page: string, ...args: unknown[]) => mocks.gate(...args),
}));
vi.mock('../../../src/features/admin/server/step-up', () => ({ requireStepUp: mocks.stepUp }));
vi.mock('../../../src/lib/security/audit', () => ({ recordAudit: vi.fn().mockResolvedValue(undefined) }));
vi.mock('../../../src/config/env', () => ({
  getServerEnv: () => ({ NODE_ENV: 'test', LOG_LEVEL: 'FATAL', BANK_ENABLED: true }),
}));
vi.mock('../../../src/features/events/server/store', () => ({
  listCommunityEvents: mocks.list,
  saveCommunityEvent: mocks.save,
  deleteCommunityEvent: mocks.remove,
}));
vi.mock('../../../src/features/events/server/announce', () => ({ syncCommunityEvent: mocks.sync }));
vi.mock('../../../src/features/events/server/scheduled-event', () => ({ syncDiscordScheduledEvent: mocks.schedule }));
vi.mock('../../../src/features/events/server/registrations-store', () => ({
  readEventRegistration: vi.fn(async () => ({ revision: null, entries: [] })),
}));
vi.mock('../../../src/features/events/server/attendance-store', () => ({
  readAttendance: mocks.readAttendance,
  markAttendance: mocks.mark,
  payAttendance: mocks.pay,
  attendanceView: mocks.view,
}));
vi.mock('../../../src/features/events/server/results-store', () => ({
  staffResultsView: mocks.results.view,
  saveResults: mocks.results.save,
  payPrizes: mocks.results.pay,
  addResultsPhoto: mocks.results.addPhoto,
  removeResultsPhoto: mocks.results.removePhoto,
  resultsHavePayments: mocks.results.hasPayments,
  deleteResults: mocks.results.remove,
}));
vi.mock('../../../src/features/events/server/series-store', () => ({
  startSeries: mocks.series.start,
  extendSeries: mocks.series.extend,
  saveSeriesDate: mocks.series.saveDate,
  deleteFollowingDates: mocks.series.deleteFollowing,
}));
vi.mock('../../../src/features/events/server/submission-image', () => ({ processResultsPhoto: mocks.processPhoto }));
import {
  getAdminAttendance,
  getAdminResults,
  postAdminAttendance,
  postAdminEvent,
  postAdminResults,
  postAdminResultsPhoto,
} from '../../../src/features/admin/server/events-http';

const event = { ...firstCommunityEvent('2026-12-01T00:00:00.000Z'), attendeeSolaris: 5_000 };
const session = { user: { id: '100000000000000009' } };
const ctx = { params: Promise.resolve({ eventId: event.id }) };
const post = (body: unknown, url = 'https://dashboard.test/api/v2/admin/events') =>
  new Request(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });

beforeEach(() => {
  vi.clearAllMocks();
  mocks.gate.mockResolvedValue({ session, sessionId: 'session-1', level: 'admin' });
  mocks.stepUp.mockResolvedValue(undefined);
  mocks.list.mockResolvedValue([event]);
  mocks.sync.mockResolvedValue({ status: 'sent' });
  mocks.schedule.mockResolvedValue({ status: 'created' });
  mocks.readAttendance.mockResolvedValue({ amount: null, marked: new Map(), paid: new Map() });
  mocks.view.mockResolvedValue({ eventId: event.id, rows: [] });
  mocks.results.view.mockResolvedValue({ eventId: event.id, revision: null, placements: [] });
  mocks.results.hasPayments.mockResolvedValue(false);
  mocks.results.remove.mockResolvedValue(undefined);
});

describe('admin events', () => {
  it('saves an event after the step-up and re-syncs its Discord post and Events tab entry', async () => {
    mocks.save.mockResolvedValue({ ...event, revision: 2 });
    const { id, revision, createdAt: _c, updatedAt: _u, ...input } = event;
    const response = await postAdminEvent(post({ action: 'save', id, revision, event: input }));
    expect(response.status).toBe(200);
    expect(mocks.stepUp).toHaveBeenCalledWith(session, 'session-1');
    expect(mocks.save).toHaveBeenCalledWith(id, expect.objectContaining({ attendeeSolaris: 5_000 }), revision);
    expect(mocks.sync).toHaveBeenCalledWith(id);
    expect(mocks.schedule).toHaveBeenCalledWith(id);
  });

  it('writes nothing when the step-up is refused', async () => {
    mocks.stepUp.mockRejectedValue(new AppError('Confirm it is you.', 403, 'STEP_UP_VERIFY_CODE', true));
    await expect(postAdminEvent(post({ action: 'delete', id: event.id, revision: 1 }))).rejects.toMatchObject({
      code: 'STEP_UP_VERIFY_CODE',
    });
    expect(mocks.remove).not.toHaveBeenCalled();
  });

  it('rejects an attendance reward above the cap', async () => {
    const { id, revision, createdAt: _c, updatedAt: _u, ...input } = event;
    await expect(
      postAdminEvent(post({ action: 'save', id, revision, event: { ...input, attendeeSolaris: 100_000_001 } })),
    ).rejects.toMatchObject({ code: 'INVALID_REQUEST' });
    expect(mocks.save).not.toHaveBeenCalled();
  });

  it('keeps an event whose attendance rewards were paid', async () => {
    mocks.readAttendance.mockResolvedValue({
      amount: '5000',
      marked: new Map(),
      paid: new Map([['100000000000000001', { amount: '5000', at: 'x', by: 'y' }]]),
    });
    await expect(postAdminEvent(post({ action: 'delete', id: event.id, revision: 1 }))).rejects.toMatchObject({
      code: 'EVENT_HAS_PAYOUTS',
    });
    expect(mocks.remove).not.toHaveBeenCalled();
  });
});

describe('repeating events (#205)', () => {
  const info = { id: event.id, index: 1, every: 'week' as const, until: null, detached: false };
  const { id, revision, createdAt: _c, updatedAt: _u, ...input } = event;

  it('starts a series from a save with a rule and posts every new date', async () => {
    mocks.series.start.mockResolvedValue({ ...event, revision: 2, series: info });
    mocks.series.extend.mockResolvedValue([`${id}-2`]);
    const rule = { every: 'week', until: null };
    expect((await postAdminEvent(post({ action: 'save', id, revision, event: input, repeat: rule }))).status).toBe(200);
    expect(mocks.series.start).toHaveBeenCalledWith(id, expect.any(Object), revision, rule);
    expect(mocks.save).not.toHaveBeenCalled();
    expect(mocks.sync.mock.calls.map(([value]) => value)).toEqual([id, `${id}-2`]);
    expect(mocks.schedule.mock.calls.map(([value]) => value)).toEqual([id, `${id}-2`]);
  });

  it('saves a series date with its scope and withdraws the posts of trimmed dates', async () => {
    mocks.list.mockResolvedValue([{ ...event, series: info }]);
    mocks.series.saveDate.mockResolvedValue({
      event: { ...event, revision: 2, series: info },
      changed: [id, `${id}-2`],
      deleted: [`${id}-3`],
    });
    mocks.series.extend.mockResolvedValue([]);
    await postAdminEvent(post({ action: 'save', id, revision, event: input, scope: 'following', repeat: null }));
    expect(mocks.series.saveDate).toHaveBeenCalledWith(id, expect.any(Object), revision, 'following', null);
    expect(mocks.sync.mock.calls.map(([value]) => value)).toEqual([id, `${id}-2`, `${id}-3`]);
  });

  it('edits one date without extending the series', async () => {
    mocks.list.mockResolvedValue([{ ...event, series: info }]);
    mocks.series.saveDate.mockResolvedValue({ event: { ...event, series: info }, changed: [id], deleted: [] });
    await postAdminEvent(post({ action: 'save', id, revision, event: input }));
    expect(mocks.series.saveDate).toHaveBeenCalledWith(id, expect.any(Object), revision, 'one', undefined);
    expect(mocks.series.extend).not.toHaveBeenCalled();
  });

  it('deletes this and all later dates and removes their results', async () => {
    mocks.list.mockResolvedValue([{ ...event, series: info }]);
    mocks.series.deleteFollowing.mockResolvedValue({ event: null, changed: [`${id}-3`], deleted: [id, `${id}-2`] });
    await postAdminEvent(post({ action: 'delete', id, revision: 1, scope: 'following' }));
    expect(mocks.remove).not.toHaveBeenCalled();
    expect(mocks.results.remove.mock.calls.map(([value]) => value)).toEqual([id, `${id}-2`]);
    expect(mocks.sync.mock.calls.map(([value]) => value)).toEqual([id, `${id}-2`, `${id}-3`]);
  });

  it('refuses an unknown scope or rule', async () => {
    await expect(
      postAdminEvent(post({ action: 'save', id, revision, event: input, repeat: { every: 'day', until: null } })),
    ).rejects.toMatchObject({ code: 'INVALID_REQUEST' });
    await expect(postAdminEvent(post({ action: 'delete', id, revision: 1, scope: 'all' }))).rejects.toMatchObject({
      code: 'INVALID_REQUEST',
    });
    expect(mocks.series.start).not.toHaveBeenCalled();
  });
});

describe('event deletion and results', () => {
  it('keeps an event whose results prizes were paid', async () => {
    mocks.results.hasPayments.mockResolvedValue(true);
    await expect(postAdminEvent(post({ action: 'delete', id: event.id, revision: 1 }))).rejects.toMatchObject({
      code: 'EVENT_HAS_PAYOUTS',
    });
    expect(mocks.remove).not.toHaveBeenCalled();
    expect(mocks.results.remove).not.toHaveBeenCalled();
  });

  it('refuses the delete while the results cannot be read', async () => {
    mocks.results.hasPayments.mockRejectedValue(new AppError('down', 503, 'RESULTS_UNAVAILABLE', true));
    await expect(postAdminEvent(post({ action: 'delete', id: event.id, revision: 1 }))).rejects.toMatchObject({
      code: 'RESULTS_UNAVAILABLE',
    });
    expect(mocks.remove).not.toHaveBeenCalled();
  });

  it('removes the results with the event', async () => {
    await postAdminEvent(post({ action: 'delete', id: event.id, revision: 1 }));
    expect(mocks.remove).toHaveBeenCalledWith(event.id, 1);
    expect(mocks.results.remove).toHaveBeenCalledWith(event.id);
  });
});

describe('admin results', () => {
  const url = `https://dashboard.test/api/v2/admin/events/${event.id}/results`;
  const results = {
    placements: [{ place: 1, name: 'First House', owner: '100000000000000001', prizeSolaris: '1000', prizeItems: '' }],
    note: '',
    published: true,
  };

  it('reads the editor view for an administrator only', async () => {
    await getAdminResults(new Request(url), ctx);
    expect(mocks.gate).toHaveBeenCalledWith();
    expect(mocks.results.view).toHaveBeenCalledWith(event);
  });

  it('saves after the step-up as the signed-in administrator and re-renders the Discord post', async () => {
    mocks.results.save.mockResolvedValue({});
    const response = await postAdminResults(post({ action: 'save', revision: null, results }, url), ctx);
    expect(response.status).toBe(200);
    expect(mocks.stepUp).toHaveBeenCalledWith(session, 'session-1');
    expect(mocks.results.save).toHaveBeenCalledWith(
      event,
      expect.objectContaining({ published: true }),
      null,
      session.user.id,
    );
    expect(mocks.sync).toHaveBeenCalledWith(event.id);
  });

  it('refuses a Solaris prize without a winner account and duplicate places', async () => {
    const noOwner = { ...results, placements: [{ ...results.placements[0], owner: null }] };
    await expect(
      postAdminResults(post({ action: 'save', revision: null, results: noOwner }, url), ctx),
    ).rejects.toMatchObject({
      code: 'INVALID_REQUEST',
    });
    const twice = { ...results, placements: [results.placements[0], { ...results.placements[0], name: 'Again' }] };
    await expect(
      postAdminResults(post({ action: 'save', revision: null, results: twice }, url), ctx),
    ).rejects.toMatchObject({
      code: 'INVALID_REQUEST',
    });
    expect(mocks.results.save).not.toHaveBeenCalled();
  });

  it('pays prizes as the signed-in administrator', async () => {
    mocks.results.pay.mockResolvedValue({ paid: 1, total: '1000', refused: [], failed: [] });
    const response = await postAdminResults(post({ action: 'pay' }, url), ctx);
    expect(mocks.results.pay).toHaveBeenCalledWith(event, session.user.id);
    expect(await response.json()).toMatchObject({ payout: { paid: 1, total: '1000' } });
  });

  it('writes nothing when the step-up is refused', async () => {
    mocks.stepUp.mockRejectedValue(new AppError('Confirm it is you.', 403, 'STEP_UP_VERIFY_CODE', true));
    await expect(postAdminResults(post({ action: 'pay' }, url), ctx)).rejects.toMatchObject({
      code: 'STEP_UP_VERIFY_CODE',
    });
    expect(mocks.results.pay).not.toHaveBeenCalled();
  });

  it('re-encodes an uploaded photo before storing it', async () => {
    mocks.processPhoto.mockResolvedValue({ bytes: Buffer.from('webp'), version: 'v' });
    mocks.results.addPhoto.mockResolvedValue({});
    const form = new FormData();
    form.set('image', new File([new Uint8Array([1, 2, 3])], 'photo.png', { type: 'image/png' }));
    form.set('caption', 'Winners');
    form.set('revision', '00000000-0000-4000-8000-000000000001');
    const request = new Request(`${url}/photos`, { method: 'POST', body: form });
    const response = await postAdminResultsPhoto(request, ctx);
    expect(response.status).toBe(200);
    expect(mocks.processPhoto).toHaveBeenCalled();
    expect(mocks.results.addPhoto).toHaveBeenCalledWith(
      event,
      { bytes: Buffer.from('webp'), caption: 'Winners' },
      '00000000-0000-4000-8000-000000000001',
      session.user.id,
    );
  });

  it('refuses a photo that is not multipart', async () => {
    await expect(postAdminResultsPhoto(post({ image: 'x' }, `${url}/photos`), ctx)).rejects.toMatchObject({
      code: 'UNSUPPORTED_MEDIA_TYPE',
    });
    expect(mocks.results.addPhoto).not.toHaveBeenCalled();
  });
});

describe('admin attendance', () => {
  const url = `https://dashboard.test/api/v2/admin/events/${event.id}/attendance`;

  it('reads the list for an administrator only', async () => {
    await getAdminAttendance(new Request(url), ctx);
    expect(mocks.gate).toHaveBeenCalledWith();
    expect(mocks.view).toHaveBeenCalledWith(event);
  });

  it('marks as the signed-in administrator, never as a member named in the request', async () => {
    mocks.mark.mockResolvedValue({ added: 1, removed: 0, locked: 0, notSignedUp: [], full: false });
    const changes = [{ userId: '100000000000000001', attended: true }];
    await postAdminAttendance(post({ action: 'mark', changes }, url), ctx);
    expect(mocks.mark).toHaveBeenCalledWith(event, changes, session.user.id, 'staff');
  });

  it('pays after the step-up', async () => {
    mocks.pay.mockResolvedValue({ amount: '5000', paid: 1, refused: [], failed: [] });
    const response = await postAdminAttendance(post({ action: 'pay' }, url), ctx);
    expect(mocks.stepUp).toHaveBeenCalled();
    expect(mocks.pay).toHaveBeenCalledWith(event, session.user.id);
    expect(await response.json()).toMatchObject({ payout: { paid: 1 } });
  });

  it('refuses an unknown event', async () => {
    await expect(
      postAdminAttendance(post({ action: 'pay' }, url), { params: Promise.resolve({ eventId: 'gone' }) }),
    ).rejects.toMatchObject({ code: 'EVENT_NOT_FOUND' });
    expect(mocks.pay).not.toHaveBeenCalled();
  });
});
