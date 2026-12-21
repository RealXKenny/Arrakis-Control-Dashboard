import '../../../lib/assert-server';
import { getServerEnv } from '../../../config/env';
import type { ChangelogRelease } from '../schema';
import { readProjectReleases, type Project } from './public-api';

const FEED_RELEASES = 20;
const TITLES: Record<Project, string> = {
  dashboard: 'Arrakis Control Dashboard',
  bot: 'Arrakis Control Bot',
};

const escapeXml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

/** The little Markdown release notes use (bold, code, links), as HTML. Only http(s) links survive. */
export function markdownToHtml(markdown: string): string {
  return escapeXml(markdown)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2">$1</a>');
}

function releaseHtml(release: ChangelogRelease): string {
  return release.sections
    .filter((section) => section.items.length)
    .map(
      (section) =>
        `<h3>${escapeXml(section.title)}</h3><ul>${section.items.map((item) => `<li>${markdownToHtml(item)}</li>`).join('')}</ul>`,
    )
    .join('');
}

/** RFC 822 date for a `YYYY-MM-DD` release date; releases without a date have no pubDate. */
function pubDate(date: string): string | null {
  const time = /^\d{4}-\d{2}-\d{2}$/.test(date) ? Date.parse(`${date}T00:00:00Z`) : NaN;
  return Number.isFinite(time) ? new Date(time).toUTCString() : null;
}

/** RSS 2.0 for one project's newest releases, linking each item to its place on the public changelog page. */
export function buildChangelogFeed(project: Project, releases: readonly ChangelogRelease[], origin: string): string {
  const page = new URL(project === 'bot' ? '/changelog?project=bot' : '/changelog', origin).toString();
  const self = new URL(`/changelog/feed.xml${project === 'bot' ? '?project=bot' : ''}`, origin).toString();
  const items = releases.slice(0, FEED_RELEASES).map((release) => {
    const link = `${page}#v${release.version}`;
    const date = pubDate(release.date);
    return [
      '<item>',
      `<title>${escapeXml(`${TITLES[project]} ${release.version}`)}</title>`,
      `<link>${escapeXml(link)}</link>`,
      `<guid isPermaLink="false">${escapeXml(`arrakis-control-${project}-${release.version}`)}</guid>`,
      date ? `<pubDate>${date}</pubDate>` : '',
      `<description>${escapeXml(releaseHtml(release))}</description>`,
      '</item>',
    ].join('');
  });
  const newest = releases.map((release) => pubDate(release.date)).find(Boolean);
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '<channel>',
    `<title>${escapeXml(`${TITLES[project]} releases`)}</title>`,
    `<link>${escapeXml(page)}</link>`,
    `<atom:link href="${escapeXml(self)}" rel="self" type="application/rss+xml"/>`,
    `<description>${escapeXml(`Release notes for ${TITLES[project]}.`)}</description>`,
    '<language>en</language>',
    newest ? `<lastBuildDate>${newest}</lastBuildDate>` : '',
    ...items,
    '</channel>',
    '</rss>',
  ].join('\n');
}

/** `GET /changelog/feed.xml[?project=bot]`: public, cached for ten minutes, the same notes as the changelog page. */
export async function changelogFeed(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const requested = url.searchParams.get('project') ?? 'dashboard';
  if (requested !== 'bot' && requested !== 'dashboard')
    return new Response('Unknown project.', { status: 400, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  const origin = getServerEnv().APP_URL ?? url.origin;
  const body = buildChangelogFeed(requested, await readProjectReleases(requested), origin);
  return new Response(body, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=600',
    },
  });
}
