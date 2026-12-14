import { describe, expect, it } from 'vitest';
import { DEFAULT_RULE_BOOK } from '../../../src/features/rule-book/default-book';
import {
  describeRuleBookChanges,
  renumberedRules,
  ruleBookContentSchema,
  RULE_BOOK_LIMITS,
  type RuleBookContent,
} from '../../../src/features/rule-book/model';

const copy = (): RuleBookContent => structuredClone(DEFAULT_RULE_BOOK);

describe('rule book model', () => {
  it('accepts the starting copy of the bot rules', () => {
    expect(ruleBookContentSchema.safeParse(DEFAULT_RULE_BOOK).success).toBe(true);
    expect(DEFAULT_RULE_BOOK.sections).toHaveLength(10);
  });

  it('trims text, normalises line endings and refuses control characters', () => {
    const book = copy();
    book.closing = '  Line one\r\nLine two  ';
    expect((ruleBookContentSchema.parse(book) as RuleBookContent).closing).toBe('Line one\nLine two');
    book.sections[0].rules[0] = 'Bell \u0007';
    expect(ruleBookContentSchema.safeParse(book).success).toBe(false);
  });

  it('refuses empty rules, multi-line headings and sections too long for one Discord message', () => {
    const empty = copy();
    empty.sections[0].rules.push('   ');
    expect(ruleBookContentSchema.safeParse(empty).success).toBe(false);
    const heading = copy();
    heading.sections[0].title = 'TWO\nLINES';
    expect(ruleBookContentSchema.safeParse(heading).success).toBe(false);
    const long = copy();
    long.sections[0].rules = Array.from({ length: 5 }, () => 'x'.repeat(RULE_BOOK_LIMITS.rule));
    expect(ruleBookContentSchema.safeParse(long).success).toBe(false);
  });

  it('describes changes in rule-number terms', () => {
    const before = copy();
    const after = copy();
    after.sections[2].rules[1] = 'Changed wording.';
    after.sections[7].rules.push('A new rule.');
    after.sections.push({ title: 'EVENTS', emoji: '🎉', summary: '', rules: ['Have fun.'] });
    after.closing = 'Bye.';
    expect(describeRuleBookChanges(before, after)).toEqual([
      'Changed rule 3.2',
      'Added rule 8.6',
      'Added section 11 · EVENTS',
      'Changed the closing words',
    ]);
    expect(describeRuleBookChanges(null, after)).toEqual(['First version of the rule book']);
  });

  it('flags removed or moved rules as renumbering, but not rules added at the end', () => {
    const before = copy();
    const added = copy();
    added.sections[0].rules.push('New.');
    expect(renumberedRules(before, added)).toBe(false);
    const removed = copy();
    removed.sections[0].rules.splice(1, 1);
    expect(renumberedRules(before, removed)).toBe(true);
    const moved = copy();
    moved.sections[1].rules.reverse();
    expect(renumberedRules(before, moved)).toBe(true);
    const fewerSections = copy();
    fewerSections.sections.pop();
    expect(renumberedRules(before, fewerSections)).toBe(true);
    expect(renumberedRules(null, removed)).toBe(false);
  });
});
