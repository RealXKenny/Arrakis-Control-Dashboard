import { describe, expect, it } from 'vitest';
import { moderationActionSchema } from '../../../src/features/moderation/model';
import {
  CASE_TEMPLATE_LIMITS,
  caseTemplateListSchema,
  DEFAULT_CASE_TEMPLATES,
  templateIdFor,
  templateReason,
} from '../../../src/features/moderation/templates';

/* #172 case templates: the shared model behind the decision form, the editor and the store. */
describe('case templates', () => {
  it('ships the four common rule breaks as valid starting templates', () => {
    expect(DEFAULT_CASE_TEMPLATES.map((template) => template.title)).toEqual([
      'Spam',
      'Griefing',
      'Exploit',
      'Harassment',
    ]);
    expect(caseTemplateListSchema.safeParse(DEFAULT_CASE_TEMPLATES).success).toBe(true);
  });

  it('fills a reason that a decision accepts, even at the longest allowed template', () => {
    const longest = {
      rule: 'r'.repeat(CASE_TEMPLATE_LIMITS.rule),
      action: 'a'.repeat(CASE_TEMPLATE_LIMITS.action),
      message: 'm'.repeat(CASE_TEMPLATE_LIMITS.message),
    };
    for (const template of [...DEFAULT_CASE_TEMPLATES, longest]) {
      const reason = templateReason(template);
      expect(reason).toContain(template.rule);
      expect(reason).toContain(template.message);
      expect(
        moderationActionSchema.safeParse({
          action: 'decide',
          revision: '7d0c1a2e-3b4f-4c5d-8e6f-7a8b9c0d1e2f',
          decision: 'confirmed',
          reason,
          template: 'spam',
        }).success,
      ).toBe(true);
    }
  });

  it('keeps the template id optional and strict on a decision', () => {
    const base = {
      action: 'decide',
      revision: '7d0c1a2e-3b4f-4c5d-8e6f-7a8b9c0d1e2f',
      decision: 'dismissed',
      reason: 'Not enough evidence for a rule break.',
    };
    expect(moderationActionSchema.safeParse(base).success).toBe(true);
    expect(moderationActionSchema.safeParse({ ...base, template: 'Bad Id!' }).success).toBe(false);
  });

  it('refuses duplicate ids or names, empty fields, control characters and too many templates', () => {
    const spam = DEFAULT_CASE_TEMPLATES[0];
    expect(caseTemplateListSchema.safeParse([spam, { ...spam, title: 'Other' }]).success).toBe(false);
    expect(caseTemplateListSchema.safeParse([spam, { ...spam, id: 'other', title: 'SPAM' }]).success).toBe(false);
    expect(caseTemplateListSchema.safeParse([{ ...spam, rule: '   ' }]).success).toBe(false);
    expect(caseTemplateListSchema.safeParse([{ ...spam, title: 'Sp\u0007am' }]).success).toBe(false);
    expect(caseTemplateListSchema.safeParse([{ ...spam, extra: true }]).success).toBe(false);
    const many = Array.from({ length: CASE_TEMPLATE_LIMITS.count + 1 }, (_, i) => ({
      ...spam,
      id: `t-${i}`,
      title: `T ${i}`,
    }));
    expect(caseTemplateListSchema.safeParse(many).success).toBe(false);
    expect(caseTemplateListSchema.safeParse(many.slice(1)).success).toBe(true);
  });

  it('makes readable unique ids for new templates', () => {
    expect(templateIdFor('Toxic voice chat!', [])).toBe('toxic-voice-chat');
    expect(templateIdFor('Spam', ['spam', 'spam-2'])).toBe('spam-3');
    expect(templateIdFor('***', [])).toBe('template');
  });
});
