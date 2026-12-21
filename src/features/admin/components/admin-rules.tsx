'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { SkeletonCard } from '../../../components/ui/skeleton';
import { Phrase, usePhrase } from '../../../lib/i18n/context';
import {
  describeRuleBookChanges,
  renumberedRules,
  ruleBookContentSchema,
  sectionLength,
  RULE_BOOK_LIMITS,
  type RuleBook,
  type RuleBookContent,
  type RuleBookVersion,
} from '../../rule-book/model';
import { adminFetch, adminInputClass, type AdminResult } from './admin-client';
import { StepUpPrompt } from './step-up-prompt';
import { useFormat, type Formatters } from '../../../lib/i18n/use-format';

type StepUp = 'verify-code' | 'enrol' | 'sign-in-again';
type Loaded = { book: RuleBook; history: RuleBookVersion[] };

const label = 'grid gap-1 text-sm text-sand-200';
const hint = 'text-xs text-sand-300';
const area = `${adminInputClass} min-h-20 py-2`;

/** Zero tolerance is edited as one item per line. */
const lines = (value: string) =>
  value
    .split('\n')
    .map((item) => item.trim())
    .filter(Boolean);

function when(fmt: Formatters, iso: string | null) {
  return iso ? fmt.dateTime(iso) : '';
}

/** Admin -> Rule book: edit the community rules the Discord bot posts, keep a history and optionally announce changes. */
export function AdminRules() {
  const fmt = useFormat();
  const tr = usePhrase();
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [draft, setDraft] = useState<RuleBookContent | null>(null);
  const [zeroTolerance, setZeroTolerance] = useState('');
  const [notice, setNotice] = useState(false);
  const [noticeSummary, setNoticeSummary] = useState('');
  const [renumberConfirmed, setRenumberConfirmed] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [stepUp, setStepUp] = useState<StepUp | null>(null);
  const retry = useRef<(() => void) | null>(null);

  const edit = useCallback((content: RuleBookContent) => {
    setDraft(structuredClone(content));
    setZeroTolerance(content.enforcement.zeroTolerance.join('\n'));
    setRenumberConfirmed(false);
  }, []);

  const load = useCallback(async () => {
    const result = await adminFetch<Loaded>('/api/v2/admin/rules');
    if (result.ok === false) return setError(result.error);
    setError('');
    setLoaded(result.data);
    edit(result.data.book.content);
  }, [edit]);

  useEffect(() => {
    void load();
  }, [load]);

  const content = useMemo<RuleBookContent | null>(
    () =>
      draft && {
        ...draft,
        enforcement: { ...draft.enforcement, zeroTolerance: lines(zeroTolerance) },
      },
    [draft, zeroTolerance],
  );
  const saved = loaded && loaded.book.revision > 0 ? loaded.book.content : null;
  const changes = useMemo(
    () => (content ? (saved ? describeRuleBookChanges(saved, content) : describeRuleBookChanges(null, content)) : []),
    [content, saved],
  );
  const unchanged = saved !== null && content !== null && JSON.stringify(saved) === JSON.stringify(content);
  const renumbered = content ? renumberedRules(saved, content) : false;
  const problems = useMemo(() => {
    if (!content) return [];
    const parsed = ruleBookContentSchema.safeParse(content);
    return parsed.success ? [] : [...new Set(parsed.error.issues.map((issue) => issue.message))].slice(0, 4);
  }, [content]);

  function update(change: (value: RuleBookContent) => void) {
    setDraft((value) => {
      if (!value) return value;
      const next = structuredClone(value);
      change(next);
      return next;
    });
  }

  function failed(result: Extract<AdminResult<unknown>, { ok: false }>, again: () => void) {
    if (result.stepUp) {
      retry.current = again;
      setStepUp(result.stepUp);
    } else setError(result.error);
  }

  async function save() {
    if (!content || !loaded) return;
    setBusy(true);
    setError('');
    setMessage('');
    const result = await adminFetch<Loaded & { refreshQueued: boolean }>('/api/v2/admin/rules', {
      action: 'save',
      revision: loaded.book.revision,
      content,
      notice: notice ? { summary: noticeSummary.trim() } : null,
    });
    setBusy(false);
    if (result.ok === false) return failed(result, () => void save());
    setStepUp(null);
    setLoaded({ book: result.data.book, history: result.data.history });
    edit(result.data.book.content);
    setNotice(false);
    setNoticeSummary('');
    setMessage(
      result.data.refreshQueued
        ? tr('Rule book saved. The bot updates the rules post within a minute.')
        : tr('Rule book saved. The bot updates the rules post at its next check, within five minutes.'),
    );
  }

  if (!loaded || !draft || !content)
    return (
      <div className="grid gap-4" aria-busy="true">
        {error ? (
          <p role="alert" className="text-sm text-status-danger">
            {error}
          </p>
        ) : null}
        <SkeletonCard lines={4} />
        <SkeletonCard lines={6} />
      </div>
    );

  const { book, history } = loaded;
  const canSave =
    !busy &&
    problems.length === 0 &&
    (!unchanged || notice) &&
    (!notice || noticeSummary.trim().length > 0) &&
    (!renumbered || renumberConfirmed);

  return (
    <div className="grid gap-4">
      <Card as="div" className="panel flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="grid gap-1">
          {book.revision > 0 ? (
            <p className="text-sm text-sand-100">
              <Phrase>{'Version'}</Phrase> {book.revision} · <Phrase>{'saved by'}</Phrase> {book.updatedBy?.name} ·{' '}
              {when(fmt, book.updatedAt)}
            </p>
          ) : (
            <p className="text-sm text-sand-100">
              <Phrase>
                {
                  'Not saved yet. The bot posts its built-in rules until the first save; this editor starts from a copy of them.'
                }
              </Phrase>
            </p>
          )}
          <p className={hint}>
            <Phrase>
              {
                'Staff cite rules by number, so add new rules at the end of a section. Discord formatting works: **bold**, -# small text and <#channel id> links.'
              }
            </Phrase>
          </p>
        </div>
        <Button type="button" onClick={() => void load()}>
          <Phrase>{'Refresh'}</Phrase>
        </Button>
      </Card>

      {message && (
        <p role="status" className="text-sm text-ibad-300">
          {message}
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm text-status-danger">
          {error}
        </p>
      )}

      <form
        className="grid gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          void save();
        }}
      >
        <Card as="section" className="panel grid gap-3 p-4" aria-labelledby="rules-introduction">
          <h2 id="rules-introduction" className="text-lg font-semibold text-sand-50">
            <Phrase>{'Introduction'}</Phrase>
          </h2>
          <textarea
            aria-label={tr('Introduction')}
            className={`${area} min-h-32`}
            maxLength={RULE_BOOK_LIMITS.introduction}
            value={draft.introduction}
            onChange={(event) => update((value) => void (value.introduction = event.target.value))}
          />
        </Card>

        {draft.sections.map((section, index) => {
          const number = index + 1;
          const used = sectionLength(section);
          return (
            <Card key={index} as="section" className="panel grid gap-3 p-4" aria-label={`${tr('Section')} ${number}`}>
              <div className="flex flex-wrap items-end gap-3">
                <p className="pb-2 text-lg font-semibold text-spice-300">{number}</p>
                <label className={`${label} w-20`}>
                  <Phrase>{'Emoji'}</Phrase>
                  <input
                    className={adminInputClass}
                    maxLength={RULE_BOOK_LIMITS.emoji}
                    value={section.emoji}
                    onChange={(event) => update((value) => void (value.sections[index].emoji = event.target.value))}
                  />
                </label>
                <label className={`${label} min-w-48 flex-1`}>
                  <Phrase>{'Heading'}</Phrase>
                  <input
                    className={adminInputClass}
                    maxLength={RULE_BOOK_LIMITS.title}
                    value={section.title}
                    onChange={(event) => update((value) => void (value.sections[index].title = event.target.value))}
                  />
                </label>
              </div>
              <label className={label}>
                <Phrase>{'One line under the heading (optional)'}</Phrase>
                <input
                  className={adminInputClass}
                  maxLength={RULE_BOOK_LIMITS.summary}
                  value={section.summary}
                  onChange={(event) => update((value) => void (value.sections[index].summary = event.target.value))}
                />
              </label>
              <ol className="grid gap-2">
                {section.rules.map((rule, ruleIndex) => (
                  <li key={ruleIndex} className="grid gap-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-sand-100">
                        <Phrase>{'Rule'}</Phrase> {number}.{ruleIndex + 1}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        disabled={section.rules.length === 1}
                        onClick={() => update((value) => void value.sections[index].rules.splice(ruleIndex, 1))}
                      >
                        <Phrase>{'Remove'}</Phrase>
                      </Button>
                    </div>
                    <textarea
                      aria-label={`${tr('Rule')} ${number}.${ruleIndex + 1}`}
                      className={area}
                      maxLength={RULE_BOOK_LIMITS.rule}
                      value={rule}
                      onChange={(event) =>
                        update((value) => void (value.sections[index].rules[ruleIndex] = event.target.value))
                      }
                    />
                  </li>
                ))}
              </ol>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    disabled={section.rules.length >= RULE_BOOK_LIMITS.rulesPerSection}
                    onClick={() => update((value) => void value.sections[index].rules.push(''))}
                  >
                    <Phrase>{'Add a rule'}</Phrase>
                  </Button>
                  {index === draft.sections.length - 1 && draft.sections.length > 1 && (
                    <Button type="button" variant="ghost" onClick={() => update((value) => void value.sections.pop())}>
                      <Phrase>{'Remove this section'}</Phrase>
                    </Button>
                  )}
                </div>
                <p className={`${hint} ${used > RULE_BOOK_LIMITS.sectionText ? 'text-status-danger' : ''}`}>
                  {fmt.integer(used)} / {fmt.integer(RULE_BOOK_LIMITS.sectionText)} <Phrase>{'characters'}</Phrase>
                </p>
              </div>
            </Card>
          );
        })}

        <div>
          <Button
            type="button"
            disabled={draft.sections.length >= RULE_BOOK_LIMITS.sections}
            onClick={() =>
              update((value) => void value.sections.push({ title: '', emoji: '📌', summary: '', rules: [''] }))
            }
          >
            <Phrase>{'Add a section'}</Phrase>
          </Button>
        </div>

        <Card as="section" className="panel grid gap-3 p-4" aria-labelledby="rules-enforcement">
          <h2 id="rules-enforcement" className="text-lg font-semibold text-sand-50">
            <Phrase>{'Enforcement'}</Phrase>
          </h2>
          <ol className="grid gap-2">
            {draft.enforcement.steps.map((step, index) => (
              <li key={index} className="grid gap-2 sm:grid-cols-[12rem_1fr_auto] sm:items-end">
                <label className={label}>
                  <span>
                    <Phrase>{'Step'}</Phrase> {index + 1}
                  </span>
                  <input
                    className={adminInputClass}
                    maxLength={RULE_BOOK_LIMITS.stepLabel}
                    value={step.label}
                    onChange={(event) =>
                      update((value) => void (value.enforcement.steps[index].label = event.target.value))
                    }
                  />
                </label>
                <label className={label}>
                  <Phrase>{'What it means'}</Phrase>
                  <input
                    className={adminInputClass}
                    maxLength={RULE_BOOK_LIMITS.stepDetail}
                    value={step.detail}
                    onChange={(event) =>
                      update((value) => void (value.enforcement.steps[index].detail = event.target.value))
                    }
                  />
                </label>
                <Button
                  type="button"
                  variant="ghost"
                  disabled={draft.enforcement.steps.length === 1}
                  onClick={() => update((value) => void value.enforcement.steps.splice(index, 1))}
                >
                  <Phrase>{'Remove'}</Phrase>
                </Button>
              </li>
            ))}
          </ol>
          <div>
            <Button
              type="button"
              disabled={draft.enforcement.steps.length >= RULE_BOOK_LIMITS.steps}
              onClick={() => update((value) => void value.enforcement.steps.push({ label: '', detail: '' }))}
            >
              <Phrase>{'Add a step'}</Phrase>
            </Button>
          </div>
          <label className={label}>
            <Phrase>{'Straight to a permanent ban (one per line)'}</Phrase>
            <textarea
              className={`${area} min-h-32`}
              value={zeroTolerance}
              onChange={(event) => setZeroTolerance(event.target.value)}
            />
          </label>
          <label className={`${label} max-w-xs`}>
            <Phrase>{'Days until a warning stops counting'}</Phrase>
            <input
              className={adminInputClass}
              type="number"
              min={1}
              max={365}
              value={draft.enforcement.warningExpiryDays}
              onChange={(event) =>
                update((value) => void (value.enforcement.warningExpiryDays = Number(event.target.value)))
              }
            />
          </label>
        </Card>

        <Card as="section" className="panel grid gap-3 p-4" aria-labelledby="rules-closing">
          <h2 id="rules-closing" className="text-lg font-semibold text-sand-50">
            <Phrase>{'Closing words'}</Phrase>
          </h2>
          <textarea
            aria-label={tr('Closing words')}
            className={`${area} min-h-28`}
            maxLength={RULE_BOOK_LIMITS.closing}
            value={draft.closing}
            onChange={(event) => update((value) => void (value.closing = event.target.value))}
          />
        </Card>

        <Card as="section" className="panel grid gap-3 p-4" aria-labelledby="rules-save">
          <h2 id="rules-save" className="text-lg font-semibold text-sand-50">
            <Phrase>{'Save a new version'}</Phrase>
          </h2>
          {unchanged ? (
            <p className={hint}>
              <Phrase>{'No changes since the saved version.'}</Phrase>
            </p>
          ) : (
            <div className="grid gap-1">
              <p className="text-sm text-sand-100">
                <Phrase>{'What changes'}</Phrase>
              </p>
              <ul className="list-disc pl-5 text-sm text-sand-200">
                {changes.map((change) => (
                  <li key={change}>{change}</li>
                ))}
              </ul>
            </div>
          )}
          {problems.length > 0 && (
            <ul role="alert" className="list-disc pl-5 text-sm text-status-danger">
              {problems.map((problem) => (
                <li key={problem}>{problem}</li>
              ))}
            </ul>
          )}
          {renumbered && (
            <label className="flex items-start gap-2 text-sm text-status-warn">
              <input
                type="checkbox"
                className="mt-1"
                checked={renumberConfirmed}
                onChange={(event) => setRenumberConfirmed(event.target.checked)}
              />
              <Phrase>
                {
                  'Some rules get new numbers, so warnings that cite the old numbers will point at different rules. Save anyway.'
                }
              </Phrase>
            </label>
          )}
          <label className="flex items-center gap-2 text-sm text-sand-200">
            <input type="checkbox" checked={notice} onChange={(event) => setNotice(event.target.checked)} />
            <Phrase>{'Post a change notice in the Discord rules channel'}</Phrase>
          </label>
          {notice && (
            <label className={label}>
              <Phrase>{'What members should know'}</Phrase>
              <input
                className={adminInputClass}
                required
                maxLength={RULE_BOOK_LIMITS.noticeSummary}
                value={noticeSummary}
                onChange={(event) => setNoticeSummary(event.target.value)}
              />
              <span className={hint}>
                <Phrase>{'The notice lists the changed rule numbers below this line.'}</Phrase>
              </span>
            </label>
          )}
          {stepUp && (
            <StepUpPrompt
              reason={stepUp}
              onVerified={() => {
                setStepUp(null);
                retry.current?.();
              }}
            />
          )}
          <div className="flex flex-wrap gap-2">
            <Button type="submit" variant="primary" disabled={!canSave}>
              {busy ? <Phrase>{'Saving…'}</Phrase> : <Phrase>{'Save'}</Phrase>}
            </Button>
            <Button type="button" variant="ghost" disabled={busy} onClick={() => edit(book.content)}>
              <Phrase>{'Discard changes'}</Phrase>
            </Button>
          </div>
        </Card>
      </form>

      <Card as="section" className="panel grid gap-3 p-4" aria-labelledby="rules-history">
        <h2 id="rules-history" className="text-lg font-semibold text-sand-50">
          <Phrase>{'History'}</Phrase>
        </h2>
        {history.length === 0 ? (
          <p className={hint}>
            <Phrase>{'No saved versions yet.'}</Phrase>
          </p>
        ) : (
          <ul className="grid gap-2">
            {history.map((version) => (
              <li
                key={version.revision}
                className="flex flex-wrap items-start justify-between gap-3 rounded-md border border-sand-200/10 p-3"
              >
                <div className="grid gap-1">
                  <p className="text-sm font-semibold text-sand-50">
                    <Phrase>{'Version'}</Phrase> {version.revision} · {version.savedBy.name} ·{' '}
                    {when(fmt, version.savedAt)}
                    {version.notice && (
                      <>
                        {' '}
                        · <Phrase>{'notice posted'}</Phrase>
                      </>
                    )}
                  </p>
                  <p className={hint}>{version.changes.slice(0, 6).join(' · ')}</p>
                </div>
                <Button type="button" onClick={() => edit(version.content)}>
                  <Phrase>{'Load into the editor'}</Phrase>
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
