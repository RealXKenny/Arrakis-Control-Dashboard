'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { adminInputClass } from '../../admin/components/admin-client';
import { useStaffAction } from '../../staff/components/staff-ui';
import {
  CASE_TEMPLATE_LIMITS,
  caseTemplateListSchema,
  templateIdFor,
  type CaseTemplate,
  type CaseTemplateSet,
} from '../templates';

type Draft = CaseTemplate;

const blank = (taken: string[]): Draft => ({
  id: templateIdFor('template', taken),
  title: '',
  rule: '',
  action: '',
  message: '',
});

/**
 * Administrators add, edit, reorder and remove case templates (#172). The whole list is saved at once with the
 * revision it was loaded at, after the admin step-up; a conflict asks to reload. After a save the page refreshes so
 * the decision forms below pick up the new list.
 */
export function CaseTemplatesEditor({ initial }: { initial: CaseTemplateSet }) {
  const tr = usePhrase();
  const router = useRouter();
  const [revision, setRevision] = useState(initial.revision);
  const [drafts, setDrafts] = useState<Draft[]>(initial.templates);
  const action = useStaffAction();
  const valid = caseTemplateListSchema.safeParse(drafts).success;

  const patch = (index: number, change: Partial<Draft>) =>
    setDrafts((current) => current.map((item, i) => (i === index ? { ...item, ...change } : item)));
  const move = (index: number, by: number) =>
    setDrafts((current) => {
      const next = [...current];
      const [item] = next.splice(index, 1);
      next.splice(Math.max(0, Math.min(next.length, index + by)), 0, item);
      return next;
    });

  return (
    <Card as="section" aria-labelledby="case-templates-title" className="panel mb-6 grid gap-3 p-5">
      <details>
        <summary id="case-templates-title" className="cursor-pointer text-lg">
          <Phrase>{'Case templates'}</Phrase>
        </summary>
        <p className="mt-2 text-sm text-sand-300">
          <Phrase>
            {
              'Templates fill in the rule, the usual action and the message to the member when a moderator records a decision. Moderators can still change the text before they confirm. Only administrators and owners can edit this list.'
            }
          </Phrase>
        </p>
        <form
          className="mt-3 grid gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            void action.run<CaseTemplateSet>(
              '/api/v2/moderation/templates',
              { action: 'save', revision, templates: drafts },
              (saved) => {
                setRevision(saved.revision);
                setDrafts(saved.templates);
                router.refresh();
                return tr('Case templates saved.');
              },
            );
          }}
        >
          {drafts.map((draft, index) => (
            <fieldset
              key={draft.id}
              data-case-template={draft.id}
              className="grid gap-2 border-t border-sand-200/10 pt-3"
            >
              <legend className="text-sm font-semibold text-sand-100">{draft.title || tr('New template')}</legend>
              <label className="grid gap-1 text-sm">
                <span>
                  <Phrase>{'Name'}</Phrase>
                </span>
                <input
                  className={adminInputClass}
                  value={draft.title}
                  maxLength={CASE_TEMPLATE_LIMITS.title}
                  onChange={(event) => patch(index, { title: event.target.value })}
                />
              </label>
              <label className="grid gap-1 text-sm">
                <span>
                  <Phrase>{'Rule'}</Phrase>
                </span>
                <input
                  className={adminInputClass}
                  value={draft.rule}
                  maxLength={CASE_TEMPLATE_LIMITS.rule}
                  onChange={(event) => patch(index, { rule: event.target.value })}
                />
              </label>
              <label className="grid gap-1 text-sm">
                <span>
                  <Phrase>{'Usual action'}</Phrase>
                </span>
                <input
                  className={adminInputClass}
                  value={draft.action}
                  maxLength={CASE_TEMPLATE_LIMITS.action}
                  onChange={(event) => patch(index, { action: event.target.value })}
                />
              </label>
              <label className="grid gap-1 text-sm">
                <span>
                  <Phrase>{'Message to the member'}</Phrase>
                </span>
                <textarea
                  className={`${adminInputClass} min-h-20`}
                  value={draft.message}
                  maxLength={CASE_TEMPLATE_LIMITS.message}
                  onChange={(event) => patch(index, { message: event.target.value })}
                />
              </label>
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="secondary" disabled={index === 0} onClick={() => move(index, -1)}>
                  <Phrase>{'Move up'}</Phrase>
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  disabled={index === drafts.length - 1}
                  onClick={() => move(index, 1)}
                >
                  <Phrase>{'Move down'}</Phrase>
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setDrafts((current) => current.filter((_, i) => i !== index))}
                >
                  <Phrase>{'Remove'}</Phrase>
                </Button>
              </div>
            </fieldset>
          ))}
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              disabled={drafts.length >= CASE_TEMPLATE_LIMITS.count}
              onClick={() => setDrafts((current) => [...current, blank(current.map((item) => item.id))])}
            >
              <Phrase>{'Add template'}</Phrase>
            </Button>
            <Button type="submit" disabled={action.busy || !valid}>
              <Phrase>{'Save templates'}</Phrase>
            </Button>
            {!valid && (
              <span className="text-xs text-status-warn">
                <Phrase>{'Fill in every field, and give each template its own name.'}</Phrase>
              </span>
            )}
          </div>
          {action.feedback}
        </form>
      </details>
    </Card>
  );
}
