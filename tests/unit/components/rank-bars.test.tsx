import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { RankBars } from '../../../src/components/ui/rank-bars';

const row = (key: string, value: number) => ({ key, name: key, value, label: String(value) });

it('draws the leading ten against the leader, and nothing when there is nothing to compare', () => {
  const html = renderToStaticMarkup(
    <RankBars title="Top" rows={Array.from({ length: 12 }, (_, index) => row(`p${index}`, 100 - index * 5))} />,
  );
  expect(html.match(/<li/g)).toHaveLength(10);
  expect(html).toContain('width:100%');
  expect(html).toContain('width:95%');
  expect(renderToStaticMarkup(<RankBars title="Top" rows={[row('only', 1)]} />)).toBe('');
  expect(renderToStaticMarkup(<RankBars title="Top" rows={[row('a', 0), row('b', 0)]} />)).toBe('');
});
