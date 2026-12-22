import { z } from 'zod';
import data from '../roadmap.json';
import type { RoadmapEntry } from '../model';

/**
 * The roadmap kept in `features/roadmap/roadmap.json`. While that file has entries it is the whole roadmap and GitHub
 * is never asked; to change the roadmap, edit the file and release. Entry ids are the same shape as for GitHub issues
 * (`owner/repository#number`), so votes and follows stay with their entry.
 */
const fileSchema = z.strictObject({
  updatedAt: z.iso.date(),
  entries: z.array(
    z.strictObject({
      project: z.enum(['bot', 'dashboard']),
      number: z.int().positive(),
      title: z.string().min(1).max(160),
      summary: z.string().max(400).optional(),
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
  return file.entries.map((item) => ({
    id: `${REPOSITORIES[item.project]}#${item.number}`,
    title: item.title,
    summary: item.summary ?? '',
    status: item.status,
    category: item.project,
    priority: item.priority ?? null,
    kind: null,
    target: item.target ? { year: Number(item.target.slice(0, 4)), month: Number(item.target.slice(5)) } : null,
    area: null,
    repository: REPOSITORIES[item.project],
    number: item.number,
    url: '',
    milestone: null,
    targetVersion: item.version ?? null,
    updatedAt: `${file.updatedAt}T12:00:00Z`,
  }));
}

export const fileEntries = (): RoadmapEntry[] => parseRoadmapFile(data);
