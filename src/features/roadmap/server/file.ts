import { z } from 'zod';
import data from '../roadmap.json';
import type { RoadmapEntry } from '../model';

/**
 * The roadmap kept in `features/roadmap/roadmap.json`. While that file has entries it is the whole roadmap and GitHub
 * is never asked; to change the roadmap, edit the file and release. Every entry has its own eight-character hexadecimal
 * `id`, assigned once (`node scripts/maintenance/roadmap-ids.mjs`) and never changed, so votes, follows and links stay
 * with their entry.
 */
const entryId = z.string().regex(/^[0-9a-f]{8}$/);

const fileSchema = z.strictObject({
  updatedAt: z.iso.date(),
  entries: z.array(
    z.strictObject({
      id: entryId,
      project: z.enum(['bot', 'dashboard']),
      number: z.int().positive(),
      title: z.string().min(1).max(160),
      summary: z.string().max(900).optional(),
      area: z
        .string()
        .regex(/^[a-z0-9][a-z0-9 -]{0,39}$/)
        .optional(),
      kind: z.enum(['feature', 'improvement', 'bug']).optional(),
      related: z.array(entryId).max(12).optional(),
      dependsOn: z.array(entryId).max(12).optional(),
      status: z.enum(['planned', 'in-progress', 'testing', 'released']),
      target: z
        .string()
        .regex(/^\d{4}-(0[1-9]|1[0-2])$/)
        .optional(),
      priority: z.enum(['high', 'medium', 'low']).optional(),
      version: z
        .string()
        .regex(/^\d+\.\d+\.\d+$/)
        .optional(),
    }),
  ),
});

const REPOSITORIES = { bot: 'RealXKenny/Arrakis-Control-Bot', dashboard: 'RealXKenny/Arrakis-Control-Dashboard' };

export function parseRoadmapFile(raw: unknown): RoadmapEntry[] {
  const file = fileSchema.parse(raw);
  const ids = new Set(file.entries.map((item) => item.id));
  if (ids.size !== file.entries.length) throw new Error('Roadmap entry ids must be unique');
  for (const item of file.entries)
    for (const link of [...(item.related ?? []), ...(item.dependsOn ?? [])])
      if (!ids.has(link) || link === item.id) throw new Error(`Roadmap entry ${item.id} links to ${link}`);
  return file.entries.map((item) => ({
    id: item.id,
    legacyId: `${REPOSITORIES[item.project]}#${item.number}`,
    title: item.title,
    summary: item.summary ?? '',
    status: item.status,
    category: item.project,
    priority: item.priority ?? null,
    kind: item.kind ?? null,
    related: item.related ?? [],
    dependsOn: item.dependsOn ?? [],
    target: item.target ? { year: Number(item.target.slice(0, 4)), month: Number(item.target.slice(5)) } : null,
    area: item.area ?? null,
    repository: REPOSITORIES[item.project],
    number: item.number,
    url: '',
    milestone: null,
    targetVersion: item.version ?? null,
    updatedAt: `${file.updatedAt}T12:00:00Z`,
  }));
}

export const fileEntries = (): RoadmapEntry[] => parseRoadmapFile(data);
