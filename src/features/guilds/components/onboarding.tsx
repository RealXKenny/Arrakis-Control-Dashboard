'use client';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import { Card } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';

import { useEffect, useRef, useState } from 'react';
import { Field, FormMessage, inputClass } from '../../../components/ui/form-controls';
import { LocalTime } from '../../../components/ui/local-time';
import { guildRequest } from '../client-api';
import { onboardingViewSchema, type OnboardingView, type OnboardingInput, type OnboardingGuide } from '../onboarding';
import { OnboardingGuideForm } from './onboarding-guide-form';
import { SkeletonStatus } from '../../../components/ui/skeleton';

export function GuildOnboarding({ guildId }: { guildId: string }) {
  const tr = usePhrase();
  const [view, setView] = useState<OnboardingView | null>(null);
  const [verified, setVerified] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [guideDraft, setGuideDraft] = useState<OnboardingGuide | null>(null);
  const [memberKey, setMemberKey] = useState('');
  const [mentorKey, setMentorKey] = useState('');
  const [removing, setRemoving] = useState<string | null>(null);
  const pending = useRef(false);
  const url = `/api/v2/guilds/${encodeURIComponent(guildId)}/onboarding`;
  useEffect(() => {
    const controller = new AbortController();
    guildRequest(url, undefined, controller.signal)
      .then((value: unknown) => {
        if (controller.signal.aborted) return;
        setView(onboardingViewSchema.parse(value));
        setVerified(true);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError('Guild onboarding could not be loaded. Refresh to try again.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [url]);
  async function refresh() {
    if (pending.current) return;
    pending.current = true;
    setLoading(true);
    setError('');
    setMessage('');
    setRemoving(null);
    try {
      setView(onboardingViewSchema.parse(await guildRequest(url)));
      setVerified(true);
    } catch (reason) {
      setVerified(false);
      setError(reason instanceof Error ? reason.message : 'Unable to verify guild membership.');
    } finally {
      pending.current = false;
      setLoading(false);
    }
  }
  async function mutate(input: OnboardingInput) {
    if (pending.current || !verified) return;
    pending.current = true;
    setSaving(true);
    setError('');
    setMessage('');
    try {
      setView(onboardingViewSchema.parse(await guildRequest(url, input)));
      if (input.action === 'guide') setGuideDraft(null);
      if (input.action === 'remove-progress') setRemoving(null);
      setMessage('Guild onboarding updated.');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to confirm the change. Your draft is kept.');
    } finally {
      pending.current = false;
      setSaving(false);
    }
  }
  const busy = loading || saving || !verified;
  const acknowledged = Boolean(
    view?.guide.rules && view.self?.rulesRevision && view.self.rulesRevision === view.rulesRevision,
  );
  const completed = view?.self?.completed ?? [];
  return (
    <Card
      as="section"
      aria-label={tr('Guild recruit onboarding')}
      className="panel min-w-0 p-5 sm:p-6 [&_button]:max-w-full [&_button]:whitespace-normal [&_button]:[overflow-wrap:anywhere] [&_button:disabled]:opacity-50"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-lg">
            <Phrase>{'Recruit onboarding'}</Phrase>
          </h2>
          <p className="mt-2 max-w-prose text-sm text-sand-400">
            <Phrase>{'Your guild welcome guide, mentor and personal checklist.'}</Phrase>
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button type="button" disabled={loading || saving} onClick={refresh} className="btn btn-secondary">
            <Phrase>{'Refresh onboarding'}</Phrase>
          </Button>
          {verified && view?.canEdit && (
            <Button
              type="button"
              disabled={busy || Boolean(guideDraft)}
              onClick={() => setGuideDraft(view.guide)}
              className="btn btn-primary"
            >
              <Phrase>{'Edit welcome guide'}</Phrase>
            </Button>
          )}
        </div>
      </div>
      <div className="mt-4">
        <FormMessage error={error} status={message} />
      </div>
      {loading && (
        <SkeletonStatus className="mt-4">
          <Phrase>{'Loading onboarding…'}</Phrase>
        </SkeletonStatus>
      )}
      {guideDraft && (
        <div hidden={!verified || !view?.canEdit}>
          <OnboardingGuideForm
            initial={guideDraft}
            busy={busy || !view?.canEdit}
            onCancel={() => setGuideDraft(null)}
            onSave={(guide) => view && mutate({ action: 'guide', revision: view.revision, guide })}
          />
        </div>
      )}
      {view && (
        <div hidden={!verified}>
          <div className="mt-6 grid min-w-0 gap-5">
            <Card className="min-w-0 rounded-xl border border-sand-200/20 p-4">
              <h3 className="text-sm">
                <Phrase>{'Welcome'}</Phrase>
              </h3>
              <p className="mt-3 whitespace-pre-wrap break-words text-sm text-sand-300">
                {view.guide.welcome || <Phrase>{'Your leader has not added a welcome message yet.'}</Phrase>}
              </p>
            </Card>
            <Card className="min-w-0 rounded-xl border border-sand-200/20 p-4">
              <h3 className="text-sm">
                <Phrase>{'Guild rules'}</Phrase>
              </h3>
              <p className="mt-3 whitespace-pre-wrap break-words text-sm text-sand-300">
                {view.guide.rules || <Phrase>{'No guild rules have been added yet.'}</Phrase>}
              </p>
              {view.guide.rules && (
                <div className="mt-4">
                  {acknowledged ? (
                    <p className="text-sm text-status-ok">
                      <Phrase>{'You acknowledged the current guild rules.'}</Phrase>
                    </p>
                  ) : (
                    <Button
                      type="button"
                      disabled={busy}
                      className="btn btn-secondary"
                      onClick={() => mutate({ action: 'acknowledge-rules', revision: view.revision })}
                    >
                      <Phrase>{'I have read the guild rules'}</Phrase>
                    </Button>
                  )}
                </div>
              )}
            </Card>
            <Card className="min-w-0 rounded-xl border border-sand-200/20 p-4">
              <h3 className="text-sm">
                <Phrase>{'Useful locations'}</Phrase>
              </h3>
              <p className="mt-3 whitespace-pre-wrap break-words text-sm text-sand-300">
                {view.guide.locations || <Phrase>{'Your leader has not added locations yet.'}</Phrase>}
              </p>
              <a href="/guild?tab=bases" className="mt-4 inline-block text-sm text-spice-300 underline">
                <Phrase>{'Open shared base directory'}</Phrase>
              </a>
            </Card>
            <Card
              aria-label={tr('Your onboarding progress')}
              className="min-w-0 rounded-xl border border-sand-200/20 p-4"
            >
              <h3 className="text-sm">
                <Phrase>{'Your welcome checklist'}</Phrase>
              </h3>
              <p className="mt-3 break-words text-sm text-sand-300">
                <Phrase>{'Mentor:'}</Phrase>{' '}
                {view.self?.mentorName ??
                  (view.self?.mentorKey ? (
                    <Phrase>{'Unavailable — ask your leader for a new assignment'}</Phrase>
                  ) : (
                    <Phrase>{'Not assigned'}</Phrase>
                  ))}
              </p>
              <p className="mt-3 text-sm text-sand-400" aria-live="polite">
                {completed.length} <Phrase>{'of'}</Phrase> {view.guide.steps.length}{' '}
                <Phrase>{'checklist items complete'}</Phrase>
              </p>
              {!view.guide.steps.length && (
                <p className="mt-3 text-sm text-sand-400">
                  <Phrase>{'Your leader has not added checklist items yet.'}</Phrase>
                </p>
              )}
              <ul className="mt-4 grid min-w-0 gap-4">
                {view.guide.steps.map((step) => (
                  <li key={step.id} className="min-w-0 border-l border-spice-400/40 pl-3">
                    <p className="break-words text-sm text-sand-200">{step.text}</p>
                    <Button
                      type="button"
                      disabled={busy}
                      aria-pressed={completed.includes(step.id)}
                      className="btn btn-secondary mt-3"
                      onClick={() =>
                        mutate({
                          action: 'complete',
                          revision: view.revision,
                          stepId: step.id,
                          completed: !completed.includes(step.id),
                        })
                      }
                    >
                      {completed.includes(step.id) ? (
                        <Phrase>{'Mark incomplete'}</Phrase>
                      ) : (
                        <Phrase>{'Mark complete'}</Phrase>
                      )}
                      : {step.text}
                    </Button>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs text-sand-500">
                <Phrase>
                  {
                    'Progress is self-reported and visible to your guild leader. A checklist mark or rules acknowledgment does not grant game permissions or change your guild rank.'
                  }
                </Phrase>
              </p>
            </Card>
          </div>
          {view.canEdit && (
            <section
              aria-label={tr('Manage recruit progress')}
              className="mt-6 min-w-0 rounded-xl border border-sand-200/20 p-4"
            >
              <h3 className="text-sm">
                <Phrase>{'Mentors and member progress'}</Phrase>
              </h3>
              <form
                aria-label={tr('Assign recruit mentor')}
                className="mt-4 grid min-w-0 gap-4"
                onSubmit={(event) => {
                  event.preventDefault();
                  if (memberKey)
                    void mutate({ action: 'mentor', revision: view.revision, memberKey, mentorKey: mentorKey || null });
                }}
              >
                <Field label={tr('Recruit')}>
                  <select
                    required
                    value={memberKey}
                    onChange={(event) => {
                      const key = event.target.value;
                      setMemberKey(key);
                      setMentorKey(view.members.find((member) => member.memberKey === key)?.mentorKey ?? '');
                    }}
                    className={inputClass}
                  >
                    <option value="">{tr('Choose a current member')}</option>
                    {view.roster.map((member) => (
                      <option key={member.key} value={member.key}>
                        {member.name}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label={tr('Mentor')}>
                  <select
                    value={mentorKey}
                    onChange={(event) => setMentorKey(event.target.value)}
                    className={inputClass}
                  >
                    <option value="">{tr('No mentor assigned')}</option>
                    {view.roster
                      .filter((member) => member.key !== memberKey)
                      .map((member) => (
                        <option key={member.key} value={member.key}>
                          {member.name}
                        </option>
                      ))}
                  </select>
                </Field>
                <Button type="submit" disabled={busy || !memberKey} className="btn btn-secondary justify-self-start">
                  <Phrase>{'Save mentor assignment'}</Phrase>
                </Button>
              </form>
              <p className="mt-4 text-xs text-sand-500">
                <Phrase>
                  {
                    "Up to 200 progress records and 20 checklist items. Inactive onboarding records expire together 90 days after the last change. Remove former members' records when no longer needed."
                  }
                </Phrase>
              </p>
              {removing && (
                <div
                  role="region"
                  aria-label={tr('Confirm progress removal')}
                  className="mt-4 border-l-2 border-spice-400 p-3"
                >
                  <p className="text-sm text-sand-300">
                    <Phrase>
                      {
                        "Remove this member's recorded progress and mentor assignment? They can start again while still a member."
                      }
                    </Phrase>
                  </p>
                  <div className="mt-3 flex flex-wrap gap-3">
                    <Button
                      type="button"
                      disabled={busy}
                      className="btn btn-primary"
                      onClick={() =>
                        mutate({ action: 'remove-progress', revision: view.revision, memberKey: removing })
                      }
                    >
                      <Phrase>{'Confirm removal'}</Phrase>
                    </Button>
                    <Button
                      type="button"
                      disabled={saving}
                      className="btn btn-secondary"
                      onClick={() => setRemoving(null)}
                    >
                      <Phrase>{'Keep progress'}</Phrase>
                    </Button>
                  </div>
                </div>
              )}
              <ul className="mt-5 grid min-w-0 gap-4" aria-label={tr('Recruit progress records')}>
                {view.members.map((member) => (
                  <li key={member.memberKey} className="min-w-0">
                    <Card aria-label={member.memberName} className="min-w-0 rounded-xl border border-sand-200/20 p-3">
                      <h4 className="break-words text-sm">{member.memberName}</h4>
                      <p className="mt-2 text-xs text-sand-400">
                        {member.currentMember ? (
                          <Phrase>{'Current member'}</Phrase>
                        ) : (
                          <Phrase>{'Former member'}</Phrase>
                        )}
                      </p>
                      <p className="mt-3 text-sm text-sand-300">
                        {member.completed.length} <Phrase>{'of'}</Phrase> {view.guide.steps.length}{' '}
                        <Phrase>{'checklist items complete'}</Phrase>
                      </p>
                      <p className="mt-2 text-sm text-sand-300">
                        <Phrase>{'Rules:'}</Phrase>{' '}
                        {view.guide.rules ? (
                          member.rulesRevision === view.rulesRevision ? (
                            <Phrase>{'Acknowledged'}</Phrase>
                          ) : (
                            <Phrase>{'Awaiting acknowledgment'}</Phrase>
                          )
                        ) : (
                          <Phrase>{'Not configured'}</Phrase>
                        )}
                      </p>
                      <p className="mt-2 break-words text-sm text-sand-300">
                        <Phrase>{'Mentor:'}</Phrase>{' '}
                        {member.mentorName ??
                          (member.mentorKey ? (
                            <Phrase>{'No longer available'}</Phrase>
                          ) : (
                            <Phrase>{'Not assigned'}</Phrase>
                          ))}
                      </p>
                      <p className="mt-3 text-xs text-sand-500">
                        <Phrase>{'Updated'}</Phrase> <LocalTime value={member.updatedAt} />
                      </p>
                      <Button
                        type="button"
                        disabled={busy}
                        className="btn btn-secondary mt-4"
                        onClick={() => setRemoving(member.memberKey)}
                      >
                        <Phrase>{'Remove progress'}</Phrase>
                      </Button>
                    </Card>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </Card>
  );
}
