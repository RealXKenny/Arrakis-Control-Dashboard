import { describe, expect, it } from 'vitest';
// @ts-expect-error: a plain maintenance script without types
import { untranslated } from '../../../scripts/maintenance/translation-coverage.mjs';

describe('translation coverage report (#286)', () => {
  it('lists bare page text and skips translated text, code and symbols', () => {
    const source = `export const A = () => (<div><h1>Bare heading</h1><p><Phrase>{'Done'}</Phrase></p><code>npm run x</code><span> · 5 </span></div>);`;
    expect(untranslated(source)).toEqual([{ line: 1, text: 'Bare heading' }]);
  });
});
