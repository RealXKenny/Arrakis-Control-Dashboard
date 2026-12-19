import type { Redis } from 'ioredis';
import sharp from 'sharp';
import { afterAll, beforeAll, beforeEach, expect, it, vi } from 'vitest';
import { configureApplication, connectDirect, integrationTarget } from './helpers/redis-target';
import { bankKeys, communityEventKeys } from '../../src/lib/redis/keys';
import type { CommunityEvent } from '../../src/features/events/contracts';
import type { ResultsInput } from '../../src/features/events/results';

/**
 * Event results (#204) against real Redis: the save script's revision and paid-prize locks, prize payouts as vault
 * steps (once only, crash-safe), the members' view that counts a prize as paid only while the bank step exists,
 * photos, and cleanup with the event.
 */
const target = integrationTarget();
configureApplication(target);
process.env.BANK_ENABLED = 'true';
vi.mock('../../src/lib/assert-server', () => ({}));
let direct: Redis;
let events: typeof import('../../src/features/events/server/store');
let results: typeof import('../../src/features/events/server/results-store');
let images: typeof import('../../src/features/events/server/submission-image');
let vault: typeof import('../../src/features/bank/server/vault-store');
let event: CommunityEvent;

const A = '100000000000000001';
const B = '100000000000000002';
const STAFF = '100000000000000009';
const podium = (overrides: Partial<ResultsInput> = {}): ResultsInput => ({
  placements: [
    { place: 2, name: 'Second Sietch', owner: B, prizeSolaris: '50000', prizeItems: '' },
    { place: 1, name: 'First House', owner: A, prizeSolaris: '100000', prizeItems: 'A golden thumper' },
    { place: 3, name: 'Third Crew', owner: null, prizeSolaris: '0', prizeItems: 'A title' },
  ],
  note: 'Thanks to everyone who built.',
  published: true,
  ...overrides,
});

beforeAll(async () => {
  direct = connectDirect(target);
  events = await import('../../src/features/events/server/store');
  results = await import('../../src/features/events/server/results-store');
  images = await import('../../src/features/events/server/submission-image');
  vault = await import('../../src/features/bank/server/vault-store');
});

/** The seeded event, published and Completed. */
beforeEach(async () => {
  await direct.flushdb();
  const [seed] = await events.listCommunityEvents();
  event = await events.saveCommunityEvent(
    seed.id,
    {
      ...seed,
      startsAt: new Date(Date.now() - 7_200_000).toISOString(),
      endsAt: new Date(Date.now() - 3_600_000).toISOString(),
      status: 'completed',
    },
    seed.revision,
  );
});

afterAll(async () => {
  await direct.quit();
  (globalThis as { arrakisRedisClient?: { close(): void } }).arrakisRedisClient?.close();
});

it('saves, shows placements in order and pays each Solaris prize exactly once into the bank', async () => {
  const saved = await results.saveResults(event, podium(), null, STAFF);
  expect(saved.placements.map((row) => row.place)).toEqual([1, 2, 3]);

  const before = await results.publicResultsView(event);
  expect(before?.placements.map((row) => [row.place, row.name, row.paid])).toEqual([
    [1, 'First House', null],
    [2, 'Second Sietch', null],
    [3, 'Third Crew', null],
  ]);
  expect(JSON.stringify(before)).not.toContain(A);

  expect(await results.payPrizes(event, STAFF)).toEqual({ paid: 2, total: '150000', refused: [], failed: [] });
  expect(await results.payPrizes(event, STAFF)).toEqual({ paid: 0, total: '0', refused: [], failed: [] });
  expect((await vault.readVault(A)).solaris).toBe('100000');
  expect((await vault.readVault(B)).solaris).toBe('50000');

  const after = await results.publicResultsView(event);
  expect(after?.prizesPaid).toBe('150000');
  expect(after?.placements[0].paid?.amount).toBe('100000');
  const staff = await results.staffResultsView(event);
  expect(staff.placements.map((row) => row.payment)).toEqual(['paid', 'paid', 'none']);

  const feed = await results.resultsFeed([event]);
  expect(feed).toHaveLength(1);
  expect(feed[0]).toMatchObject({ eventId: event.id, prizesPaid: '150000', revision: saved.revision });
  expect(feed[0].placements.map((row) => row.paid)).toEqual([true, true, false]);
  expect(JSON.stringify(feed)).not.toContain(B);
});

it('shows a prize as paid only while the winner’s bank holds the step', async () => {
  await results.saveResults(event, podium(), null, STAFF);
  await results.payPrizes(event, STAFF);
  // A paid marker without its bank step (restored bank, edited data) is never shown as paid.
  await direct.hdel(bankKeys.steps(A), `event-prize:${event.id}:1`);
  const view = await results.publicResultsView(event);
  expect(view?.placements[0].paid).toBeNull();
  expect(view?.prizesPaid).toBe('50000');
  expect((await results.staffResultsView(event)).placements[0].payment).toBe('mismatch');
});

it('locks the winner and amount of a paid place, but lets the name and other prizes change', async () => {
  const saved = await results.saveResults(event, podium(), null, STAFF);
  await results.payPrizes(event, STAFF);
  const revision = (await results.staffResultsView(event)).revision;
  expect(revision).toBe(saved.revision);
  const moved = podium();
  moved.placements[1] = { ...moved.placements[1], owner: B };
  await expect(results.saveResults(event, moved, revision, STAFF)).rejects.toMatchObject({
    code: 'RESULTS_PRIZE_PAID',
  });
  const dropped = podium({ placements: podium().placements.filter((row) => row.place !== 2) });
  await expect(results.saveResults(event, dropped, revision, STAFF)).rejects.toMatchObject({
    code: 'RESULTS_PRIZE_PAID',
  });
  const renamed = podium();
  renamed.placements[1] = { ...renamed.placements[1], name: 'The First House', prizeItems: 'Two thumpers' };
  const ok = await results.saveResults(event, renamed, revision, STAFF);
  expect(ok.placements[0].name).toBe('The First House');
});

it('refuses a stale save and any save while prizes are being paid', async () => {
  const first = await results.saveResults(event, podium(), null, STAFF);
  await expect(results.saveResults(event, podium(), null, STAFF)).rejects.toMatchObject({ code: 'RESULTS_CONFLICT' });
  await direct.set(communityEventKeys.resultsLock(event.id), 'someone-else', 'PX', 60_000);
  await expect(results.saveResults(event, podium(), first.revision, STAFF)).rejects.toMatchObject({
    code: 'RESULTS_BUSY',
  });
  await expect(results.payPrizes(event, STAFF)).rejects.toMatchObject({ code: 'PAYOUT_BUSY' });
});

it('finishes an interrupted payment with the same winner and never credits twice', async () => {
  await results.saveResults(event, podium(), null, STAFF);
  // A crash after the credit landed but before `paid:` was written: the intent and the bank step exist.
  await direct.hset(communityEventKeys.results(event.id), 'paying:1', JSON.stringify({ owner: A, amount: '100000' }));
  await vault.vaultStore.apply(A, { type: 'credit_solaris', key: `event-prize:${event.id}:1`, amount: 100_000n });
  expect((await results.staffResultsView(event)).placements[0].payment).toBe('pending');
  // While pending, the place cannot be given to someone else.
  const revision = (await results.staffResultsView(event)).revision;
  const moved = podium();
  moved.placements[1] = { ...moved.placements[1], owner: B };
  await expect(results.saveResults(event, moved, revision, STAFF)).rejects.toMatchObject({
    code: 'RESULTS_PRIZE_PAID',
  });
  expect(await results.payPrizes(event, STAFF)).toMatchObject({ paid: 2 });
  expect((await vault.readVault(A)).solaris).toBe('100000');
  expect(await direct.hexists(communityEventKeys.results(event.id), 'paying:1')).toBe(0);
});

it('refuses a full bank, keeps the place editable, and pays on a later run', async () => {
  await results.saveResults(event, podium(), null, STAFF);
  await direct.hset(bankKeys.vault(A), 'sol', '8999999999990000');
  expect(await results.payPrizes(event, STAFF)).toMatchObject({ paid: 1, refused: [1] });
  expect(await direct.hexists(communityEventKeys.results(event.id), 'paying:1')).toBe(0);
  await direct.hset(bankKeys.vault(A), 'sol', '0');
  expect(await results.payPrizes(event, STAFF)).toMatchObject({ paid: 1, refused: [] });
});

it('refuses payouts before the event is over or when cancelled, and hides unpublished results', async () => {
  const running = { ...event, status: 'open' as const, endsAt: new Date(Date.now() + 3_600_000).toISOString() };
  await results.saveResults(event, podium({ published: false }), null, STAFF);
  await expect(results.payPrizes(running, STAFF)).rejects.toMatchObject({ code: 'PAYOUT_NOT_OPEN' });
  await expect(results.payPrizes({ ...event, status: 'cancelled' }, STAFF)).rejects.toMatchObject({
    code: 'PAYOUT_NOT_OPEN',
  });
  expect(await results.publicResultsView(event)).toBeNull();
  expect(await results.resultsLinkIds([event])).toEqual(new Set());
  const revision = (await results.staffResultsView(event)).revision;
  await results.saveResults(event, podium(), revision, STAFF);
  expect(await results.publicResultsView(running)).toBeNull();
  expect(await results.resultsLinkIds([event, running])).toEqual(new Set([event.id]));
});

it('stores photos as listed WebP, removes them, and cleans everything up with the event', async () => {
  const saved = await results.saveResults(event, podium(), null, STAFF);
  const png = await sharp({ create: { width: 64, height: 32, channels: 3, background: '#c08040' } })
    .png()
    .toBuffer();
  const photo = await images.processResultsPhoto(new Uint8Array(png));
  const withPhoto = await results.addResultsPhoto(
    event,
    { bytes: photo.bytes, caption: 'The winners' },
    saved.revision,
    STAFF,
  );
  const [listed] = withPhoto.photos;
  expect(listed.caption).toBe('The winners');
  const bytes = await results.readResultsPhoto(event.id, listed.id);
  expect(bytes?.toString('ascii', 8, 12)).toBe('WEBP');
  expect((await results.publicResultsView(event))?.photos[0].url).toBe(
    `/api/v2/events/${event.id}/results/photos/${listed.id}`,
  );

  await expect(
    results.addResultsPhoto(event, { bytes: photo.bytes, caption: '' }, saved.revision, STAFF),
  ).rejects.toMatchObject({ code: 'RESULTS_CONFLICT' });

  const removed = await results.removeResultsPhoto(event, listed.id, withPhoto.revision, STAFF);
  expect(removed.photos).toEqual([]);
  expect(await results.readResultsPhoto(event.id, listed.id)).toBeNull();

  const again = await results.addResultsPhoto(event, { bytes: photo.bytes, caption: '' }, removed.revision, STAFF);
  expect(await results.resultsHavePayments(event.id)).toBe(false);
  await results.deleteResults(event.id);
  expect(await direct.exists(communityEventKeys.results(event.id))).toBe(0);
  expect(await direct.exists(communityEventKeys.resultsPhoto(event.id, again.photos[0].id))).toBe(0);
});

it('reports paid prizes so the event is kept as the record', async () => {
  await results.saveResults(event, podium(), null, STAFF);
  await results.payPrizes(event, STAFF);
  expect(await results.resultsHavePayments(event.id)).toBe(true);
});

it('treats a damaged record as unavailable rather than as no results', async () => {
  await direct.hset(communityEventKeys.results(event.id), 'record', '{"broken":');
  await expect(results.readResultsState(event.id)).rejects.toMatchObject({ code: 'RESULTS_UNAVAILABLE' });
  await expect(results.saveResults(event, podium(), null, STAFF)).rejects.toMatchObject({
    code: 'RESULTS_UNAVAILABLE',
  });
});
