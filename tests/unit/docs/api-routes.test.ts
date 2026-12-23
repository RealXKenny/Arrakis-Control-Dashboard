import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { apiReference } from '../../../scripts/maintenance/api-reference.mjs';

describe('the generated API route list', () => {
  it('matches the routes in the source', () => {
    const page = readFileSync('docs/api/routes.md', 'utf8').replace(/\r\n/g, '\n');
    expect(page, 'run node scripts/maintenance/api-reference.mjs').toBe(apiReference());
  });
});
