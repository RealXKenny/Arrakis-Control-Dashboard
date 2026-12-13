import type { Redis } from 'ioredis';
import { afterAll, beforeAll, beforeEach, expect, it, vi } from 'vitest';
import { configureApplication, connectDirect, integrationTarget } from './helpers/redis-target';
import { bankKeys, communityEventKeys } from '../../src/lib/redis/keys';
import type { CommunityEvent } from '../../src/features/events/contracts';

const target = integrationTarget();
configureApplication(target);
process.env.BANK_ENABLED = 'true';
vi.mock('../../src/lib/assert-server', () => ({}));
let direct: Redis;
let events: typeof import('../../src/features/events/server/store');
let registrations: typeof import('../../src/features/events/server/registrations-store');
let attendance: typeof import('../../src/features/events/server/attendance-store');
let vault: typeof import('../../src/features/bank/server/vault-store');
let event: CommunityEvent;

const A = '100000000000000001';
const B = '100000000000000002';
const C = '100000000000000003';
const STAFF = '100000000000000009';

beforeAll(async () => {
  direct = connectDirect(target);
  events = await import('../../src/features/events/server/store');
  registrations = await import('../../src/features/events/server/registrations-store');
  attendance = await import('../../src/features/events/server/attendance-store');
  vault = await import('../../src/features/bank/server/vault-store');
});

/** An event that took sign-ups from A and B, then started an hour ago with a 25,000 Solaris attendance reward. */
beforeEach(async () => {
  await direct.flushdb();
  const [seed] = await events.listCommunityEvents();
  const open = await events.saveCommunityEvent(
    seed.id,
    { ...seed, startsAt: new Date(Date.now() + 3_600_000).toISOString(), status: 'open', attendeeSolaris: 25_000 },
    seed.revision,
  );
  let summary = await registrations.mutateEventRegistration(open, { action: 'register', revision: null }, A);
  summary = await registrations.mutateEventRegistration(open, { action: 'register', revision: summary.revision }, B);
  event = await events.saveCommunityEvent(
    open.id,
    { ...open, startsAt: new Date(Date.now() - 3_600_000).toISOString() },
    open.revision,
  );
});

afterAll(async () => {
  await direct.quit();
  (globalThis as { arrakisRedisClient?: { close(): void } }).arrakisRedisClient?.close();
});

it('marks only signed-up members and pays each attendee exactly once into their bank', async () => {
  const marked = await attendance.markAttendance(
    event,
    [
      { userId: A, attended: true },
      { userId: B, attended: true },
      { userId: C, attended: true },
    ],
    STAFF,
    'voice',
  );
  expect(marked).toMatchObject({ added: 2, notSignedUp: [C], full: false });

  const first = await attendance.payAttendance(event, STAFF);
  expect(first).toEqual({ amount: '25000', paid: 2, refused: [], failed: [] });
  const again = await attendance.payAttendance(event, STAFF);
  expect(again.paid).toBe(0);
  expect((await vault.readVault(A)).solaris).toBe('25000');
  expect((await vault.readVault(B)).solaris).toBe('25000');
  expect((await vault.readVault(C)).solaris).toBe('0');

  // A paid member cannot be unmarked; the view shows both paid.
  const unmark = await attendance.markAttendance(event, [{ userId: A, attended: false }], STAFF, 'staff');
  expect(unmark).toMatchObject({ removed: 0, locked: 1 });
  const view = await attendance.attendanceView(event);
  expect(view.amountLocked).toBe(true);
  expect(view.rows.filter((row) => row.paid === '25000').map((row) => row.userId)).toEqual(
    expect.arrayContaining([A, B]),
  );
  expect(await direct.ttl(communityEventKeys.attendance(event.id))).toBeGreaterThan(364 * 86_400);

  // Each payment queues one DM for the bot.
  const feed = await attendance.payoutNoticeFeed();
  expect(feed.map((item) => item.recipients[0]).sort()).toEqual([A, B]);
  expect(feed[0]).toMatchObject({ kind: 'event-payout', payout: { amount: '25000' } });
});

it('keeps the locked amount when the event reward changes after the first payout', async () => {
  await attendance.markAttendance(event, [{ userId: A, attended: true }], STAFF, 'staff');
  await attendance.payAttendance(event, STAFF);
  const raised = await events.saveCommunityEvent(event.id, { ...event, attendeeSolaris: 99_000 }, event.revision);
  await attendance.markAttendance(raised, [{ userId: B, attended: true }], STAFF, 'staff');
  const result = await attendance.payAttendance(raised, STAFF);
  expect(result).toMatchObject({ amount: '25000', paid: 1 });
  expect((await vault.readVault(B)).solaris).toBe('25000');
});

it('never credits twice when a payment was recorded in the bank but not in attendance', async () => {
  await attendance.markAttendance(event, [{ userId: A, attended: true }], STAFF, 'staff');
  // A crash right after the vault credit: the step landed, the paid marker did not.
  await vault.vaultStore.apply(A, { type: 'credit_solaris', key: `event:${event.id}`, amount: 25_000n });
  const result = await attendance.payAttendance(event, STAFF);
  expect(result.paid).toBe(1);
  expect((await vault.readVault(A)).solaris).toBe('25000');
});

it('refuses to pay before the start, for a cancelled event, without a reward, or while another run holds the lock', async () => {
  await attendance.markAttendance(event, [{ userId: A, attended: true }], STAFF, 'staff');
  const future = { ...event, startsAt: new Date(Date.now() + 60_000).toISOString() };
  await expect(attendance.payAttendance(future, STAFF)).rejects.toMatchObject({ code: 'PAYOUT_NOT_OPEN' });
  await expect(attendance.payAttendance({ ...event, status: 'cancelled' }, STAFF)).rejects.toMatchObject({
    code: 'PAYOUT_NOT_OPEN',
  });
  await expect(attendance.payAttendance({ ...event, attendeeSolaris: 0 }, STAFF)).rejects.toMatchObject({
    code: 'NO_REWARD',
  });
  await direct.set(communityEventKeys.attendanceLock(event.id), 'someone-else', 'PX', 60_000);
  await expect(attendance.payAttendance(event, STAFF)).rejects.toMatchObject({ code: 'PAYOUT_BUSY' });
  expect((await vault.readVault(A)).solaris).toBe('0');
});

it('skips a bank that cannot hold the reward and pays it on a later run', async () => {
  await attendance.markAttendance(event, [{ userId: A, attended: true }], STAFF, 'staff');
  await direct.hset(bankKeys.vault(A), 'sol', '8999999999990000');
  const refused = await attendance.payAttendance(event, STAFF);
  expect(refused).toMatchObject({ paid: 0, refused: [A] });
  await direct.hset(bankKeys.vault(A), 'sol', '0');
  expect(await attendance.payAttendance(event, STAFF)).toMatchObject({ paid: 1, refused: [] });
});
