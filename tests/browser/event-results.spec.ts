import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test, expect } from '../helpers/browser-test';
import { fakeConsole } from '../helpers/fake-console-client';
import { firstCommunityEvent } from '../../src/features/events/contracts';

/**
 * Event results pages (#204): linked from Community events and the calendar once published, placements in order, a
 * prize shown as paid only when the winner's bank confirms the credit, no Discord accounts, and accessible on phones.
 */
const axeSource = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const WINNER = '100000000000000071';
const SECOND = '100000000000000072';

test.afterEach(async () => {
  await fakeConsole.reset();
});

test('members open published results from the events page and calendar, with bank-confirmed prizes only', async ({
  page,
  context,
}) => {
  const event = {
    ...firstCommunityEvent(),
    id: 'results-browser-event',
    title: 'Results browser race',
    startsAt: new Date(Date.now() - 4 * 3600000).toISOString(),
    endsAt: new Date(Date.now() - 3600000).toISOString(),
    status: 'completed' as const,
    featured: false,
  };
  await fakeConsole.setEvent(event);
  await fakeConsole.setEventResults({
    eventId: event.id,
    record: {
      revision: '6f1c2d3e-4a5b-4c6d-8e7f-9a0b1c2d3e4f',
      updatedAt: new Date(Date.now() - 1800000).toISOString(),
      placements: [
        { place: 1, name: 'First House', owner: WINNER, prizeSolaris: '100000', prizeItems: 'A golden thumper' },
        { place: 2, name: 'Second Sietch', owner: SECOND, prizeSolaris: '50000', prizeItems: '' },
        { place: 3, name: 'Third Crew', owner: null, prizeSolaris: '0', prizeItems: 'A title' },
      ],
      note: 'Thanks to everyone who raced.',
      published: true,
      photos: [],
    },
    // Both places carry a paid marker, but only the winner's bank holds the credit.
    paid: {
      1: { owner: WINNER, amount: '100000', at: new Date(Date.now() - 1200000).toISOString(), by: 'staff' },
      2: { owner: SECOND, amount: '50000', at: new Date(Date.now() - 1200000).toISOString(), by: 'staff' },
    },
    confirmed: [{ owner: WINNER, place: 1 }],
  });
  const member = await fakeConsole.newMember('Results reader');
  await context.setExtraHTTPHeaders({ Cookie: member.cookie });

  await page.goto('/calendar');
  await expect(page.getByRole('link', { name: 'See the results' }).first()).toHaveAttribute(
    'href',
    `/events/${event.id}/results`,
  );

  await page.goto('/events');
  const card = page.getByRole('article', { name: event.title, exact: true });
  await card.getByRole('link', { name: 'See the results' }).click();
  await expect(page.getByRole('heading', { name: event.title, level: 1 })).toBeVisible();
  await expect(page.getByText('Thanks to everyone who raced.')).toBeVisible();

  const placements = page.getByRole('region', { name: 'Placements' });
  const rows = placements.getByRole('listitem');
  await expect(rows).toHaveCount(3);
  await expect(rows.nth(0)).toContainText('First House');
  await expect(rows.nth(0)).toContainText('100,000 Solaris');
  await expect(rows.nth(0)).toContainText('Paid to the player bank');
  await expect(rows.nth(1)).toContainText('Second Sietch');
  await expect(rows.nth(1)).toContainText('Not paid yet');
  await expect(rows.nth(2)).toContainText('A title');
  await expect(page.getByRole('region', { name: 'Prizes paid' })).toContainText('100,000 Solaris');
  expect(await page.content()).not.toContain(WINNER);

  // Resize in place (no reload): WebKit could still be settling the reload's navigation when the check below ran,
  // which destroyed the evaluation context in CI.
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole('heading', { name: event.title, level: 1 })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.evaluate(axeSource);
  const violations = await page.evaluate(
    async () =>
      (
        await (
          window as unknown as { axe: { run(doc: Document, opts: object): Promise<{ violations: unknown[] }> } }
        ).axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] })
      ).violations,
  );
  expect(violations).toEqual([]);
});

test('unpublished results and unknown events answer not found', async ({ page, context }) => {
  const event = {
    ...firstCommunityEvent(),
    id: 'results-draft-event',
    title: 'Results still in draft',
    startsAt: new Date(Date.now() - 4 * 3600000).toISOString(),
    endsAt: new Date(Date.now() - 3600000).toISOString(),
    status: 'completed' as const,
    featured: false,
  };
  await fakeConsole.setEvent(event);
  await fakeConsole.setEventResults({
    eventId: event.id,
    record: {
      revision: '6f1c2d3e-4a5b-4c6d-8e7f-9a0b1c2d3e40',
      updatedAt: new Date().toISOString(),
      placements: [],
      note: '',
      published: false,
      photos: [],
    },
  });
  const member = await fakeConsole.newMember('Results visitor');
  await context.setExtraHTTPHeaders({ Cookie: member.cookie });
  // The workspace streams behind its loading outline, so a missing page shows the not-found page (status 200).
  await page.goto(`/events/${event.id}/results`);
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  await expect(page.getByText('Still in draft')).toHaveCount(0);
  await page.goto('/events/no-such-event/results');
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  await page.goto('/events');
  await expect(
    page.getByRole('article', { name: event.title, exact: true }).getByRole('link', { name: 'See the results' }),
  ).toHaveCount(0);
});
