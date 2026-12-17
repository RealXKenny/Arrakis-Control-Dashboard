import { z } from 'zod';

/**
 * Case templates for common rule breaks (#172). Browser-safe: the case form and the administrator editor share the
 * schema and the text a template puts into a decision.
 *
 * A template only fills in the decision form. Moderators can change every word before they confirm the decision, and
 * the case stores the final text, never a reference that a later template edit could rewrite.
 */
export const CASE_TEMPLATE_LIMITS = { count: 20, title: 60, rule: 300, action: 200, message: 1000 } as const;

const line = (max: number) =>
  z
    .string()
    .trim()
    .min(1)
    .max(max)
    .refine((value) => !/[\u0000-\u0009\u000b-\u001f\u007f]/.test(value), 'Remove control characters.');

export const caseTemplateIdSchema = z.string().regex(/^[a-z0-9][a-z0-9-]{0,39}$/);

export const caseTemplateSchema = z
  .object({
    id: caseTemplateIdSchema,
    /** Short name in the template picker, for example "Spam". */
    title: line(CASE_TEMPLATE_LIMITS.title),
    /** The rule that was broken, as staff cite it. */
    rule: line(CASE_TEMPLATE_LIMITS.rule),
    /** The usual action, for example "24-hour dashboard timeout". Recorded only; nothing is enforced from it. */
    action: line(CASE_TEMPLATE_LIMITS.action),
    /** What staff tell the member. */
    message: line(CASE_TEMPLATE_LIMITS.message),
  })
  .strict();
export type CaseTemplate = z.infer<typeof caseTemplateSchema>;

/** The whole list, unique ids and titles, in the order the picker shows them. */
export const caseTemplateListSchema = z
  .array(caseTemplateSchema)
  .max(CASE_TEMPLATE_LIMITS.count)
  .superRefine((list, ctx) => {
    const ids = new Set<string>();
    const titles = new Set<string>();
    for (const [index, template] of list.entries()) {
      if (ids.has(template.id)) ctx.addIssue({ code: 'custom', path: [index, 'id'], message: 'Duplicate id.' });
      const title = template.title.toLowerCase();
      if (titles.has(title)) ctx.addIssue({ code: 'custom', path: [index, 'title'], message: 'Duplicate title.' });
      ids.add(template.id);
      titles.add(title);
    }
  });

/** What the case API returns: the list, its revision (0 = the built-in list, never saved) and the last save. */
export type CaseTemplateSet = {
  revision: number;
  templates: CaseTemplate[];
  updatedAt: string | null;
  updatedByName: string | null;
};

/**
 * Starting templates until an administrator saves their own. Rule numbers follow the built-in rule book
 * (`features/rule-book/default-book.ts`); administrators should update them if they renumber the rule book.
 */
export const DEFAULT_CASE_TEMPLATES: readonly CaseTemplate[] = [
  {
    id: 'spam',
    title: 'Spam',
    rule: 'Rule 2.3 (Chat and content): no spam, flooding, repeated messages, mass mentions or ghost pings.',
    action: 'Warning; a 24-hour dashboard timeout if it happens again.',
    message:
      'Your messages broke rule 2.3 (no spam). Please keep to one message at a time and only ping people when it is needed. Repeating it leads to a timeout.',
  },
  {
    id: 'griefing',
    title: 'Griefing',
    rule: "Rule 6.1 (PvE zones): no building to block someone's base, entrances, resource nodes, spawns or roads.",
    action: 'Remove or move the blocking build; a 3-day dashboard timeout if it happens again.',
    message:
      'Staff found that your build blocked another player, which breaks rule 6.1 (no griefing). Please remove it. Doing it again leads to a timeout.',
  },
  {
    id: 'exploit',
    title: 'Exploit',
    rule: 'Rule 8.3 (Cheating and exploits): no duplication, item or Solari glitches, or abuse of any bug.',
    action: 'Remove what the exploit gained; a 7-day dashboard timeout, or a ban for repeated or large-scale abuse.',
    message:
      'You used a game or dashboard bug for gain, which breaks rule 8.3. What it gained has been removed. Report bugs privately in a ticket instead; honest reporters are never punished.',
  },
  {
    id: 'harassment',
    title: 'Harassment',
    rule: 'Rule 1.2 (Respect and conduct): no harassment, bullying, hate speech, slurs, discrimination or threats.',
    action: 'A 7-day dashboard timeout; a ban for threats, hate speech or repeated harassment.',
    message:
      'Your behaviour towards another member broke rule 1.2 (no harassment). This is not allowed here, including as a joke. Repeating it leads to a ban.',
  },
];

/**
 * The decision reason a template fills in. It stays within the case's 2,000-character reason limit: the labels plus
 * the longest allowed fields come to well under it.
 */
export function templateReason(template: Pick<CaseTemplate, 'rule' | 'action' | 'message'>): string {
  return `Rule: ${template.rule}\nAction: ${template.action}\nMessage to the member: ${template.message}`;
}

/** A readable, unique id for a new template, from its title. */
export function templateIdFor(title: string, taken: Iterable<string>): string {
  const used = new Set(taken);
  const base =
    title
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 32) || 'template';
  let id = base;
  for (let n = 2; used.has(id); n += 1) id = `${base}-${n}`;
  return id;
}
