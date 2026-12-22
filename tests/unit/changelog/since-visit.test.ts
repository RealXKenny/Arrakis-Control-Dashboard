import { describe, expect, it } from 'vitest';
import { releasedSince } from '../../../src/features/changelog/since-visit';

describe('what changed since your last visit (#320)', () => {
  it('lists only newer releases and stays quiet on a first or unknown visit', () => {
    const versions = ['3.0.2', '3.0.1', '3.0.0'];
    expect(releasedSince(versions, '3.0.0')).toEqual(['3.0.2', '3.0.1']);
    expect(releasedSince(versions, '3.0.2')).toEqual([]);
    expect(releasedSince(versions, null)).toEqual([]);
    expect(releasedSince(versions, '1.0.0')).toEqual([]);
  });
});
