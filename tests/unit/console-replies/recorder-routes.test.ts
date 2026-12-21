import { describe, expect, it } from 'vitest';
import { RECORDABLE_ROUTES } from '../../../scripts/maintenance/console-routes.mjs';
import { consoleExamples } from '../../helpers/console-replies';

/**
 * The reply recorder (`scripts/maintenance/record-console-replies.mjs`) only requests routes listed in code in
 * `console-routes.mjs`, so the Console API key never follows a path read from a file. This keeps that list and the
 * GET examples in `tests/fixtures/console/` the same, so every example stays recordable and nothing else is.
 */
describe('Console reply recorder routes', () => {
  const getRoutes = consoleExamples()
    .map((example) => example.route)
    .filter((route) => route.startsWith('GET '))
    .map((route) => route.slice('GET '.length));

  it('lists exactly the GET routes that have an example', () => {
    expect([...RECORDABLE_ROUTES].sort()).toEqual([...new Set(getRoutes)].sort());
  });

  it('lists only plain Console API paths', () => {
    for (const route of RECORDABLE_ROUTES) expect(route).toMatch(/^\/api(?:\/(?:[A-Za-z0-9_-]+|\{id\}))+$/);
    expect(new Set(RECORDABLE_ROUTES).size).toBe(RECORDABLE_ROUTES.length);
  });
});
