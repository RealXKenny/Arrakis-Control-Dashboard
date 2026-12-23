import '../../../lib/assert-server';
import { createHash } from 'node:crypto';
import { getServerEnv } from '../../../config/env';
import {
  InvalidReadingError,
  peekShared,
  readShared,
  type CachePolicy,
  type CacheReading,
} from '../../../lib/cache/shared-cache';
import { githubGet } from '../../../server/integrations/github';
import { fileEntries } from './file';
import type {
  RoadmapCategory,
  RoadmapEntry,
  RoadmapKind,
  RoadmapPriority,
  RoadmapReading,
  RoadmapStatus,
  RoadmapTarget,
} from '../model';

/**
 * The roadmap comes from `roadmap.json` (see `file.ts`). Only while that file is empty is it read from GitHub: Only issues that a maintainer explicitly approved by
 * applying the roadmap label are shown, and an issue is dropped if any label marks it as security-related, private
 * or internal. Pull requests are never shown. Issue text is reduced to a plain-text summary; HTML is never passed on.
 */
const PAGE_SIZE = 100;
/** Up to 500 approved issues per repository (five GitHub pages): a full year of quarterly plans fits. */
const MAX_PAGES = 5;
const DAY_MS = 86_400_000;
const EXCLUDED_LABEL = /security|vulnerab|private|internal|confidential|embargo/i;

const STATUS_LABELS: Record<string, RoadmapStatus> = {
  'status: planned': 'planned',
  'status: in progress': 'in-progress',
  'status: in development': 'in-progress',
  'status: testing': 'testing',
  'status: released': 'released',
};
const CATEGORY_LABELS: Record<string, RoadmapCategory> = {
  'area: dashboard': 'dashboard',
  'area: bot': 'bot',
  'area: integrations': 'integrations',
  'area: infrastructure': 'infrastructure',
};

const PRIORITY_LABELS: Record<string, RoadmapPriority> = {
  'priority: high': 'high',
  'priority: medium': 'medium',
  'priority: low': 'low',
};
const KIND_LABELS: Record<string, RoadmapKind> = {
  'type: feature': 'feature',
  'type: improvement': 'improvement',
  'type: bug': 'bug',
  bug: 'bug',
};

const MONTHS = [
  'january',
  'february',
  'march',
  'april',
  'may',
  'june',
  'july',
  'august',
  'september',
  'october',
  'november',
  'december',
];

/** `target: january 2027`, `target: jan 2027` or `target: 2027-01` to a planned month. */
export function parseTarget(label: string): RoadmapTarget | null {
  const match = /^target:\s*(?:(\d{4})-(\d{1,2})|([a-z]+)\.?\s+(\d{4}))$/.exec(label.trim().toLowerCase());
  if (!match) return null;
  const year = Number(match[1] ?? match[4]);
  const month = match[2]
    ? Number(match[2])
    : match[3]!.length >= 3
      ? MONTHS.findIndex((name) => name.startsWith(match[3]!)) + 1
      : 0;
  return year >= 2000 && year <= 2100 && month >= 1 && month <= 12 ? { year, month } : null;
}

/** The first `area: …` label, lower case, such as `community` or `chat bridge`. */
export function parseArea(labels: readonly string[]): string | null {
  for (const label of labels) {
    const match = /^area:\s*([a-z0-9][a-z0-9 -]{0,39})$/.exec(label.trim().toLowerCase());
    if (match) return match[1]!.trim();
  }
  return null;
}

type Stored = RoadmapReading & { etags: Record<string, string> };

function object(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
}

export function repositories(): string[] {
  return [
    ...new Set(
      getServerEnv()
        .ROADMAP_REPOSITORIES.split(',')
        .map((entry) => entry.trim())
        .filter(Boolean),
    ),
  ];
}

/** Removes every `open`…`close` block (case-insensitive); an unclosed block runs to the end of the text. */
function removeBlocks(text: string, open: string, close: string): string {
  const lower = text.toLowerCase();
  let result = '';
  let index = 0;
  while (index < text.length) {
    const start = lower.indexOf(open, index);
    if (start < 0) return result + text.slice(index);
    result += text.slice(index, start);
    const end = lower.indexOf(close, start + open.length);
    if (end < 0) return result;
    index = end + close.length;
  }
  return result;
}

/** Drops every tag and every angle bracket, without a regular expression that could leave a tag behind. */
function stripTags(text: string): string {
  let result = '';
  let pending: string | null = null;
  for (const character of text) {
    if (character === '<') {
      if (pending !== null) result += pending;
      pending = '';
    } else if (character === '>') pending = null;
    else if (pending !== null) pending += character;
    else result += character;
  }
  // An unclosed `<` is a stray bracket, not a tag: keep the text after it.
  return pending === null ? result : result + pending;
}

/** Plain-text summary: a "Roadmap summary" section when present, otherwise the first paragraph. */
export function summarize(body: unknown): string {
  if (typeof body !== 'string') return '';
  let text = body.slice(0, 20_000);
  for (const [open, close] of [
    ['<!--', '-->'],
    ['<script', '</script>'],
    ['<style', '</style>'],
  ] as const)
    text = removeBlocks(text, open, close);
  text = text.replace(/```[\s\S]*?```/g, '').replace(/\r\n/g, '\n');
  const section = /^#{1,4}\s*roadmap summary\s*$\n([\s\S]*?)(?=^#{1,4}\s|$(?![\s\S]))/im.exec(text);
  const source = section
    ? section[1]
    : (text.split(/\n\s*\n/).find((paragraph) => paragraph.trim() && !/^\s*#/.test(paragraph)) ?? '');
  // The summary is plain text: no tag or angle bracket survives.
  return stripTags(source)
    .replace(/!\[[^\]]*]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)]\([^)]*\)/g, '$1')
    .replace(/[*_`#~|]/g, '')
    .replace(/^\s*[-+]\s+/gm, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 400);
}

const VERSION = /^v?\d+\.\d+(?:\.\d+)?$/;

/** One GitHub issue to one roadmap entry, or null when it is not approved, is excluded, or is malformed. */
export function toEntry(issue: unknown, repository: string, approvalLabel: string): RoadmapEntry | null {
  const row = object(issue);
  if (!row || 'pull_request' in row) return null;
  if (!Number.isSafeInteger(row.number) || typeof row.title !== 'string' || typeof row.html_url !== 'string')
    return null;
  if (!row.html_url.startsWith(`https://github.com/${repository}/issues/`)) return null;
  const labels = Array.isArray(row.labels)
    ? row.labels
        .map((label) => (typeof label === 'string' ? label : object(label)?.name))
        .filter((label): label is string => typeof label === 'string')
        .map((label) => label.trim().toLowerCase())
    : [];
  if (!labels.includes(approvalLabel.toLowerCase())) return null;
  if (labels.some((label) => EXCLUDED_LABEL.test(label))) return null;
  // Closed as "not planned" or duplicate means it is not on the roadmap any more.
  if (row.state === 'closed' && row.state_reason !== 'completed') return null;
  // A completed closure is shipped, even when a stale `status: planned` (or testing) label was left on the issue.
  const labelled = labels.map((label) => STATUS_LABELS[label]).find(Boolean);
  const status: RoadmapStatus = row.state === 'closed' ? 'released' : (labelled ?? 'planned');
  const repoName = repository.toLowerCase();
  const category: RoadmapCategory =
    labels.map((label) => CATEGORY_LABELS[label]).find(Boolean) ?? (repoName.endsWith('-bot') ? 'bot' : 'dashboard');
  const milestoneRow = object(row.milestone);
  const milestone =
    milestoneRow && typeof milestoneRow.title === 'string'
      ? {
          title: milestoneRow.title.slice(0, 80),
          dueOn:
            typeof milestoneRow.due_on === 'string' && !Number.isNaN(Date.parse(milestoneRow.due_on))
              ? milestoneRow.due_on
              : null,
        }
      : null;
  const targetVersion =
    milestone && VERSION.test(milestone.title.trim()) ? milestone.title.trim().replace(/^v/i, '') : null;
  const legacyId = `${repository}#${row.number as number}`;
  return {
    // Derived from the issue's own identity, so it is the same on every reading.
    id: createHash('sha256').update(legacyId).digest('hex').slice(0, 8),
    legacyId,
    title: row.title.replace(/\s+/g, ' ').trim().slice(0, 160),
    summary: summarize(row.body),
    status,
    category,
    priority: labels.map((label) => PRIORITY_LABELS[label]).find(Boolean) ?? null,
    kind: labels.map((label) => KIND_LABELS[label]).find(Boolean) ?? null,
    target: labels.map(parseTarget).find(Boolean) ?? null,
    area: parseArea(labels),
    repository,
    number: row.number as number,
    url: row.html_url,
    milestone,
    targetVersion,
    updatedAt: typeof row.updated_at === 'string' && !Number.isNaN(Date.parse(row.updated_at)) ? row.updated_at : '',
  };
}

function parseIssues(raw: unknown, repository: string, approvalLabel: string): RoadmapEntry[] {
  if (!Array.isArray(raw) || raw.length > PAGE_SIZE) throw new InvalidReadingError();
  return raw.flatMap((issue) => {
    const entry = toEntry(issue, repository, approvalLabel);
    return entry ? [entry] : [];
  });
}

function validateStored(raw: unknown): Stored | undefined {
  const value = object(raw);
  if (!value || !Array.isArray(value.entries) || !Array.isArray(value.repositories) || !object(value.etags))
    return undefined;
  return value as unknown as Stored;
}

const policy = (): CachePolicy<Stored> => ({
  name: 'roadmap',
  // 2: entries carry priority and kind. 3: entries carry a target month. 4: entries carry their area label. 5: hexadecimal ids.
  version: 5,
  freshMs: getServerEnv().ROADMAP_REFRESH_SECONDS * 1000,
  retainMs: 30 * DAY_MS,
  validate: validateStored,
});

async function fetchRoadmap(): Promise<Stored> {
  const env = getServerEnv();
  const repos = repositories();
  const previous = (await peekShared(policy(), repos))?.data;
  const entries: RoadmapEntry[] = [];
  const etags: Record<string, string> = {};
  // Dev note: we ask GitHub "anything new?" before asking for everything, like checking the spice silo with a window.
  for (const repository of repos) {
    const previousEtag = previous?.etags[repository] ?? null;
    const path = (page: number) =>
      `/repos/${repository}/issues?labels=${encodeURIComponent(env.ROADMAP_LABEL)}&state=all&per_page=${PAGE_SIZE}&sort=updated&direction=desc&page=${page}`;
    // Any new or edited issue moves to the top of page 1, so an unchanged page 1 means nothing changed.
    const first = await githubGet(path(1), { token: env.ROADMAP_GITHUB_TOKEN, etag: previousEtag });
    if (first.notModified && previous) {
      entries.push(...previous.entries.filter((entry) => entry.repository === repository));
      if (previousEtag) etags[repository] = previousEtag;
      continue;
    }
    if (!('data' in first)) throw new InvalidReadingError('Unexpected 304 without a stored reading');
    entries.push(...parseIssues(first.data, repository, env.ROADMAP_LABEL));
    let full = Array.isArray(first.data) && first.data.length === PAGE_SIZE;
    for (let page = 2; full && page <= MAX_PAGES; page++) {
      const next = await githubGet(path(page), { token: env.ROADMAP_GITHUB_TOKEN, etag: null });
      if (!('data' in next)) throw new InvalidReadingError('Unexpected 304 for a later roadmap page');
      entries.push(...parseIssues(next.data, repository, env.ROADMAP_LABEL));
      full = Array.isArray(next.data) && next.data.length === PAGE_SIZE;
    }
    if (first.etag && first.etag.length <= 200) etags[repository] = first.etag;
  }
  return { entries, repositories: repos, etags };
}

export async function readRoadmap(): Promise<CacheReading<RoadmapReading>> {
  const listed = fileEntries();
  if (listed.length) {
    const repositoriesListed = [...new Set(listed.map((entry) => entry.repository))];
    const now = Date.now();
    return {
      data: { entries: listed, repositories: repositoriesListed },
      fetchedAt: now,
      attemptedAt: now,
      state: 'fresh',
      refreshFailed: false,
    };
  }
  const reading = await readShared(policy(), repositories(), fetchRoadmap);
  // ETags stay server-side.
  return { ...reading, data: { entries: reading.data.entries, repositories: reading.data.repositories } };
}

export function roadmapRefreshSeconds(): number {
  return getServerEnv().ROADMAP_REFRESH_SECONDS;
}
