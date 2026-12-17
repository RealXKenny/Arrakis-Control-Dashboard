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
import {
  getAdminAttendance,
  postAdminAttendance,
  postAdminEvent,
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
