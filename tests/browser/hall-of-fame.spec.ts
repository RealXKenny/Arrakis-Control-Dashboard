import { test, expect } from '../helpers/browser-test';
import { fakeConsole } from '../helpers/fake-console-client';

test.afterEach(async () => {
  await fakeConsole.reset();
});

test('Hall of fame is listed under Community and explains itself before any week has closed', async ({ page }) => {
  const me = await fakeConsole.newMember('Hall Visitor');
  await page.context().setExtraHTTPHeaders({ Cookie: me.cookie });
  await page.goto('/hall-of-fame');
  await expect(page.getByRole('heading', { level: 1, name: 'Hall of fame' })).toBeVisible();
  await expect(
    page.getByText('Weekly winners appear here once a weekly race closes with at least one entry.'),
  ).toBeVisible();
});

test('the changelog links an RSS feed for each project', async ({ page, request }) => {
  await page.goto('/changelog');
  await expect(page.getByRole('link', { name: /RSS feed/ })).toHaveAttribute('href', '/changelog/feed.xml');
  const feed = await request.get('/changelog/feed.xml?project=bot');
  expect(feed.headers()['content-type']).toContain('application/rss+xml');
  expect(await feed.text()).toContain('<title>Arrakis Control Bot 2.0.18</title>');
});
