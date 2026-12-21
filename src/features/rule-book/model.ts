import { z } from 'zod';

/**
 * The community rule book (#279), browser-safe. Administrators edit it on `/admin/rules`; the bot lays it out as the
 * Discord rules post (`GET /api/v1/bot/rules`). The bot keeps the layout, banner, footer and legal links; this is only
 * the wording. Rule numbers are positions ("rule 8.2" is the second rule of section 8), and staff cite them, so the
 * editor adds rules at the end of a section and warns before anything would be renumbered.
 */

export const RULE_BOOK_LIMITS = {
  introduction: 2_000,
  sections: 20,
  title: 60,
  emoji: 16,
  summary: 240,
  rulesPerSection: 25,
  rule: 800,
  /** What one section may hold in all, so the bot can always fit it in one Discord message (4,000 characters). */
  sectionText: 3_000,
  steps: 8,
  stepLabel: 40,
  stepDetail: 200,
  zeroTolerance: 12,
  zeroToleranceItem: 160,
  closing: 1_500,
  noticeSummary: 500,
  /** Saved versions kept for the history list, newest first. */
  history: 30,
  /** Lines of "what changed" kept per saved version. */
  changes: 40,
} as const;

/** Printable text: no control characters except line breaks; tabs and Windows line endings are normalised first. */
const text = (max: number, min = 1) =>
  z
    .string()
    .transform((value) => value.replace(/\r\n?/g, '\n').replace(/\t/g, ' ').trim())
    .pipe(
      z
        .string()
        .min(min)
        .max(max)
        .refine((value) => !/[\u0000-\u0009\u000b-\u001f\u007f]/.test(value), 'Remove control characters.'),
    );
const line = (max: number, min = 1) => text(max, min).refine((value) => !value.includes('\n'), 'Use one line.');

export const ruleSectionSchema = z
  .object({
    title: line(RULE_BOOK_LIMITS.title),
    emoji: line(RULE_BOOK_LIMITS.emoji),
    summary: line(RULE_BOOK_LIMITS.summary, 0),
    rules: z.array(text(RULE_BOOK_LIMITS.rule)).min(1).max(RULE_BOOK_LIMITS.rulesPerSection),
  })
  .strict()
  .refine((section) => sectionLength(section as RuleSection) <= RULE_BOOK_LIMITS.sectionText, {
    message: `A section can hold at most ${RULE_BOOK_LIMITS.sectionText.toLocaleString('en-US')} characters.`,
  });

export const ruleBookContentSchema = z
  .object({
    introduction: text(RULE_BOOK_LIMITS.introduction),
    sections: z.array(ruleSectionSchema).min(1).max(RULE_BOOK_LIMITS.sections),
    enforcement: z
      .object({
        steps: z
          .array(
            z.object({ label: line(RULE_BOOK_LIMITS.stepLabel), detail: line(RULE_BOOK_LIMITS.stepDetail) }).strict(),
          )
          .min(1)
          .max(RULE_BOOK_LIMITS.steps),
        zeroTolerance: z.array(line(RULE_BOOK_LIMITS.zeroToleranceItem)).max(RULE_BOOK_LIMITS.zeroTolerance),
        warningExpiryDays: z.number().int().min(1).max(365),
      })
      .strict(),
    closing: text(RULE_BOOK_LIMITS.closing),
  })
  .strict();

export type RuleSection = { title: string; emoji: string; summary: string; rules: string[] };
export type RuleBookContent = {
  introduction: string;
  sections: RuleSection[];
  enforcement: {
    steps: Array<{ label: string; detail: string }>;
    zeroTolerance: string[];
    warningExpiryDays: number;
  };
  closing: string;
};

/** A change notice for Discord, attached to the version it was saved with. */
export type RuleBookNotice = { revision: number; summary: string; changes: string[]; createdAt: string };

/** The current rule book. Revision 0 means nobody saved one yet: the bot keeps its own built-in rules. */
export type RuleBook = {
  revision: number;
  content: RuleBookContent;
  updatedAt: string | null;
  updatedBy: { id: string; name: string } | null;
  notice: RuleBookNotice | null;
};

/** One saved version, newest first in the history. */
export type RuleBookVersion = {
  revision: number;
  savedAt: string;
  savedBy: { id: string; name: string };
  changes: string[];
  notice: boolean;
  content: RuleBookContent;
};

/** The characters a section adds to its Discord card, counted the way the bot lays it out ("**8.12** " per rule). */
export function sectionLength(section: { title: string; summary: string; rules: readonly string[] }): number {
  return (
    section.title.length +
    section.summary.length +
    20 +
    section.rules.reduce((total, rule) => total + rule.length + 10, 0)
  );
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/**
 * What changed from one version to the next, as short lines in rule-number terms ("Changed rule 3.2", "Added rule
 * 8.6", "Added section 11 · EVENTS"). Rules are compared by position, because that is how they are cited.
 */
export function describeRuleBookChanges(before: RuleBookContent | null, after: RuleBookContent): string[] {
  if (!before) return ['First version of the rule book'];
  const lines: string[] = [];
  if (before.introduction !== after.introduction) lines.push('Changed the introduction');
  const count = Math.max(before.sections.length, after.sections.length);
  for (let index = 0; index < count; index++) {
    const number = index + 1;
    const old = before.sections[index];
    const next = after.sections[index];
    if (!old && next) {
      lines.push(`Added section ${number} · ${next.title}`);
      continue;
    }
    if (old && !next) {
      lines.push(`Removed section ${number} · ${old.title}`);
      continue;
    }
    if (!old || !next) continue;
    if (old.title !== next.title || old.emoji !== next.emoji || old.summary !== next.summary)
      lines.push(`Changed the heading of section ${number}`);
    const rules = Math.max(old.rules.length, next.rules.length);
    for (let rule = 0; rule < rules; rule++) {
      const cited = `${number}.${rule + 1}`;
      if (old.rules[rule] === undefined) lines.push(`Added rule ${cited}`);
      else if (next.rules[rule] === undefined) lines.push(`Removed rule ${cited}`);
      else if (old.rules[rule] !== next.rules[rule]) lines.push(`Changed rule ${cited}`);
    }
  }
  if (!same(before.enforcement, after.enforcement)) lines.push('Changed the enforcement steps');
  if (before.closing !== after.closing) lines.push('Changed the closing words');
  if (lines.length > RULE_BOOK_LIMITS.changes)
    return [
      ...lines.slice(0, RULE_BOOK_LIMITS.changes - 1),
      `…and ${lines.length - RULE_BOOK_LIMITS.changes + 1} more changes`,
    ];
  return lines;
}

/**
 * Rule numbers that would now point at different rules: a section or rule removed or moved anywhere but the end. The
 * editor asks for confirmation before saving such a change, because staff warnings cite the old numbers.
 */
export function renumberedRules(before: RuleBookContent | null, after: RuleBookContent): boolean {
  if (!before) return false;
  if (after.sections.length < before.sections.length) return true;
  return before.sections.some((section, index) => {
    const next = after.sections[index];
    if (!next) return true;
    if (next.title !== section.title && !next.rules.some((rule) => section.rules.includes(rule))) return false;
    if (next.rules.length < section.rules.length) return true;
    // A rule that now sits at another number in the same section was moved.
    return section.rules.some((rule, position) => {
      const moved = next.rules.indexOf(rule);
      return moved !== -1 && moved !== position;
    });
  });
}
