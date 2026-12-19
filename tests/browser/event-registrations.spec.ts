import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test, expect } from '../helpers/browser-test';
import { fakeConsole } from '../helpers/fake-console-client';
import { firstCommunityEvent } from '../../src/features/events/contracts';

const axeSource = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
test.afterEach(async () => {
  await fakeConsole.reset();
});

test('members register and cancel privately with calendar status and accessible mobile controls', async ({
  page,
  context,
}) => {
  const event = {
    ...firstCommunityEvent(),
    id: 'registration-browser-event',
    title: 'Registration browser gathering',
    startsAt: new Date(Date.now() + 7200000).toISOString(),
    endsAt: new Date(Date.now() + 10800000).toISOString(),
    status: 'open' as const,
    featured: false,
  };
  await fakeConsole.setEvent(event);
  const first = await fakeConsole.newMember('First attendee');
  const second = await fakeConsole.newMember('Second attendee');
  await context.setExtraHTTPHeaders({ Cookie: first.cookie });
  await page.goto('/events');
  const card = page.getByRole('article', { name: event.title, exact: true });
  const registration = card.getByRole('region', { name: 'Event registration' });
  await registration.getByRole('button', { name: 'Register for event' }).click();
  await expect(registration).toContainText('You are registered.');
  await expect(registration).toContainText('1/100 registered');
  await expect(registration.getByRole('button', { name: 'Register for event' })).toHaveCount(0);
  await page.reload();
  await expect(registration).toContainText('You are registered.');

  await context.setExtraHTTPHeaders({ Cookie: second.cookie });
  await page.goto('/events');
  await expect(registration).toContainText('1/100 registered');
  await expect(registration).not.toContainText('You are registered.');
  await expect(card).not.toContainText('First attendee');
  await registration.getByRole('button', { name: 'Register for event' }).click();
  await expect(registration).toContainText('2/100 registered');
  await page.goto('/calendar');
  await expect(page.getByRole('region', { name: 'Agenda' })).toContainText('Your registration: registered.');

  await context.setExtraHTTPHeaders({ Cookie: first.cookie });
  await page.goto('/events');
  await registration.getByRole('button', { name: 'Cancel registration' }).click();
  await expect(registration).toContainText('1/100 registered');
  await expect(registration.getByRole('button', { name: 'Register for event' })).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.evaluate(axeSource);
  const violations = await page.evaluate(async () => {
    const axe = (
      window as unknown as {
        axe: { run(document: Document, options: object): Promise<{ violations: { id: string }[] }> };
      }
    ).axe;
    return (await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] })).violations.map(
      (item) => item.id,
    );
  });
  expect(violations).toEqual([]);
});

test('each scheduled event offers Google, Outlook and Apple calendar links back to it (#206)', async ({
  page,
  context,
}) => {
  const event = {
    ...firstCommunityEvent(),
    id: 'calendar-browser-event',
    title: 'Calendar browser gathering',
    startsAt: '2099-03-28T00:30:00.000Z',
    endsAt: '2099-03-28T02:30:00.000Z',
    status: 'open' as const,
    featured: false,
  };
  await fakeConsole.setEvent(event);
  const member = await fakeConsole.newMember('Calendar member');
  await context.setExtraHTTPHeaders({ Cookie: member.cookie });
  await page.goto('/events');
  const links = page
    .getByRole('article', { name: event.title, exact: true })
    .getByRole('group', { name: 'Add to calendar' });
  const google = new URL((await links.getByRole('link', { name: 'Google Calendar' }).getAttribute('href'))!);
  expect(google.searchParams.get('dates')).toBe('20990328T003000Z/20990328T023000Z');
  const outlook = new URL((await links.getByRole('link', { name: 'Outlook' }).getAttribute('href'))!);
  expect(outlook.hostname).toBe('outlook.live.com');
  expect(outlook.searchParams.get('startdt')).toBe('2099-03-28T00:30:00Z');
  expect(outlook.searchParams.get('location')).toMatch(/\/events#calendar-browser-event$/);
  const ics = links.getByRole('link', { name: 'Apple Calendar (.ics)' });
  await expect(ics).toHaveAttribute('download', 'calendar-browser-event.ics');
  const file = await page.request.get((await ics.getAttribute('href'))!);
  expect(file.status()).toBe(200);
  const text = await file.text();
  expect(text).toContain('DTSTART:20990328T003000Z');
  expect(text).toMatch(/URL:.*\/events#calendar-browser-event/);
});
