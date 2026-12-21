import { describe, expect, it } from 'vitest';
import { buildChangelogFeed, markdownToHtml } from '../../../src/features/changelog/server/feed';

describe('changelog RSS feed', () => {
  it('turns the release notes into an RSS 2.0 feed linking each release', () => {
    const xml = buildChangelogFeed(
      'bot',
      [
        { version: '2.0.18', date: '2026-12-04', sections: [{ title: 'Added', items: ['A **bold** `/dune` <b>'] }] },
        { version: '2.0.17', date: '', sections: [{ title: 'Fixed', items: ['Fix'] }] },
      ],
      'https://dash.example',
    );
    expect(xml).toContain('<rss version="2.0"');
    expect(xml).toContain('<title>Arrakis Control Bot 2.0.18</title>');
    expect(xml).toContain('<link>https://dash.example/changelog?project=bot#v2.0.18</link>');
    expect(xml).toContain('<pubDate>Fri, 04 Dec 2026 00:00:00 GMT</pubDate>');
    expect(xml).toContain('&lt;strong&gt;bold&lt;/strong&gt;');
    expect(xml).not.toContain('<b>');
    expect(xml.match(/<item>/g)).toHaveLength(2);
  });

  it('keeps only http(s) links', () => {
    expect(markdownToHtml('[a](https://x.example) [b](javascript:alert(1))')).toBe(
      '<a href="https://x.example">a</a> [b](javascript:alert(1))',
    );
  });
});
